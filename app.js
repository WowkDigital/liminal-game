(() => {
  const graph = window.LIMINAL_GRAPH;
  if (!graph) {
    console.error("Missing LIMINAL_GRAPH data.");
    return;
  }

  const state = {
    type: "node", // "node" | "edge"
    id: "poolrooms",
    fromNodeId: null,
    toNodeId: null,
    cameViaEdgeId: null,
    steps: 0,
    visitedNodes: new Set(["poolrooms"]),
    visitedEdges: new Set(),
    showHints: true,
    showMobileMap: false,
    activeImgLayer: "a",
  };

  const els = {
    badge: document.getElementById("state-badge"),
    subtitle: document.getElementById("space-subtitle"),
    title: document.getElementById("space-title"),
    stepCounter: document.getElementById("step-counter"),
    visitedCounter: document.getElementById("visited-counter"),
    toggleMapBtn: document.getElementById("toggle-map-btn"),
    toggleHintsBtn: document.getElementById("toggle-hints-btn"),
    toggleAudioBtn: document.getElementById("toggle-audio-btn"),
    stage: document.getElementById("stage"),
    sceneCanvas: document.getElementById("scene-canvas"),
    imgA: document.getElementById("scene-img-a"),
    imgB: document.getElementById("scene-img-b"),
    hotspotsLayer: document.getElementById("hotspots-layer"),
    graphMapPanel: document.getElementById("graph-map-panel"),
    graphMap: document.getElementById("graph-map"),
    mapModeLabel: document.getElementById("map-mode-label"),
    description: document.getElementById("space-description"),
    quickActions: document.getElementById("quick-actions"),
  };

  // --- Simple ambient drone/hum generator (Web Audio API) ---
  const ambientAudio = (() => {
    let ctx = null;
    let gainNode = null;
    let isPlaying = false;

    function toggle() {
      if (!ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return false;
        ctx = new AudioCtx();

        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        gainNode = ctx.createGain();

        osc1.type = "sine";
        osc1.frequency.value = 55; // quiet 55 Hz hum
        osc2.type = "triangle";
        osc2.frequency.value = 110.4;

        filter.type = "lowpass";
        filter.frequency.value = 180;

        gainNode.gain.value = 0.0;

        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(ctx.destination);

        osc1.start();
        osc2.start();
      }

      if (ctx.state === "suspended") {
        ctx.resume();
      }

      isPlaying = !isPlaying;
      gainNode.gain.setTargetAtTime(isPlaying ? 0.06 : 0.0, ctx.currentTime, 0.35);
      return isPlaying;
    }

    return { toggle };
  })();

  // --- Graph traversal ---
  function enterEdge(edgeId, fromNodeId) {
    const edge = graph.edges[edgeId];
    if (!edge) return;
    const otherNodeId = edge.connects.find((nId) => nId !== fromNodeId) || edge.connects[0];

    state.type = "edge";
    state.id = edgeId;
    state.fromNodeId = fromNodeId;
    state.toNodeId = otherNodeId;
    state.cameViaEdgeId = null;
    state.steps += 1;
    state.visitedEdges.add(edgeId);

    render();
  }

  function enterNode(nodeId) {
    const node = graph.nodes[nodeId];
    if (!node) return;

    state.cameViaEdgeId = state.type === "edge" ? state.id : null;
    state.type = "node";
    state.id = nodeId;
    state.fromNodeId = null;
    state.toNodeId = null;
    state.steps += 1;
    state.visitedNodes.add(nodeId);

    render();
  }

  // --- Background crossfade ---
  function updateSceneImage(src, altText) {
    const incoming = state.activeImgLayer === "a" ? els.imgB : els.imgA;
    const outgoing = state.activeImgLayer === "a" ? els.imgA : els.imgB;

    if (outgoing.getAttribute("src") === src && outgoing.classList.contains("is-visible")) {
      return;
    }

    incoming.src = src;
    incoming.alt = altText;
    incoming.classList.add("is-visible");
    outgoing.classList.remove("is-visible");

    state.activeImgLayer = state.activeImgLayer === "a" ? "b" : "a";
  }

  // --- Render clickable hotspots on stage ---
  function renderHotspots() {
    els.hotspotsLayer.innerHTML = "";
    els.hotspotsLayer.classList.toggle("is-hidden", !state.showHints);

    if (state.type === "node") {
      const node = graph.nodes[state.id];
      node.hotspots.forEach((hs) => {
        if (hs.behindCamera) return;
        const isOrigin = hs.targetEdgeId === state.cameViaEdgeId;
        const btn = createHotspotButton({
          x: hs.x,
          y: hs.y,
          label: hs.label,
          hint: isOrigin ? "Came from here" : hs.hint,
          variant: "edge",
          isOrigin,
          onClick: () => enterEdge(hs.targetEdgeId, node.id),
        });
        els.hotspotsLayer.appendChild(btn);
      });
    } else {
      const edge = graph.edges[state.id];
      edge.connects.forEach((targetNodeId) => {
        const hs = edge.hotspots[targetNodeId];
        const isReturn = targetNodeId === state.fromNodeId;
        const btn = createHotspotButton({
          x: hs.x,
          y: hs.y,
          label: hs.label,
          hint: isReturn ? "Turn back" : "Continue ahead",
          variant: "node",
          isOrigin: isReturn,
          onClick: () => enterNode(targetNodeId),
        });
        els.hotspotsLayer.appendChild(btn);
      });
    }
  }

  function createHotspotButton({ x, y, label, hint, variant, isOrigin, onClick }) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `hotspot-marker hotspot-marker--${variant}`;
    if (isOrigin) btn.classList.add("is-origin");
    if (x >= 72) btn.classList.add("near-right");
    if (x <= 28) btn.classList.add("near-left");
    btn.style.left = `${x}%`;
    btn.style.top = `${y}%`;

    const reticle = document.createElement("span");
    reticle.className = "hotspot-reticle";
    const dot = document.createElement("span");
    dot.className = "hotspot-dot";
    reticle.appendChild(dot);

    const textBox = document.createElement("span");
    textBox.className = "hotspot-label";
    textBox.textContent = label;

    if (hint) {
      const hintSpan = document.createElement("span");
      hintSpan.className = "hotspot-hint";
      hintSpan.textContent = hint;
      textBox.appendChild(hintSpan);
    }

    btn.appendChild(reticle);
    btn.appendChild(textBox);
    btn.addEventListener("click", onClick);
    return btn;
  }

  // --- Render bottom quick-action cards (direction arrow follows marker side) ---
  function createActionCard({ x, title, sub, variant, isOrigin, behindCamera, onClick }) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `action-btn action-btn--${variant}`;
    if (isOrigin) btn.classList.add("is-origin");

    const arrow = document.createElement("span");
    arrow.className = "action-arrow";
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = behindCamera ? "↓" : (x < 50 ? "←" : "→");

    const body = document.createElement("span");
    body.className = "action-body";
    const t = document.createElement("span");
    t.className = "action-title";
    t.textContent = title;
    const s = document.createElement("span");
    s.className = "action-sub";
    s.textContent = sub;
    body.appendChild(t);
    body.appendChild(s);

    if (behindCamera || x < 50) {
      btn.appendChild(arrow);
      btn.appendChild(body);
    } else {
      btn.appendChild(body);
      btn.appendChild(arrow);
      btn.classList.add("is-right");
    }
    btn.addEventListener("click", onClick);
    return btn;
  }

  function renderQuickActions() {
    els.quickActions.innerHTML = "";

    if (state.type === "node") {
      const node = graph.nodes[state.id];
      [...node.hotspots]
        .sort((a, b) => {
          if (Boolean(a.behindCamera) !== Boolean(b.behindCamera)) {
            return a.behindCamera ? -1 : 1;
          }
          return a.x - b.x;
        })
        .forEach((hs) => {
          const isOrigin = hs.targetEdgeId === state.cameViaEdgeId;
          const behindCamera = Boolean(hs.behindCamera);
          els.quickActions.appendChild(
            createActionCard({
              x: hs.x,
              title: hs.label,
              sub: behindCamera
                ? `Behind you · ${hs.hint || "Turn back"}`
                : isOrigin
                ? `Return · ${hs.hint}`
                : hs.hint,
              variant: "edge",
              isOrigin,
              behindCamera,
              onClick: () => enterEdge(hs.targetEdgeId, node.id),
            })
          );
        });
    } else {
      const edge = graph.edges[state.id];
      [...edge.connects]
        .sort((a, b) => edge.hotspots[a].x - edge.hotspots[b].x)
        .forEach((targetNodeId) => {
          const hs = edge.hotspots[targetNodeId];
          const isReturn = targetNodeId === state.fromNodeId;
          els.quickActions.appendChild(
            createActionCard({
              x: hs.x,
              title: hs.label,
              sub: `${isReturn ? "Turn back to" : "Continue to"}: ${graph.nodes[targetNodeId].name}`,
              variant: "node",
              isOrigin: isReturn,
              onClick: () => enterNode(targetNodeId),
            })
          );
        });
    }
  }

  // --- Dynamic SVG rendering of the spatial graph ---
  function renderGraphMap() {
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = els.graphMap;
    svg.innerHTML = "";

    // First draw edges (lines + midpoint transition pills)
    Object.values(graph.edges).forEach((edge) => {
      const nA = graph.nodes[edge.connects[0]];
      const nB = graph.nodes[edge.connects[1]];
      const isActive = state.type === "edge" && state.id === edge.id;
      const isVisited = state.visitedEdges.has(edge.id);

      const line = document.createElementNS(svgNS, "line");
      line.setAttribute("x1", nA.mapPos.x);
      line.setAttribute("y1", nA.mapPos.y);
      line.setAttribute("x2", nB.mapPos.x);
      line.setAttribute("y2", nB.mapPos.y);
      line.setAttribute(
        "class",
        `graph-edge-line ${isVisited ? "is-visited" : ""} ${isActive ? "is-active" : ""}`
      );
      svg.appendChild(line);

      const midX = (nA.mapPos.x + nB.mapPos.x) / 2;
      const midY = (nA.mapPos.y + nB.mapPos.y) / 2;

      const pill = document.createElementNS(svgNS, "rect");
      pill.setAttribute("x", midX - 27);
      pill.setAttribute("y", midY - 8);
      pill.setAttribute("width", 54);
      pill.setAttribute("height", 16);
      pill.setAttribute("rx", 4);
      pill.setAttribute("class", `graph-edge-pill ${isActive ? "is-active" : ""}`);

      // Allow entering an adjacent transition by clicking on the map when standing in a connected location
      pill.addEventListener("click", () => {
        if (state.type === "node" && edge.connects.includes(state.id)) {
          enterEdge(edge.id, state.id);
        }
      });
      svg.appendChild(pill);

      const label = document.createElementNS(svgNS, "text");
      label.setAttribute("x", midX);
      label.setAttribute("y", midY + 3);
      label.setAttribute("class", "graph-sub-label");
      label.textContent = edge.shortName || edge.id.toUpperCase();
      svg.appendChild(label);
    });

    // Then draw location nodes
    Object.values(graph.nodes).forEach((node) => {
      const isActive = state.type === "node" && state.id === node.id;
      const isVisited = state.visitedNodes.has(node.id);

      const circle = document.createElementNS(svgNS, "circle");
      circle.setAttribute("cx", node.mapPos.x);
      circle.setAttribute("cy", node.mapPos.y);
      circle.setAttribute("r", isActive ? 16 : 13);
      circle.setAttribute(
        "class",
        `graph-node-circle ${isVisited ? "is-visited" : ""} ${isActive ? "is-active" : ""}`
      );

      // In transition mode, clicking an adjacent node on the map moves the player there
      circle.addEventListener("click", () => {
        if (state.type === "edge") {
          const currentEdge = graph.edges[state.id];
          if (currentEdge.connects.includes(node.id)) {
            enterNode(node.id);
          }
        }
      });
      svg.appendChild(circle);

      const text = document.createElementNS(svgNS, "text");
      text.setAttribute("x", node.mapPos.x);
      text.setAttribute("y", node.mapPos.y + (node.mapPos.y < 80 ? -20 : 25));
      text.setAttribute("class", "graph-label");
      text.textContent = node.shortName || node.name;
      svg.appendChild(text);
    });

    els.mapModeLabel.textContent = state.type === "node" ? "NODE" : "EDGE";
    els.mapModeLabel.classList.toggle("is-edge", state.type === "edge");
  }

  // Lock scene-canvas to exact 1024:600 aspect ratio inside stage on every viewport
  function fitSceneCanvas() {
    if (!els.stage || !els.sceneCanvas) return;
    const sw = els.stage.clientWidth;
    const sh = els.stage.clientHeight;
    if (!sw || !sh) return;
    const ratio = 1024 / 600;
    let w = sw;
    let h = sw / ratio;
    if (h > sh) {
      h = sh;
      w = sh * ratio;
    }
    els.sceneCanvas.style.width = `${Math.floor(w)}px`;
    els.sceneCanvas.style.height = `${Math.floor(h)}px`;
  }

  // --- Main render ---
  function render() {
    const entity =
      state.type === "node" ? graph.nodes[state.id] : graph.edges[state.id];

    els.badge.textContent = state.type === "node" ? "LOCATION" : "TRANSITION";
    els.badge.className = `badge ${state.type === "node" ? "badge--node" : "badge--edge"}`;

    els.subtitle.textContent = entity.subtitle;
    els.title.textContent = entity.name;
    els.description.textContent = entity.description;

    const totalNodes = Object.keys(graph.nodes).length;
    const totalEdges = Object.keys(graph.edges).length;
    els.stepCounter.textContent = String(state.steps).padStart(2, "0");
    els.visitedCounter.textContent = `${state.visitedNodes.size}/${totalNodes} N · ${state.visitedEdges.size}/${totalEdges} E`;

    updateSceneImage(entity.image, entity.name);
    renderHotspots();
    renderQuickActions();
    renderGraphMap();
    fitSceneCanvas();
  }

  // --- HUD controls ---
  // On phones the minimap lives inline under the exits; on desktop it floats over the scene.
  const mobileQuery = window.matchMedia("(max-width: 640px)");
  const mapHomeParent = els.graphMapPanel ? els.graphMapPanel.parentNode : null;
  const mobileMapSlot = document.getElementById("mobile-map-slot");

  function placeMap() {
    if (!els.graphMapPanel || !mapHomeParent || !mobileMapSlot) return;
    const target = mobileQuery.matches ? mobileMapSlot : mapHomeParent;
    if (els.graphMapPanel.parentNode !== target) {
      target.appendChild(els.graphMapPanel);
    }
  }

  if (mobileQuery.addEventListener) {
    mobileQuery.addEventListener("change", () => {
      placeMap();
      fitSceneCanvas();
    });
  }

  function setBtnText(btn, text) {
    const span = btn.querySelector(".btn-text");
    if (span) span.textContent = text;
    else btn.textContent = text;
  }

  window.addEventListener("resize", fitSceneCanvas);
  els.toggleHintsBtn.addEventListener("click", () => {
    state.showHints = !state.showHints;
    els.toggleHintsBtn.classList.toggle("is-active", state.showHints);
    els.toggleHintsBtn.setAttribute("aria-pressed", String(state.showHints));
    setBtnText(els.toggleHintsBtn, state.showHints ? "Markers: ON" : "Markers: HIDDEN");
    els.hotspotsLayer.classList.toggle("is-hidden", !state.showHints);
  });

  els.toggleAudioBtn.addEventListener("click", () => {
    const active = ambientAudio.toggle();
    els.toggleAudioBtn.classList.toggle("is-active", active);
    els.toggleAudioBtn.setAttribute("aria-pressed", String(active));
    setBtnText(els.toggleAudioBtn, active ? "Audio: ON" : "Audio: OFF");
  });

  placeMap();
  render();
})();

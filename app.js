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
    foundInspects: new Set(),
    showHints: true,
    showMobileMap: false,
    devMode: false,
    mapView: "cluster", // "cluster" | "world"
    mapMinimized: false,
    mapExpanded: false,
    uiScale: 1,
    hideHeader: false,
    hideFooter: false,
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
    toggleDevBtn: document.getElementById("toggle-dev-btn"),
    toggleSettingsBtn: document.getElementById("toggle-settings-btn"),
    floatingRestoreBtn: document.getElementById("floating-restore-btn"),
    settingsPopover: document.getElementById("settings-popover"),
    closeSettingsBtn: document.getElementById("close-settings-btn"),
    uiScaleGroup: document.getElementById("ui-scale-group"),
    optHideHeader: document.getElementById("opt-hide-header"),
    optHideFooter: document.getElementById("opt-hide-footer"),
    optMinMap: document.getElementById("opt-min-map"),
    optMaximizeBtn: document.getElementById("opt-maximize-btn"),
    optResetBtn: document.getElementById("opt-reset-btn"),
    appShell: document.querySelector(".app-shell"),
    stage: document.getElementById("stage"),
    sceneCanvas: document.getElementById("scene-canvas"),
    imgA: document.getElementById("scene-img-a"),
    imgB: document.getElementById("scene-img-b"),
    hotspotsLayer: document.getElementById("hotspots-layer"),
    graphMapPanel: document.getElementById("graph-map-panel"),
    graphMapHeader: document.getElementById("graph-map-header"),
    graphMap: document.getElementById("graph-map"),
    mapClusterName: document.getElementById("map-cluster-name"),
    mapViewClusterBtn: document.getElementById("map-view-cluster-btn"),
    mapViewWorldBtn: document.getElementById("map-view-world-btn"),
    mapModeLabel: document.getElementById("map-mode-label"),
    mapExpandBtn: document.getElementById("map-expand-btn"),
    mapMinimizeBtn: document.getElementById("map-minimize-btn"),
    description: document.getElementById("space-description"),
    quickActions: document.getElementById("quick-actions"),
    inspectModal: document.getElementById("inspect-modal"),
    inspectModalImg: document.getElementById("inspect-modal-img"),
    inspectModalTitle: document.getElementById("inspect-modal-title"),
    inspectModalDesc: document.getElementById("inspect-modal-desc"),
    inspectModalClose: document.getElementById("inspect-modal-close"),
  };

  // --- Simple ambient drone/hum generator (Web Audio API) ---
  const ambientAudio = (() => {
    let ctx = null;
    let osc1 = null;
    let osc2 = null;
    let filter = null;
    let gainNode = null;
    let isPlaying = false;

    const PRESETS = {
      fluorescent_hum: { f1: 60, f2: 120.3, cutoff: 210 },
      water_echo: { f1: 48, f2: 96.6, cutoff: 145 },
      crt_static: { f1: 55, f2: 165.4, cutoff: 320 },
      void_wind: { f1: 42, f2: 63.2, cutoff: 120 },
      machinery_drone: { f1: 50, f2: 100.5, cutoff: 175 },
    };

    function applyPreset(audioMeta) {
      if (!ctx || !osc1 || !osc2 || !filter) return;
      const p = PRESETS[audioMeta?.preset] || { f1: 55, f2: 110.4, cutoff: 180 };
      osc1.frequency.setTargetAtTime(p.f1, ctx.currentTime, 0.4);
      osc2.frequency.setTargetAtTime(p.f2, ctx.currentTime, 0.4);
      filter.frequency.setTargetAtTime(p.cutoff, ctx.currentTime, 0.4);
    }

    function toggle() {
      if (!ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return false;
        ctx = new AudioCtx();

        osc1 = ctx.createOscillator();
        osc2 = ctx.createOscillator();
        filter = ctx.createBiquadFilter();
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

    return { toggle, setScene: applyPreset };
  })();

  // --- URL deep-linking & history sync ---
  function syncUrl(push = false) {
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete("loc");
      url.searchParams.delete("node");
      url.searchParams.delete("edge");
      url.searchParams.delete("trans");

      if (state.type === "node") {
        url.searchParams.set("loc", state.id);
      } else {
        url.searchParams.set("edge", state.id);
      }

      if (state.devMode) {
        url.searchParams.set("dev", "1");
      } else {
        url.searchParams.delete("dev");
      }

      const nextUrl = `${url.pathname}${url.search}${url.hash}`;
      const historyState = { type: state.type, id: state.id, fromNodeId: state.fromNodeId };
      if (push) {
        window.history.pushState(historyState, "", nextUrl);
      } else {
        window.history.replaceState(historyState, "", nextUrl);
      }
    } catch (_) {
      // Ignore history errors in restricted contexts
    }
  }

  function applyUrlState() {
    const params = new URLSearchParams(window.location.search);
    const devParam = params.get("dev");
    if (devParam === "1" || devParam === "true") {
      state.devMode = true;
    }

    const locId = params.get("loc") || params.get("node");
    const edgeId = params.get("edge") || params.get("trans");

    if (locId && graph.nodes[locId]) {
      state.type = "node";
      state.id = locId;
      state.fromNodeId = null;
      state.toNodeId = null;
      state.cameViaEdgeId = null;
      state.visitedNodes.add(locId);
    } else if (edgeId && graph.edges[edgeId]) {
      const edge = graph.edges[edgeId];
      state.type = "edge";
      state.id = edgeId;
      state.fromNodeId = edge.connects[0];
      state.toNodeId = edge.connects[1] || edge.connects[0];
      state.cameViaEdgeId = null;
      state.visitedEdges.add(edgeId);
    }
  }

  // --- Graph traversal ---
  function enterEdge(edgeId, fromNodeId, pushHistory = true) {
    const edge = graph.edges[edgeId];
    if (!edge) return;
    const resolvedFrom = fromNodeId && edge.connects.includes(fromNodeId) ? fromNodeId : edge.connects[0];
    const otherNodeId = edge.connects.find((nId) => nId !== resolvedFrom) || edge.connects[0];

    state.type = "edge";
    state.id = edgeId;
    state.fromNodeId = resolvedFrom;
    state.toNodeId = otherNodeId;
    state.cameViaEdgeId = null;
    state.steps += 1;
    state.visitedEdges.add(edgeId);

    render(pushHistory);
  }

  function enterNode(nodeId, pushHistory = true) {
    const node = graph.nodes[nodeId];
    if (!node) return;

    state.cameViaEdgeId = state.type === "edge" ? state.id : null;
    state.type = "node";
    state.id = nodeId;
    state.fromNodeId = null;
    state.toNodeId = null;
    state.steps += 1;
    state.visitedNodes.add(nodeId);

    render(pushHistory);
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

  const CLUSTER_ICONS = {
    core: "compass",
    botanical: "leaf",
    cyberpunk: "cpu",
    y2k_emo: "sparkles",
    weirdcore: "eye",
    doomer_district: "snowflake",
    crystal_cave: "gem",
    chem_lab: "flask-conical",
    toxic_waste: "biohazard",
    parking_wing: "car",
  };

  function getClusterMeta(clusterId) {
    const c = graph.clusters?.[clusterId];
    if (!c) return null;
    return {
      ...c,
      icon: CLUSTER_ICONS[c.id] || "map-pin",
    };
  }

  function getNodeClusterId(node) {
    return node?.clusterId || node?.cluster || "core";
  }

  function getHotspotClusterVisual(sceneType, sceneId, targetId) {
    if (sceneType === "node") {
      const currentNode = graph.nodes[sceneId];
      const edge = graph.edges[targetId];
      if (!currentNode || !edge) return null;
      const otherNodeId = edge.connects.find((id) => id !== sceneId) || sceneId;
      const otherNode = graph.nodes[otherNodeId];
      const currentClusterId = getNodeClusterId(currentNode);
      const targetClusterId = otherNode ? getNodeClusterId(otherNode) : currentClusterId;
      const isGateway = targetClusterId !== currentClusterId;
      if (isGateway) {
        return { isGateway: true, cluster: getClusterMeta(targetClusterId) };
      }
      if (currentClusterId !== "core") {
        return { isGateway: false, cluster: getClusterMeta(currentClusterId) };
      }
      return null;
    }

    const edge = graph.edges[sceneId];
    const targetNode = graph.nodes[targetId];
    if (!edge || !targetNode) return null;
    const otherNodeId = edge.connects.find((id) => id !== targetId);
    const otherNode = otherNodeId ? graph.nodes[otherNodeId] : null;
    const targetClusterId = getNodeClusterId(targetNode);
    const otherClusterId = otherNode ? getNodeClusterId(otherNode) : targetClusterId;
    const isGateway = targetClusterId !== otherClusterId;
    if (isGateway) {
      return { isGateway: true, cluster: getClusterMeta(targetClusterId) };
    }
    if (targetClusterId !== "core") {
      return { isGateway: false, cluster: getClusterMeta(targetClusterId) };
    }
    return null;
  }

  function renderLucideIcons() {
    if (!window.lucide?.createIcons) return;
    try {
      window.lucide.createIcons();
    } catch (_) {}
  }

  function toPascalCase(kebab) {
    return String(kebab || "")
      .split("-")
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join("");
  }

  function createLucideEl(iconName, className = "hotspot-lucide") {
    const pascal = toPascalCase(iconName);
    const iconDef = window.lucide?.icons?.[pascal];
    if (iconDef && window.lucide?.createElement) {
      const svg = window.lucide.createElement(iconDef);
      svg.setAttribute("aria-hidden", "true");
      if (className) svg.classList.add(...className.split(/\s+/).filter(Boolean));
      return svg;
    }
    const el = document.createElement("i");
    el.setAttribute("data-lucide", iconName);
    el.setAttribute("aria-hidden", "true");
    if (className) el.className = className;
    return el;
  }

  // --- Preload adjacent scene images for instant transitions ---
  const preloadedImages = new Set();

  function preloadImage(url) {
    if (!url || preloadedImages.has(url)) return;
    preloadedImages.add(url);
    const img = new Image();
    img.decoding = "async";
    img.src = url;
  }

  function preloadAdjacentImages() {
    const immediate = [];
    const secondary = [];

    if (state.type === "node") {
      const node = graph.nodes[state.id];
      if (!node) return;
      (node.inspects || []).forEach((ins) => {
        if (ins.image) immediate.push(ins.image);
      });
      node.hotspots.forEach((hs) => {
        const edge = graph.edges[hs.targetEdgeId];
        if (!edge) return;
        immediate.push(edge.image);
        edge.connects.forEach((nid) => {
          if (nid !== node.id && graph.nodes[nid]) {
            secondary.push(graph.nodes[nid].image);
          }
        });
      });
    } else {
      const edge = graph.edges[state.id];
      if (!edge) return;
      (edge.inspects || []).forEach((ins) => {
        if (ins.image) immediate.push(ins.image);
      });
      edge.connects.forEach((nid) => {
        const n = graph.nodes[nid];
        if (!n) return;
        immediate.push(n.image);
        n.hotspots.forEach((hs) => {
          if (hs.targetEdgeId !== edge.id && graph.edges[hs.targetEdgeId]) {
            secondary.push(graph.edges[hs.targetEdgeId].image);
          }
        });
      });
    }

    immediate.forEach(preloadImage);
    const scheduleIdle = window.requestIdleCallback || ((fn) => setTimeout(fn, 120));
    scheduleIdle(() => secondary.forEach(preloadImage));
  }

  function getEntityAccentColor(entity) {
    if (!entity) return "#62d8cf";
    if (entity.accentColor) return entity.accentColor;
    if (entity.clusterId || entity.cluster) {
      return getClusterMeta(getNodeClusterId(entity))?.accent || "#62d8cf";
    }
    if (Array.isArray(entity.connects) && entity.connects.length > 0) {
      const firstNode = graph.nodes[entity.connects[0]];
      return getClusterMeta(getNodeClusterId(firstNode))?.accent || "#62d8cf";
    }
    return "#62d8cf";
  }

  function getInspectItemIcon(ins) {
    if (ins?.icon) return ins.icon;
    const text = `${ins?.label || ""} ${ins?.description || ""}`.toLowerCase();
    if (/(evaporator|flask|reagent|vial|titration|beaker)/.test(text)) return "flask-conical";
    if (/(cylinder|drum|barrel|cask|tank|canister)/.test(text)) return "package";
    if (/(quartz|crystal|amethyst|geode|spire|pillar|prism|altar|celestite)/.test(text)) return "gem";
    if (/(terminal|crt|monitor|kiosk|console|screen)/.test(text)) return "monitor";
    if (/(manifold|pressure|valve|gauge|pipe)/.test(text)) return "gauge";
    if (/(floodlight|fluorescent|lamp|light|bulb|tube)/.test(text)) return "lightbulb";
    if (/(eyewash|pool|basin|puddle|coolant|runoff|sludge|water)/.test(text)) return "droplets";
    if (/(mirror|glass|reflection)/.test(text)) return "sparkles";
    if (/(floor|grating|grated|walkway|causeway)/.test(text)) return "footprints";
    return "sparkles";
  }

  const FOUND_INSPECTS_KEY = "liminal_found_inspects_v1";

  function saveFoundInspects() {
    try {
      localStorage.setItem(FOUND_INSPECTS_KEY, JSON.stringify([...state.foundInspects]));
    } catch (_) {}
  }

  function loadFoundInspects() {
    try {
      const raw = localStorage.getItem(FOUND_INSPECTS_KEY);
      if (!raw) return;
      const arr = JSON.parse(raw);
      if (Array.isArray(arr)) {
        state.foundInspects = new Set(arr.filter((x) => typeof x === "string"));
      }
    } catch (_) {}
  }

  // --- Render clickable hotspots on stage ---
  function renderHotspots() {
    els.hotspotsLayer.innerHTML = "";
    els.hotspotsLayer.classList.toggle("is-hidden", !state.showHints);

    const behindExits = [];

    if (state.type === "node") {
      const node = graph.nodes[state.id];
      node.hotspots.forEach((hs) => {
        const isOrigin = hs.targetEdgeId === state.cameViaEdgeId;
        const clusterVisual = getHotspotClusterVisual("node", node.id, hs.targetEdgeId);
        if (hs.behindCamera) {
          behindExits.push({
            label: hs.label,
            hint: isOrigin ? "Came from here" : hs.hint || "Behind you",
            variant: "edge",
            isOrigin,
            clusterVisual,
            onClick: () => enterEdge(hs.targetEdgeId, node.id),
          });
          return;
        }
        const btn = createHotspotButton({
          x: hs.x,
          y: hs.y,
          label: hs.label,
          hint: isOrigin ? "Came from here" : hs.hint,
          variant: "edge",
          isOrigin,
          clusterVisual,
          onClick: () => enterEdge(hs.targetEdgeId, node.id),
        });
        els.hotspotsLayer.appendChild(btn);
      });
    } else {
      const edge = graph.edges[state.id];
      edge.connects.forEach((targetNodeId) => {
        const hs = edge.hotspots[targetNodeId];
        const isReturn = targetNodeId === state.fromNodeId;
        const clusterVisual = getHotspotClusterVisual("edge", edge.id, targetNodeId);
        if (hs.behindCamera) {
          behindExits.push({
            label: hs.label,
            hint: isReturn ? "Turn back" : "Continue ahead",
            variant: "node",
            isOrigin: isReturn,
            clusterVisual,
            onClick: () => enterNode(targetNodeId),
          });
          return;
        }
        const btn = createHotspotButton({
          x: hs.x,
          y: hs.y,
          label: hs.label,
          hint: isReturn ? "Turn back" : "Continue ahead",
          variant: "node",
          isOrigin: isReturn,
          clusterVisual,
          onClick: () => enterNode(targetNodeId),
        });
        els.hotspotsLayer.appendChild(btn);
      });
    }

    if (behindExits.length > 0) {
      const dock = document.createElement("div");
      dock.className = "behind-camera-dock";
      behindExits.forEach((item) => {
        dock.appendChild(createBehindCameraButton(item));
      });
      els.hotspotsLayer.appendChild(dock);
    }

    // Environmental lore / inspect markers (non-navigational, theme-colored, discovery mechanic)
    const entity = state.type === "node" ? graph.nodes[state.id] : graph.edges[state.id];
    const entityAccent = getEntityAccentColor(entity);
    (entity.inspects || []).forEach((ins) => {
      const marker = createInspectMarker({
        ins,
        sceneKey: `${state.type}:${state.id}:${ins.label}`,
        accentColor: entityAccent,
      });
      els.hotspotsLayer.appendChild(marker);
    });

    renderLucideIcons();
  }

  function createInspectMarker({ ins, sceneKey, accentColor }) {
    const hasCloseup = Boolean(ins.image);
    const isAlreadyFound = state.foundInspects.has(sceneKey);
    const itemIcon = getInspectItemIcon(ins);

    const wrap = document.createElement("div");
    wrap.className = "hotspot-marker hotspot-marker--inspect has-cluster-icon";
    if (hasCloseup) wrap.classList.add("has-closeup");
    if (isAlreadyFound) wrap.classList.add("is-found", "is-inspected");
    if (ins.x >= 72) wrap.classList.add("near-right");
    if (ins.x <= 28) wrap.classList.add("near-left");
    wrap.style.left = `${ins.x}%`;
    wrap.style.top = `${ins.y}%`;
    wrap.style.setProperty("--cluster-accent", accentColor);

    const reticleBtn = document.createElement("button");
    reticleBtn.type = "button";
    reticleBtn.className = "hotspot-reticle";
    reticleBtn.setAttribute("aria-label", isAlreadyFound ? ins.label : "Inspect object");
    reticleBtn.title = isAlreadyFound ? ins.label : "Inspect";
    reticleBtn.appendChild(createLucideEl(isAlreadyFound ? itemIcon : "search"));

    const card = document.createElement("div");
    card.className = "hotspot-label inspect-card";

    const titleSpan = document.createElement("span");
    titleSpan.className = "inspect-card-title";
    titleSpan.textContent = ins.label;
    card.appendChild(titleSpan);

    const statusSpan = document.createElement("span");
    statusSpan.className = "hotspot-hint";
    statusSpan.textContent = "Object found";
    card.appendChild(statusSpan);

    if (hasCloseup) {
      const closeupBtn = document.createElement("button");
      closeupBtn.type = "button";
      closeupBtn.className = "inspect-closeup-btn";
      closeupBtn.appendChild(createLucideEl("maximize-2", "inspect-closeup-lucide"));
      closeupBtn.appendChild(document.createTextNode("View close-up"));
      closeupBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        openInspectModal(ins);
      });
      card.appendChild(closeupBtn);
    }

    reticleBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const firstTime = !state.foundInspects.has(sceneKey);
      if (firstTime) {
        state.foundInspects.add(sceneKey);
        saveFoundInspects();
        wrap.classList.add("is-found", "is-inspected", "is-revealed");
        reticleBtn.innerHTML = "";
        reticleBtn.appendChild(createLucideEl(itemIcon));
        reticleBtn.setAttribute("aria-label", ins.label);
        reticleBtn.title = ins.label;
      } else {
        wrap.classList.toggle("is-revealed");
      }
      els.description.textContent = `${ins.label}: ${ins.description}`;
      els.description.classList.add("is-inspect-lore");
    });

    wrap.appendChild(reticleBtn);
    wrap.appendChild(card);
    return wrap;
  }

  function createHotspotButton({ x, y, label, hint, variant, isOrigin, clusterVisual, onClick }) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `hotspot-marker hotspot-marker--${variant}`;
    if (isOrigin) btn.classList.add("is-origin");
    if (x >= 72) btn.classList.add("near-right");
    if (x <= 28) btn.classList.add("near-left");
    if (clusterVisual?.cluster) {
      btn.classList.add("has-cluster-icon");
      if (clusterVisual.isGateway) btn.classList.add("is-gateway");
      if (clusterVisual.cluster.accent) {
        btn.style.setProperty("--cluster-accent", clusterVisual.cluster.accent);
      }
    }
    btn.style.left = `${x}%`;
    btn.style.top = `${y}%`;

    const reticle = document.createElement("span");
    reticle.className = "hotspot-reticle";
    if (clusterVisual?.cluster?.icon) {
      reticle.appendChild(createLucideEl(clusterVisual.cluster.icon));
    } else {
      const dot = document.createElement("span");
      dot.className = "hotspot-dot";
      reticle.appendChild(dot);
    }

    const textBox = document.createElement("span");
    textBox.className = "hotspot-label";

    if (clusterVisual?.isGateway && clusterVisual.cluster?.shortName) {
      const tag = document.createElement("span");
      tag.className = "hotspot-cluster-tag";
      tag.textContent = clusterVisual.cluster.shortName;
      textBox.appendChild(tag);
    }

    const titleNode = document.createTextNode(label);
    textBox.appendChild(titleNode);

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

  function createBehindCameraButton({ label, hint, variant, isOrigin, clusterVisual, onClick }) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `behind-camera-btn behind-camera-btn--${variant}`;
    if (isOrigin) btn.classList.add("is-origin");
    if (clusterVisual?.cluster) {
      if (clusterVisual.isGateway) btn.classList.add("is-gateway");
      if (clusterVisual.cluster.accent) {
        btn.style.setProperty("--cluster-accent", clusterVisual.cluster.accent);
      }
    }

    const arrowBox = document.createElement("span");
    arrowBox.className = "behind-camera-arrow";
    arrowBox.appendChild(createLucideEl("arrow-down", "behind-arrow-lucide"));

    const body = document.createElement("span");
    body.className = "behind-camera-body";

    const titleRow = document.createElement("span");
    titleRow.className = "behind-camera-title";
    if (clusterVisual?.cluster?.icon) {
      titleRow.appendChild(createLucideEl(clusterVisual.cluster.icon, "behind-cluster-lucide"));
    }
    if (clusterVisual?.isGateway && clusterVisual.cluster?.shortName) {
      const tag = document.createElement("span");
      tag.className = "hotspot-cluster-tag";
      tag.textContent = clusterVisual.cluster.shortName;
      titleRow.appendChild(tag);
    }
    titleRow.appendChild(document.createTextNode(label));
    body.appendChild(titleRow);

    if (hint) {
      const hintSpan = document.createElement("span");
      hintSpan.className = "behind-camera-hint";
      hintSpan.textContent = hint;
      body.appendChild(hintSpan);
    }

    btn.appendChild(arrowBox);
    btn.appendChild(body);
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

  function createBackActionCard(targetLabel, onClick) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "action-btn action-btn--back";
    btn.title = "Return the way you came";

    const arrow = document.createElement("span");
    arrow.className = "action-arrow";
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "↶";

    const body = document.createElement("span");
    body.className = "action-body";
    const t = document.createElement("span");
    t.className = "action-title";
    t.textContent = "Turn back";
    const s = document.createElement("span");
    s.className = "action-sub";
    s.textContent = targetLabel;
    body.appendChild(t);
    body.appendChild(s);

    btn.appendChild(arrow);
    btn.appendChild(body);
    btn.addEventListener("click", onClick);
    return btn;
  }

  function renderQuickActions() {
    els.quickActions.innerHTML = "";

    if (state.type === "node") {
      const node = graph.nodes[state.id];
      if (state.cameViaEdgeId && graph.edges[state.cameViaEdgeId]) {
        const prevEdge = graph.edges[state.cameViaEdgeId];
        els.quickActions.appendChild(
          createBackActionCard(prevEdge.name || prevEdge.shortName, () =>
            enterEdge(state.cameViaEdgeId, node.id)
          )
        );
      }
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
      if (state.fromNodeId && graph.nodes[state.fromNodeId]) {
        const prevNode = graph.nodes[state.fromNodeId];
        els.quickActions.appendChild(
          createBackActionCard(prevNode.name || prevNode.shortName, () =>
            enterNode(state.fromNodeId)
          )
        );
      }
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

  // --- Dynamic SVG rendering of the spatial graph (Cluster & World views) ---
  function getActiveClusterId() {
    if (state.type === "node") {
      return graph.nodes[state.id]?.clusterId || "core";
    }
    return (
      graph.nodes[state.fromNodeId]?.clusterId ||
      graph.nodes[graph.edges[state.id]?.connects[0]]?.clusterId ||
      "core"
    );
  }

  function renderClusterMap(svg, svgNS, activeClusterId) {
    const cluster = graph.clusters?.[activeClusterId];
    if (els.mapClusterName) {
      els.mapClusterName.textContent = cluster ? cluster.shortName : "CLUSTER";
      els.mapClusterName.title = cluster ? cluster.name : "";
    }

    const clusterNodes = Object.values(graph.nodes).filter(
      (n) => (n.clusterId || "core") === activeClusterId
    );
    const localIds = new Set(clusterNodes.map((n) => n.id));

    // Track gateway offsets per local node so multiple gateways from the same node don't overlap
    const gatewayCountByNode = {};

    // 1. Draw internal edges and inter-cluster gateway edges
    Object.values(graph.edges).forEach((edge) => {
      const [idA, idB] = edge.connects;
      const inA = localIds.has(idA);
      const inB = localIds.has(idB);
      if (!inA && !inB) return;

      const nA = graph.nodes[idA];
      const nB = graph.nodes[idB];
      const isActive = state.type === "edge" && state.id === edge.id;
      const isVisited = state.visitedEdges.has(edge.id);

      if (inA && inB) {
        const line = document.createElementNS(svgNS, "line");
        line.setAttribute("x1", nA.mapPos.x);
        line.setAttribute("y1", nA.mapPos.y);
        line.setAttribute("x2", nB.mapPos.x);
        line.setAttribute("y2", nB.mapPos.y);
        line.setAttribute(
          "class",
          `graph-edge-line ${isVisited ? "is-visited" : ""} ${isActive ? "is-active" : ""}`
        );
        line.addEventListener("click", () => {
          if (state.devMode) enterEdge(edge.id, idA);
        });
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
        pill.addEventListener("click", () => {
          if (state.devMode) {
            enterEdge(edge.id, idA);
          } else if (state.type === "node" && edge.connects.includes(state.id)) {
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
      } else {
        // Inter-cluster gateway edge
        const localNode = inA ? nA : nB;
        const remoteNode = inA ? nB : nA;
        const remoteCluster = graph.clusters?.[remoteNode.clusterId || "core"];
        const accent = remoteCluster?.accent || "#e7b564";

        const idx = gatewayCountByNode[localNode.id] || 0;
        gatewayCountByNode[localNode.id] = idx + 1;

        // Place gateway radially outward from cluster center (170, 125)
        const dx = localNode.mapPos.x - 170;
        const dy = localNode.mapPos.y - 125;
        const baseAngle = Math.atan2(dy || 1, dx || 1);
        const angle = baseAngle + (idx === 0 ? 0 : idx % 2 === 1 ? 0.55 : -0.55);
        const gx = Math.max(32, Math.min(308, localNode.mapPos.x + Math.cos(angle) * 52));
        const gy = Math.max(20, Math.min(230, localNode.mapPos.y + Math.sin(angle) * 44));

        const line = document.createElementNS(svgNS, "line");
        line.setAttribute("x1", localNode.mapPos.x);
        line.setAttribute("y1", localNode.mapPos.y);
        line.setAttribute("x2", gx);
        line.setAttribute("y2", gy);
        line.setAttribute(
          "class",
          `graph-edge-line is-gateway ${isVisited ? "is-visited" : ""} ${isActive ? "is-active" : ""}`
        );
        line.style.stroke = isActive ? "" : accent;
        line.addEventListener("click", () => {
          if (state.devMode) enterEdge(edge.id, localNode.id);
        });
        svg.appendChild(line);

        const gw = document.createElementNS(svgNS, "rect");
        gw.setAttribute("x", gx - 28);
        gw.setAttribute("y", gy - 9);
        gw.setAttribute("width", 56);
        gw.setAttribute("height", 18);
        gw.setAttribute("rx", 4);
        gw.setAttribute("class", `graph-gateway-pill ${isActive ? "is-active" : ""}`);
        gw.style.stroke = accent;
        gw.addEventListener("click", () => {
          if (state.devMode) {
            enterEdge(edge.id, localNode.id);
          } else if (state.type === "node" && state.id === localNode.id) {
            enterEdge(edge.id, localNode.id);
          } else if (isActive) {
            enterNode(remoteNode.id);
          }
        });
        svg.appendChild(gw);

        const gLabel = document.createElementNS(svgNS, "text");
        gLabel.setAttribute("x", gx);
        gLabel.setAttribute("y", gy + 3);
        gLabel.setAttribute("class", "graph-sub-label");
        gLabel.style.fill = accent;
        gLabel.textContent = `↗ ${remoteCluster?.shortName || remoteNode.clusterId}`;
        svg.appendChild(gLabel);
      }
    });

    // 2. Draw local nodes
    clusterNodes.forEach((node) => {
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
      circle.addEventListener("click", () => {
        if (state.devMode) {
          enterNode(node.id);
        } else if (state.type === "edge") {
          const currentEdge = graph.edges[state.id];
          if (currentEdge.connects.includes(node.id)) {
            enterNode(node.id);
          }
        }
      });
      svg.appendChild(circle);

      const text = document.createElementNS(svgNS, "text");
      text.setAttribute("x", node.mapPos.x);
      text.setAttribute("y", node.mapPos.y + (node.mapPos.y < 55 ? -20 : 25));
      text.setAttribute("class", "graph-label");
      text.textContent = node.shortName || node.name;
      svg.appendChild(text);
    });
  }

  function renderWorldMap(svg, svgNS, activeClusterId) {
    const clusters = Object.values(graph.clusters || {});
    if (els.mapClusterName) {
      els.mapClusterName.textContent = "WORLD MAP";
      els.mapClusterName.title = `${clusters.length} thematic clusters`;
    }

    // Group inter-cluster edges automatically
    const clusterPairs = new Map();
    Object.values(graph.edges).forEach((edge) => {
      const cA = graph.nodes[edge.connects[0]]?.clusterId || "core";
      const cB = graph.nodes[edge.connects[1]]?.clusterId || "core";
      if (cA === cB) return;
      const key = [cA, cB].sort().join("--");
      if (!clusterPairs.has(key)) {
        clusterPairs.set(key, { cA, cB, edgeIds: [] });
      }
      clusterPairs.get(key).edgeIds.push(edge.id);
    });

    clusterPairs.forEach(({ cA, cB, edgeIds }) => {
      const clA = graph.clusters[cA];
      const clB = graph.clusters[cB];
      if (!clA || !clB) return;
      const isActive = state.type === "edge" && edgeIds.includes(state.id);
      const isVisited = edgeIds.some((eid) => state.visitedEdges.has(eid));

      const line = document.createElementNS(svgNS, "line");
      line.setAttribute("x1", clA.worldPos.x);
      line.setAttribute("y1", clA.worldPos.y);
      line.setAttribute("x2", clB.worldPos.x);
      line.setAttribute("y2", clB.worldPos.y);
      line.setAttribute(
        "class",
        `graph-edge-line ${isVisited ? "is-visited" : ""} ${isActive ? "is-active" : ""}`
      );
      svg.appendChild(line);
    });

    // Count nodes per cluster
    const counts = {};
    Object.values(graph.nodes).forEach((n) => {
      const cid = n.clusterId || "core";
      counts[cid] = (counts[cid] || 0) + 1;
    });

    clusters.forEach((cl) => {
      const isActive = cl.id === activeClusterId;
      const circle = document.createElementNS(svgNS, "circle");
      circle.setAttribute("cx", cl.worldPos.x);
      circle.setAttribute("cy", cl.worldPos.y);
      circle.setAttribute("r", isActive ? 22 : 18);
      circle.setAttribute(
        "class",
        `graph-cluster-circle ${isActive ? "is-active" : ""}`
      );
      circle.style.stroke = cl.accent || "#62d8cf";
      circle.addEventListener("click", () => {
        if (state.devMode && cl.entryNodeId) {
          state.mapView = "cluster";
          enterNode(cl.entryNodeId);
        } else if (cl.id === activeClusterId) {
          state.mapView = "cluster";
          renderGraphMap();
        }
      });
      svg.appendChild(circle);

      const label = document.createElementNS(svgNS, "text");
      label.setAttribute("x", cl.worldPos.x);
      label.setAttribute("y", cl.worldPos.y + 3);
      label.setAttribute("class", "graph-label");
      label.style.fill = cl.accent || "#e6edf3";
      label.textContent = cl.shortName;
      svg.appendChild(label);

      const sub = document.createElementNS(svgNS, "text");
      sub.setAttribute("x", cl.worldPos.x);
      sub.setAttribute("y", cl.worldPos.y + (cl.worldPos.y < 60 ? -26 : 31));
      sub.setAttribute("class", "graph-cluster-sub");
      sub.textContent = `${cl.name} (${counts[cl.id] || 0})`;
      svg.appendChild(sub);
    });
  }

  function renderGraphMap() {
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = els.graphMap;
    svg.innerHTML = "";

    const activeClusterId = getActiveClusterId();
    const hasClusters = graph.clusters && Object.keys(graph.clusters).length > 0;
    const useWorld = hasClusters && state.mapView === "world";

    if (useWorld) {
      renderWorldMap(svg, svgNS, activeClusterId);
    } else {
      renderClusterMap(svg, svgNS, activeClusterId);
    }

    if (els.mapViewClusterBtn && els.mapViewWorldBtn) {
      els.mapViewClusterBtn.classList.toggle("is-active", !useWorld);
      els.mapViewWorldBtn.classList.toggle("is-active", useWorld);
    }

    els.mapModeLabel.textContent =
      (state.type === "node" ? "NODE" : "EDGE") + (state.devMode ? " · DEV" : "");
    els.mapModeLabel.classList.toggle("is-edge", state.type === "edge");
    if (els.graphMapPanel) {
      els.graphMapPanel.classList.toggle("is-dev", state.devMode);
    }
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
  function render(pushHistory = false) {
    const entity =
      state.type === "node" ? graph.nodes[state.id] : graph.edges[state.id];

    els.badge.textContent = state.type === "node" ? "LOCATION" : "TRANSITION";
    els.badge.className = `badge ${state.type === "node" ? "badge--node" : "badge--edge"}`;

    els.subtitle.textContent = state.devMode
      ? `${entity.subtitle} · [${entity.id}]`
      : entity.subtitle;
    els.title.textContent = entity.name;
    els.description.textContent = entity.description;
    els.description.classList.remove("is-inspect-lore");

    if (els.sceneCanvas) {
      if (entity.accentColor) {
        els.sceneCanvas.style.setProperty("--scene-accent", entity.accentColor);
        els.sceneCanvas.style.boxShadow = `0 0 0 1px ${entity.accentColor}44, 0 24px 60px rgba(0, 0, 0, 0.75)`;
      } else {
        els.sceneCanvas.style.removeProperty("--scene-accent");
        els.sceneCanvas.style.boxShadow = "";
      }
    }
    ambientAudio.setScene(entity.audio);

    const totalNodes = Object.keys(graph.nodes).length;
    const totalEdges = Object.keys(graph.edges).length;
    els.stepCounter.textContent = String(state.steps).padStart(2, "0");
    els.visitedCounter.textContent = `${state.visitedNodes.size}/${totalNodes} N · ${state.visitedEdges.size}/${totalEdges} E`;

    updateSceneImage(entity.image, entity.name);
    renderHotspots();
    renderQuickActions();
    renderGraphMap();
    fitSceneCanvas();
    preloadAdjacentImages();
    syncUrl(pushHistory);
  }

  // --- HUD controls ---
  // On phones the minimap lives inline under the exits; on desktop it floats over the scene.
  const mobileQuery = window.matchMedia("(max-width: 640px)");
  const mapHomeParent = els.graphMapPanel ? els.graphMapPanel.parentNode : null;
  const mobileMapSlot = document.getElementById("mobile-map-slot");

  function placeMap() {
    if (!els.graphMapPanel || !mapHomeParent || !mobileMapSlot) return;
    const target = mobileQuery.matches && !state.hideFooter ? mobileMapSlot : mapHomeParent;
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

  function updateDevButton() {
    if (!els.toggleDevBtn) return;
    els.toggleDevBtn.classList.toggle("is-active", state.devMode);
    els.toggleDevBtn.setAttribute("aria-pressed", String(state.devMode));
    setBtnText(els.toggleDevBtn, state.devMode ? "Dev: ON" : "Dev: OFF");
  }

  function setDevMode(enabled) {
    state.devMode = Boolean(enabled);
    updateDevButton();
    render(false);
  }

  if (els.toggleDevBtn) {
    els.toggleDevBtn.addEventListener("click", () => setDevMode(!state.devMode));
  }

  if (els.mapViewClusterBtn) {
    els.mapViewClusterBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      state.mapView = "cluster";
      renderGraphMap();
    });
  }

  if (els.mapViewWorldBtn) {
    els.mapViewWorldBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      state.mapView = "world";
      renderGraphMap();
    });
  }

  // --- Interface settings & minimap collapse ---
  const UI_SETTINGS_KEY = "liminal_ui_settings_v1";

  function saveUiSettings() {
    try {
      localStorage.setItem(
        UI_SETTINGS_KEY,
        JSON.stringify({
          uiScale: state.uiScale,
          hideHeader: state.hideHeader,
          hideFooter: state.hideFooter,
          mapMinimized: state.mapMinimized,
          mapExpanded: state.mapExpanded,
        })
      );
    } catch (_) {}
  }

  function loadUiSettings() {
    try {
      const raw = localStorage.getItem(UI_SETTINGS_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (typeof saved.uiScale === "number") state.uiScale = saved.uiScale;
      if (typeof saved.hideHeader === "boolean") state.hideHeader = saved.hideHeader;
      if (typeof saved.hideFooter === "boolean") state.hideFooter = saved.hideFooter;
      if (typeof saved.mapMinimized === "boolean") state.mapMinimized = saved.mapMinimized;
      if (typeof saved.mapExpanded === "boolean") state.mapExpanded = saved.mapExpanded;
    } catch (_) {}
  }

  function applyUiSettings(persist = true) {
    document.documentElement.style.setProperty("--ui-scale", String(state.uiScale));
    if (els.appShell) {
      els.appShell.classList.toggle("is-header-hidden", state.hideHeader);
      els.appShell.classList.toggle("is-footer-hidden", state.hideFooter);
    }
    if (els.floatingRestoreBtn) {
      els.floatingRestoreBtn.hidden = !state.hideHeader;
    }
    if (els.graphMapPanel) {
      els.graphMapPanel.classList.toggle("is-minimized", state.mapMinimized);
      els.graphMapPanel.classList.toggle("is-expanded", state.mapExpanded && !state.mapMinimized);
    }
    if (els.mapExpandBtn) {
      const isExp = state.mapExpanded && !state.mapMinimized;
      const iconName = isExp ? "shrink" : "maximize-2";
      const label = isExp ? "Normal map size" : "Expand map";
      els.mapExpandBtn.innerHTML = "";
      els.mapExpandBtn.appendChild(createLucideEl(iconName, "map-min-lucide"));
      els.mapExpandBtn.setAttribute("aria-label", label);
      els.mapExpandBtn.setAttribute("title", label);
    }
    if (els.mapMinimizeBtn) {
      const iconName = state.mapMinimized ? "square" : "minus";
      const label = state.mapMinimized ? "Restore map" : "Minimize map";
      els.mapMinimizeBtn.innerHTML = "";
      els.mapMinimizeBtn.appendChild(createLucideEl(iconName, "map-min-lucide"));
      els.mapMinimizeBtn.setAttribute("aria-label", label);
      els.mapMinimizeBtn.setAttribute("title", label);
    }
    renderLucideIcons();
    if (els.optHideHeader) els.optHideHeader.checked = state.hideHeader;
    if (els.optHideFooter) els.optHideFooter.checked = state.hideFooter;
    if (els.optMinMap) els.optMinMap.checked = state.mapMinimized;
    if (els.uiScaleGroup) {
      els.uiScaleGroup.querySelectorAll(".scale-pill").forEach((btn) => {
        const s = parseFloat(btn.dataset.scale || "1");
        btn.classList.toggle("is-active", Math.abs(s - state.uiScale) < 0.01);
      });
    }
    placeMap();
    fitSceneCanvas();
    if (persist) saveUiSettings();
  }

  function setSettingsOpen(open) {
    if (!els.settingsPopover) return;
    els.settingsPopover.hidden = !open;
    if (els.toggleSettingsBtn) {
      els.toggleSettingsBtn.classList.toggle("is-active", open);
      els.toggleSettingsBtn.setAttribute("aria-expanded", String(open));
    }
  }

  if (els.toggleSettingsBtn) {
    els.toggleSettingsBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      setSettingsOpen(els.settingsPopover ? els.settingsPopover.hidden : false);
    });
  }
  if (els.floatingRestoreBtn) {
    els.floatingRestoreBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      setSettingsOpen(els.settingsPopover ? els.settingsPopover.hidden : false);
    });
  }
  if (els.closeSettingsBtn) {
    els.closeSettingsBtn.addEventListener("click", () => setSettingsOpen(false));
  }
  if (els.settingsPopover) {
    els.settingsPopover.addEventListener("click", (e) => e.stopPropagation());
  }
  document.addEventListener("click", () => setSettingsOpen(false));

  if (els.uiScaleGroup) {
    els.uiScaleGroup.addEventListener("click", (e) => {
      const btn = e.target.closest(".scale-pill");
      if (!btn) return;
      state.uiScale = parseFloat(btn.dataset.scale || "1");
      applyUiSettings(true);
    });
  }
  if (els.optHideHeader) {
    els.optHideHeader.addEventListener("change", () => {
      state.hideHeader = els.optHideHeader.checked;
      applyUiSettings(true);
    });
  }
  if (els.optHideFooter) {
    els.optHideFooter.addEventListener("change", () => {
      state.hideFooter = els.optHideFooter.checked;
      applyUiSettings(true);
    });
  }
  if (els.optMinMap) {
    els.optMinMap.addEventListener("change", () => {
      state.mapMinimized = els.optMinMap.checked;
      applyUiSettings(true);
    });
  }
  if (els.optMaximizeBtn) {
    els.optMaximizeBtn.addEventListener("click", () => {
      state.hideHeader = true;
      state.hideFooter = true;
      state.mapMinimized = true;
      applyUiSettings(true);
      setSettingsOpen(false);
    });
  }
  if (els.optResetBtn) {
    els.optResetBtn.addEventListener("click", () => {
      state.uiScale = 1;
      state.hideHeader = false;
      state.hideFooter = false;
      state.mapMinimized = false;
      state.mapExpanded = false;
      applyUiSettings(true);
    });
  }

  if (els.mapExpandBtn) {
    els.mapExpandBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (state.mapMinimized) {
        state.mapMinimized = false;
        state.mapExpanded = true;
      } else {
        state.mapExpanded = !state.mapExpanded;
      }
      applyUiSettings(true);
    });
  }
  if (els.mapMinimizeBtn) {
    els.mapMinimizeBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      state.mapMinimized = !state.mapMinimized;
      applyUiSettings(true);
    });
  }
  if (els.graphMapHeader) {
    els.graphMapHeader.addEventListener("click", () => {
      state.mapMinimized = !state.mapMinimized;
      applyUiSettings(true);
    });
  }
  if (els.graphMapPanel) {
    els.graphMapPanel.addEventListener("click", () => {
      if (state.mapMinimized) {
        state.mapMinimized = false;
        applyUiSettings(true);
      }
    });
  }

  function openInspectModal(ins) {
    if (!els.inspectModal || !ins?.image) return;
    els.inspectModalTitle.textContent = ins.label || "Inspect";
    els.inspectModalDesc.textContent = ins.description || "";
    els.inspectModalImg.src = ins.image;
    els.inspectModalImg.alt = ins.label || "Close-up";
    els.inspectModal.hidden = false;
  }

  function closeInspectModal() {
    if (!els.inspectModal) return;
    els.inspectModal.hidden = true;
  }

  if (els.inspectModalClose) {
    els.inspectModalClose.addEventListener("click", closeInspectModal);
  }
  if (els.inspectModal) {
    els.inspectModal.addEventListener("click", (e) => {
      if (e.target === els.inspectModal) closeInspectModal();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && els.inspectModal && !els.inspectModal.hidden) {
      closeInspectModal();
    }
  });

  window.addEventListener("popstate", () => {
    applyUrlState();
    updateDevButton();
    render(false);
  });

  loadUiSettings();
  loadFoundInspects();
  applyUrlState();
  updateDevButton();
  applyUiSettings(false);
  render(false);
})();

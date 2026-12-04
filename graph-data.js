window.LIMINAL_GRAPH = {
  "clusters": {
    "core": {
      "id": "core",
      "shortName": "CORE",
      "name": "Core Transit",
      "accent": "#62d8cf",
      "worldPos": {
        "x": 115,
        "y": 115
      },
      "entryNodeId": "poolrooms"
    },
    "botanical": {
      "id": "botanical",
      "shortName": "AQUA",
      "name": "Botanical & Aqueduct",
      "accent": "#6ee7b7",
      "worldPos": {
        "x": 245,
        "y": 195
      },
      "entryNodeId": "conservatory"
    },
    "cyberpunk": {
      "id": "cyberpunk",
      "shortName": "CYBER",
      "name": "Sector 9 Cyberpunk",
      "accent": "#38bdf8",
      "worldPos": {
        "x": 265,
        "y": 75
      },
      "entryNodeId": "server_vault"
    },
    "y2k_emo": {
      "id": "y2k_emo",
      "shortName": "Y2K",
      "name": "Y2K & Mirror Wing",
      "accent": "#f472b6",
      "worldPos": {
        "x": 85,
        "y": 210
      },
      "entryNodeId": "y2k_bedroom"
    },
    "weirdcore": {
      "id": "weirdcore",
      "shortName": "WEIRD",
      "name": "Weirdcore Dreamspace",
      "accent": "#facc15",
      "worldPos": {
        "x": 45,
        "y": 65
      },
      "entryNodeId": "dream_meadow"
    },
    "doomer_district": {
      "id": "doomer_district",
      "shortName": "DOOMER",
      "name": "Panelki & Winter Night",
      "accent": "#94a3b8",
      "worldPos": {
        "x": 175,
        "y": 45
      },
      "entryNodeId": "khrushchyovka_podyezd"
    },
    "crystal_cave": {
      "id": "crystal_cave",
      "shortName": "CRYSTAL",
      "name": "Crystal Cavern Depths",
      "accent": "#a78bfa",
      "worldPos": {
        "x": 42,
        "y": 145
      },
      "entryNodeId": "quartz_gallery"
    },
    "chem_lab": {
      "id": "chem_lab",
      "shortName": "CHEMLAB",
      "name": "Sublevel Chemical Lab",
      "accent": "#4ade80",
      "worldPos": {
        "x": 168,
        "y": 222
      },
      "entryNodeId": "decon_airlock"
    },
    "toxic_waste": {
      "id": "toxic_waste",
      "shortName": "TOXIC",
      "name": "Toxic Containment Sector",
      "accent": "#a3e635",
      "worldPos": {
        "x": 168,
        "y": 165
      },
      "entryNodeId": "drum_yard"
    },
    "parking_wing": {
      "id": "parking_wing",
      "shortName": "PARKING",
      "name": "Deep Parking Levels",
      "accent": "#eab308",
      "worldPos": {
        "x": 76,
        "y": 118
      },
      "entryNodeId": "parking_ramp_b5"
    }
  },
  "nodes": {
    "poolrooms": {
      "id": "poolrooms",
      "clusterId": "core",
      "shortName": "POOLS",
      "name": "The Poolrooms",
      "subtitle": "NODE 01 // ENDLESS NATATORIUM",
      "description": "An endless chamber clad in glossy white ceramic tile. Warm, crystal-clear turquoise water sits completely still while diffused light from an overhead frosted skylight seems to have no origin. In the distance, a faint ventilation hum lingers.",
      "image": "assets/loc_poolrooms.png",
      "mapPos": {
        "x": 95,
        "y": 45
      },
      "hotspots": [
        {
          "targetEdgeId": "tunnel",
          "label": "Side arch",
          "hint": "Passage toward Parking B4",
          "x": 7,
          "y": 58
        },
        {
          "targetEdgeId": "corridor",
          "label": "Steel service door",
          "hint": "Passage toward the Office",
          "x": 19,
          "y": 53
        },
        {
          "targetEdgeId": "stairwell",
          "label": "Tiled stairs ascending",
          "hint": "Passage toward the Mall",
          "x": 84,
          "y": 52
        }
      ]
    },
    "office": {
      "id": "office",
      "clusterId": "core",
      "shortName": "OFFICE",
      "name": "Night Office (Level 0)",
      "subtitle": "NODE 02 // LATE-90S OPEN-PLAN",
      "description": "Rows of empty cubicles and damp patterned carpet stretch toward the horizon. Overhead fluorescent panels buzz at a steady 50 Hz hum. Every wall clock stopped just past midnight.",
      "image": "assets/loc_office.png",
      "mapPos": {
        "x": 55,
        "y": 130
      },
      "hotspots": [
        {
          "targetEdgeId": "corridor",
          "label": "Steel fire door",
          "hint": "Passage toward the Poolrooms",
          "x": 14,
          "y": 54
        },
        {
          "targetEdgeId": "vestibule",
          "label": "Rear office door",
          "hint": "Passage toward the 1970s Hotel",
          "x": 58.5,
          "y": 48
        },
        {
          "targetEdgeId": "elevator",
          "label": "Freight elevator",
          "hint": "Passage toward the Mall",
          "x": 82,
          "y": 56
        },
        {
          "targetEdgeId": "office_chemlab",
          "label": "Hazmat airlock behind you",
          "hint": "Sterile chemical fumes and mint-green fluorescent light leak from behind you",
          "x": 50,
          "y": 50,
          "behindCamera": true
        }
      ]
    },
    "mall": {
      "id": "mall",
      "clusterId": "core",
      "shortName": "MALL",
      "name": "Abandoned Mall (3:00 AM)",
      "subtitle": "NODE 03 // 1980S ATRIUM",
      "description": "Potted indoor palms and shuttered storefronts reflect across veined marble floors in faded pastel magenta and cyan neon. The air smells of ozone and dust while distant muffled muzak echoes through the empty atrium.",
      "image": "assets/loc_mall.png",
      "mapPos": {
        "x": 165,
        "y": 115
      },
      "hotspots": [
        {
          "targetEdgeId": "elevator",
          "label": "Freight elevator",
          "hint": "Passage toward the Office",
          "x": 16,
          "y": 50
        },
        {
          "targetEdgeId": "escalator",
          "label": "Atrium transit doors",
          "hint": "Passage toward the Subway",
          "x": 46.5,
          "y": 45
        },
        {
          "targetEdgeId": "stairwell",
          "label": "Concrete stairs descending",
          "hint": "Passage toward the Poolrooms",
          "x": 84,
          "y": 72
        },
        {
          "targetEdgeId": "mall_weirdcore",
          "label": "White door behind you",
          "hint": "Warm daylight and grass scent drift from an unmarked door behind you",
          "x": 50,
          "y": 50,
          "behindCamera": true
        }
      ]
    },
    "subway": {
      "id": "subway",
      "clusterId": "core",
      "shortName": "SUBWAY",
      "name": "Abandoned Subway Platform",
      "subtitle": "NODE 04 // DEEP TRANSIT LEVEL",
      "description": "A silent underground station platform lined with sage-green and cream tile. No train ever arrives in the dark pit beside the yellow tactile strip, yet cool fluorescent tubes hum above a stopped escalator and an arched pedestrian tunnel.",
      "image": "assets/loc_subway.png",
      "mapPos": {
        "x": 245,
        "y": 175
      },
      "hotspots": [
        {
          "targetEdgeId": "escalator",
          "label": "Stopped escalator",
          "hint": "Passage toward the Mall",
          "x": 23,
          "y": 46
        },
        {
          "targetEdgeId": "underpass",
          "label": "Tiled arch tunnel",
          "hint": "Passage toward the 1970s Hotel",
          "x": 50,
          "y": 49
        },
        {
          "targetEdgeId": "ramp",
          "label": "Steel doors (P)",
          "hint": "Passage toward Parking B4",
          "x": 84,
          "y": 57
        },
        {
          "targetEdgeId": "track_tunnel",
          "label": "Dark track tunnel",
          "hint": "Passage toward Cyber-Clinic",
          "x": 39.5,
          "y": 49.5
        },
        {
          "targetEdgeId": "subway_doomer",
          "label": "Frozen stairwell behind you",
          "hint": "Cold winter air and amber light drift down concrete steps behind you",
          "x": 50,
          "y": 50,
          "behindCamera": true
        }
      ]
    },
    "hotel": {
      "id": "hotel",
      "clusterId": "core",
      "shortName": "HOTEL",
      "name": "1970s Hotel Corridor",
      "subtitle": "NODE 05 // ENDLESS GUEST FLOOR",
      "description": "Warm amber brass sconces cast a honeyed glow across geometric burnt-orange carpet and walnut wainscoting. Behind heavy frosted-glass double doors lies an office annex, while a vintage illuminated METRO entrance descends into tile.",
      "image": "assets/loc_hotel.png",
      "mapPos": {
        "x": 85,
        "y": 200
      },
      "hotspots": [
        {
          "targetEdgeId": "vestibule",
          "label": "Walnut double doors",
          "hint": "Passage toward the Office",
          "x": 27,
          "y": 49
        },
        {
          "targetEdgeId": "underpass",
          "label": "Metro glass entrance",
          "hint": "Passage toward the Subway",
          "x": 68,
          "y": 50
        },
        {
          "targetEdgeId": "greenhouse_door",
          "label": "Right alcove doorway",
          "hint": "Passage toward the Conservatory",
          "x": 88.5,
          "y": 48
        },
        {
          "targetEdgeId": "hotel_y2k",
          "label": "Door 2004 behind you",
          "hint": "Pink fairy-light glow leaks from a beaded threshold behind you",
          "x": 50,
          "y": 50,
          "behindCamera": true
        }
      ]
    },
    "parking": {
      "id": "parking",
      "clusterId": "core",
      "shortName": "PARKING",
      "name": "Subterranean Parking B4",
      "subtitle": "NODE 06 // CONCRETE DECK B4",
      "description": "Unoccupied concrete stalls with crisp yellow lines stretch beneath low industrial vapour lamps. Humid turquoise mist drifts out of a white-tiled utility arch on the left, opposite raised steel fire doors striped in hazard yellow.",
      "image": "assets/loc_parking.png",
      "mapPos": {
        "x": 240,
        "y": 50
      },
      "hotspots": [
        {
          "targetEdgeId": "tunnel",
          "label": "White-tiled tunnel",
          "hint": "Passage toward the Poolrooms",
          "x": 31,
          "y": 53
        },
        {
          "targetEdgeId": "ramp",
          "label": "Hazard fire doors",
          "hint": "Passage toward the Subway",
          "x": 73.5,
          "y": 46
        },
        {
          "targetEdgeId": "cable_duct",
          "label": "Under-platform duct",
          "hint": "Passage toward Server Vault",
          "x": 73,
          "y": 61
        },
        {
          "targetEdgeId": "parking_b4_ramp",
          "label": "B5 down-ramp behind you",
          "hint": "A curving concrete spiral ramp descends to level B5 behind you",
          "x": 50,
          "y": 50,
          "behindCamera": true
        }
      ]
    },
    "conservatory": {
      "id": "conservatory",
      "clusterId": "botanical",
      "shortName": "CONSERV.",
      "name": "Overgrown Conservatory",
      "subtitle": "NODE 07 // 1970S BRUTALIST GLASSHOUSE",
      "description": "Condensation beads across frosted skylights and oxidized verdigris copper ribs. Silent ferns crowd wet pale celadon-green tiles between a warm amber walnut doorway and a misty glasshouse arch.",
      "image": "assets/loc_conservatory.png",
      "mapPos": {
        "x": 70,
        "y": 75
      },
      "hotspots": [
        {
          "targetEdgeId": "greenhouse_door",
          "label": "Amber walnut door",
          "hint": "Passage toward the 1970s Hotel",
          "x": 12.4,
          "y": 52.05
        },
        {
          "targetEdgeId": "glassway",
          "label": "Verdigris glass arch",
          "hint": "Passage toward the Aqueduct",
          "x": 83.1,
          "y": 46.05
        }
      ]
    },
    "aqueduct": {
      "id": "aqueduct",
      "clusterId": "botanical",
      "shortName": "AQUEDUCT",
      "name": "Subterranean Aqueduct",
      "subtitle": "NODE 08 // CELADON WATER CHANNEL",
      "description": "A vaulted brutalist concrete gallery bisected by a still mirror-like channel of celadon water. Humid mist drifts past a glazed greenhouse arch toward a grated metal staircase rising to the catwalk.",
      "image": "assets/loc_aqueduct.png",
      "mapPos": {
        "x": 185,
        "y": 80
      },
      "hotspots": [
        {
          "targetEdgeId": "glassway",
          "label": "Glazed greenhouse arch",
          "hint": "Passage toward the Conservatory",
          "x": 15.3,
          "y": 46.6
        },
        {
          "targetEdgeId": "catwalk",
          "label": "Grated copper stairs",
          "hint": "Passage toward the Observatory",
          "x": 86,
          "y": 52.5
        },
        {
          "targetEdgeId": "drainage",
          "label": "Dark tunnel entrance",
          "hint": "Passage toward Sluice Chamber",
          "x": 74.5,
          "y": 51.75
        }
      ]
    },
    "observatory": {
      "id": "observatory",
      "clusterId": "botanical",
      "shortName": "OBSERV.",
      "name": "Botanical Observatory Dome",
      "subtitle": "NODE 09 // FOGGY ROTUNDA SANCTUARY",
      "description": "A quiet circular rotunda beneath a fogged frosted-glass dome framed in verdigris copper. Rainwater rests motionless in a central celadon basin beside an open concrete portal and grated catwalk descending into mist.",
      "image": "assets/loc_observatory.png",
      "mapPos": {
        "x": 260,
        "y": 150
      },
      "hotspots": [
        {
          "targetEdgeId": "catwalk",
          "label": "Mist catwalk portal",
          "hint": "Passage toward the Aqueduct",
          "x": 30.4,
          "y": 49.7
        },
        {
          "targetEdgeId": "overgrown_arch",
          "label": "Overgrown side arch",
          "hint": "Passage toward Sluice Chamber",
          "x": 72.5,
          "y": 50.5
        }
      ]
    },
    "sluice_hall": {
      "id": "sluice_hall",
      "clusterId": "botanical",
      "shortName": "SLUICE",
      "name": "Flooded Sluice Chamber",
      "subtitle": "NODE 10 // BRUTALIST CISTERN SLUICE",
      "description": "Shallow rainwater pools across pale celadon ceramic tiles beneath a fogged glass skylight. Oxidized verdigris sluice gates divide a dark vaulted aqueduct tunnel from an overgrown fern archway.",
      "image": "assets/loc_sluice_hall.png",
      "mapPos": {
        "x": 165,
        "y": 195
      },
      "hotspots": [
        {
          "targetEdgeId": "drainage",
          "label": "Vaulted aqueduct mouth",
          "hint": "Passage toward the Aqueduct",
          "x": 23.9,
          "y": 51.2
        },
        {
          "targetEdgeId": "overgrown_arch",
          "label": "Fern concrete arch",
          "hint": "Passage toward the Observatory",
          "x": 78.5,
          "y": 49.75
        }
      ]
    },
    "server_vault": {
      "id": "server_vault",
      "clusterId": "cyberpunk",
      "shortName": "SERVERS",
      "name": "Cryogenic Server Vault",
      "subtitle": "NODE 11 // CRYOGENIC DATA VAULT",
      "description": "Rows of tall matte-black server racks hum with cyan and electric-blue status LEDs above perforated steel grating. Overhead fiber-optic cable trays converge between a yellow-striped floor hatch, a magenta-lit airlock, and a sterile teal clinic doorway.",
      "image": "assets/loc_server_vault.png",
      "mapPos": {
        "x": 70,
        "y": 55
      },
      "hotspots": [
        {
          "targetEdgeId": "cable_duct",
          "label": "Hazard floor hatch",
          "hint": "Passage toward Parking B4",
          "x": 11,
          "y": 69
        },
        {
          "targetEdgeId": "neon_airlock",
          "label": "Magenta airlock",
          "hint": "Passage toward Neon Alley",
          "x": 50,
          "y": 50
        },
        {
          "targetEdgeId": "clinic_corridor",
          "label": "Teal LED doorway",
          "hint": "Passage toward Cyber-Clinic",
          "x": 92,
          "y": 50
        }
      ]
    },
    "neon_alley": {
      "id": "neon_alley",
      "clusterId": "cyberpunk",
      "shortName": "ALLEY",
      "name": "Sector 9 Neon Alley",
      "subtitle": "NODE 12 // RAIN-SLICKED SECTOR 9",
      "description": "A silent megablock service alley at perpetual 3:00 AM. Wet black asphalt mirrors vertical magenta and cyan neon light bars beneath tangled power cables, flanked by a brushed-steel vault airlock and a frosted-glass clinic vestibule.",
      "image": "assets/loc_neon_alley.png",
      "mapPos": {
        "x": 175,
        "y": 85
      },
      "hotspots": [
        {
          "targetEdgeId": "neon_airlock",
          "label": "Steel vault airlock",
          "hint": "Passage toward Server Vault",
          "x": 16.5,
          "y": 52
        },
        {
          "targetEdgeId": "clinic_vestibule",
          "label": "Frosted glass vestibule",
          "hint": "Passage toward Cyber-Clinic",
          "x": 84,
          "y": 50
        },
        {
          "targetEdgeId": "steam_conduit",
          "label": "Steam-filled alley",
          "hint": "Passage toward Reactor Core",
          "x": 50,
          "y": 55
        }
      ]
    },
    "cyber_clinic": {
      "id": "cyber_clinic",
      "clusterId": "cyberpunk",
      "shortName": "CLINIC",
      "name": "Abandoned Cyber-Clinic",
      "subtitle": "NODE 13 // AUGMENTATION BAY",
      "description": "Vacant chrome surgical chairs sit beneath dark monitors glowing faintly teal against glossy white-and-slate paneling. Rain-misty glass doors glow with magenta street light between a blue security corridor and a concrete transit stairwell.",
      "image": "assets/loc_cyber_clinic.png",
      "mapPos": {
        "x": 85,
        "y": 165
      },
      "hotspots": [
        {
          "targetEdgeId": "clinic_corridor",
          "label": "Blue security corridor",
          "hint": "Passage toward Server Vault",
          "x": 12.5,
          "y": 50
        },
        {
          "targetEdgeId": "clinic_vestibule",
          "label": "Rain-misty glass doors",
          "hint": "Passage toward Neon Alley",
          "x": 56.5,
          "y": 52
        },
        {
          "targetEdgeId": "track_tunnel",
          "label": "Concrete stairwell",
          "hint": "Passage toward the Subway",
          "x": 81.5,
          "y": 52
        }
      ]
    },
    "reactor_core": {
      "id": "reactor_core",
      "clusterId": "cyberpunk",
      "shortName": "REACTOR",
      "name": "Megablock Cooling Reactor",
      "subtitle": "NODE 14 // HEAVY COOLING TURBINES",
      "description": "Towering cylindrical steel turbines and hydraulic pistons hiss with rising steam beneath bundles of thick black power cables and glowing cyan and magenta coolant pipes. Beyond the grated catwalk, a single amber-lit armored blast doorway leads deeper.",
      "image": "assets/loc_reactor_core.png",
      "mapPos": {
        "x": 265,
        "y": 65
      },
      "hotspots": [
        {
          "targetEdgeId": "steam_conduit",
          "label": "Steam conduit behind",
          "hint": "Turn back toward Neon Alley",
          "x": 50,
          "y": 90,
          "behindCamera": true
        },
        {
          "targetEdgeId": "blast_gantry",
          "label": "Amber blast doorway",
          "hint": "Passage toward Cable Foundry",
          "x": 68,
          "y": 52
        }
      ]
    },
    "cable_foundry": {
      "id": "cable_foundry",
      "clusterId": "cyberpunk",
      "shortName": "FOUNDRY",
      "name": "High-Voltage Cable Foundry",
      "subtitle": "NODE 15 // ROBOTIC SPOOLING HALL",
      "description": "Giant industrial wire-spooling drums and frozen yellow robotic assembly arms stand beneath overhead gantry cranes and hanging curtains of glowing fiber-optic cables. In the center background, a pressurized cyan hatch descends toward the mainframe sanctum.",
      "image": "assets/loc_cable_foundry.png",
      "mapPos": {
        "x": 265,
        "y": 150
      },
      "hotspots": [
        {
          "targetEdgeId": "blast_gantry",
          "label": "Gantry bay behind",
          "hint": "Turn back toward Reactor Core",
          "x": 50,
          "y": 90,
          "behindCamera": true
        },
        {
          "targetEdgeId": "hatch_shaft",
          "label": "Pressurized cyan hatch",
          "hint": "Passage toward Netrunner Sanctum",
          "x": 50,
          "y": 55
        }
      ]
    },
    "netrunner_den": {
      "id": "netrunner_den",
      "clusterId": "cyberpunk",
      "shortName": "SANCTUM",
      "name": "Overclocked Netrunner Sanctum",
      "subtitle": "NODE 16 // MAINFRAME LEAF SANCTUM",
      "description": "Stacked CRT telemetry monitors, oscilloscopes, and liquid-cooled server monoliths surround a vacant cybernetic chair wired into a cascade of glowing cyan umbilical cables. There is no further passage here—only the airlock behind you.",
      "image": "assets/loc_netrunner_den.png",
      "mapPos": {
        "x": 215,
        "y": 210
      },
      "hotspots": [
        {
          "targetEdgeId": "hatch_shaft",
          "label": "Sanctum airlock behind",
          "hint": "Turn back toward Cable Foundry",
          "x": 50,
          "y": 90,
          "behindCamera": true
        }
      ]
    },
    "y2k_bedroom": {
      "id": "y2k_bedroom",
      "clusterId": "y2k_emo",
      "shortName": "Y2K Bedroom",
      "name": "Y2K Pink Emo Bedroom",
      "subtitle": "2004 Nostalgia Wing",
      "description": "Warm pink fairy lights and CRT monitor glow wash over a pink-and-black checkerboard rug. Behind a beaded curtain lies a cluttered closet, while a tall silver-framed vanity mirror on the right ripples with an unnatural dark-violet reflection.",
      "image": "assets/loc_y2k_bedroom.png",
      "mapPos": {
        "x": 105,
        "y": 65
      },
      "hotspots": [
        {
          "targetEdgeId": "hotel_y2k",
          "label": "Hotel corridor behind you",
          "hint": "Turn back toward the 1970s hotel hallway",
          "x": 50,
          "y": 50,
          "behindCamera": true
        },
        {
          "targetEdgeId": "y2k_closet_link",
          "label": "Beaded closet doorway",
          "hint": "Pink-and-black beaded curtains hiding a walk-in closet",
          "x": 11.5,
          "y": 48
        },
        {
          "targetEdgeId": "mirror_crossing",
          "label": "Ornate full-length mirror",
          "hint": "Deep-violet darkness ripples inside the silver mirror frame",
          "x": 89,
          "y": 52
        }
      ]
    },
    "y2k_closet": {
      "id": "y2k_closet",
      "clusterId": "y2k_emo",
      "shortName": "Emo Closet",
      "name": "Pink & Black Vanity Closet",
      "subtitle": "2004 Nostalgia Wing",
      "description": "Hot-pink shag carpet, striped hoodies, studded bags, and a glowing heart-shaped neon mirror surrounded by CD jewel cases and a silver flip phone. Time feels frozen at 11:47 PM in 2005.",
      "image": "assets/loc_y2k_closet.png",
      "mapPos": {
        "x": 55,
        "y": 165
      },
      "hotspots": [
        {
          "targetEdgeId": "y2k_closet_link",
          "label": "Back to Y2K Bedroom",
          "hint": "Step back out through the beaded curtains",
          "x": 50,
          "y": 50,
          "behindCamera": true
        }
      ]
    },
    "mirror_threshold": {
      "id": "mirror_threshold",
      "clusterId": "y2k_emo",
      "shortName": "Mirror Gallery",
      "name": "Reversed Mirror Gallery",
      "subtitle": "Other Side of the Glass",
      "description": "On the dark side of the vanity mirror, everything is inverted into matte-black paneling, cracked silvered glass, and wet checkered marble reflecting cold cyan-violet mist.",
      "image": "assets/loc_mirror_threshold.png",
      "mapPos": {
        "x": 210,
        "y": 80
      },
      "hotspots": [
        {
          "targetEdgeId": "mirror_crossing",
          "label": "Back through the mirror",
          "hint": "Return to the warm pink Y2K bedroom side",
          "x": 50,
          "y": 50,
          "behindCamera": true
        },
        {
          "targetEdgeId": "mirror_lounge",
          "label": "Crimson-lit archway",
          "hint": "Faint pink-white static and dark posters gleam inside",
          "x": 9,
          "y": 49
        },
        {
          "targetEdgeId": "mirror_boudoir",
          "label": "Obsidian-glass corridor",
          "hint": "A narrow mirrored hall recedes into violet fog",
          "x": 85,
          "y": 52
        }
      ]
    },
    "dark_emo_lounge": {
      "id": "dark_emo_lounge",
      "clusterId": "y2k_emo",
      "shortName": "Shadow Lounge",
      "name": "Shadow Basement Lounge",
      "subtitle": "Other Side of the Glass",
      "description": "An underground rehearsal den on the far side of the glass. Faded monochrome band flyers peel from black walls while an unplugged electric guitar leans beside a CRT television humming with pale static.",
      "image": "assets/loc_dark_emo_lounge.png",
      "mapPos": {
        "x": 180,
        "y": 185
      },
      "hotspots": [
        {
          "targetEdgeId": "mirror_lounge",
          "label": "Back to Mirror Gallery",
          "hint": "Return to the cracked silvered-glass gallery",
          "x": 50,
          "y": 50,
          "behindCamera": true
        },
        {
          "targetEdgeId": "lounge_boudoir",
          "label": "Parted velvet curtains",
          "hint": "Cold violet haze leaks past heavy black drapes",
          "x": 82,
          "y": 48
        }
      ]
    },
    "void_boudoir": {
      "id": "void_boudoir",
      "clusterId": "y2k_emo",
      "shortName": "Dark Bedroom",
      "name": "Inverted Dark Bedroom",
      "subtitle": "Other Side of the Glass",
      "description": "The gothic-emo twin of the pink bedroom: a wrought-iron four-poster bed draped in tattered black and crimson lace, wilted black roses on a dark vanity, and a single flickering pale-magenta neon heart.",
      "image": "assets/loc_void_boudoir.png",
      "mapPos": {
        "x": 280,
        "y": 160
      },
      "hotspots": [
        {
          "targetEdgeId": "mirror_boudoir",
          "label": "Back to Mirror Gallery",
          "hint": "Retreat down the obsidian-glass corridor",
          "x": 50,
          "y": 50,
          "behindCamera": true
        },
        {
          "targetEdgeId": "lounge_boudoir",
          "label": "Curtained static archway",
          "hint": "Faint CRT static glow flickers beyond black lace",
          "x": 8.5,
          "y": 52
        }
      ]
    },
    "dream_meadow": {
      "id": "dream_meadow",
      "clusterId": "weirdcore",
      "shortName": "Sky Meadow",
      "name": "Artificial Sky Meadow",
      "subtitle": "Weirdcore Dreamspace",
      "description": "Rolling bright green grass beneath a flat painted cyan sky and motionless cumulus clouds. A beige CRT monitor on a pedestal watches silently with one giant eye, flanked by a freestanding white door and a floating checkered arch.",
      "image": "assets/loc_dream_meadow.png",
      "mapPos": {
        "x": 100,
        "y": 65
      },
      "hotspots": [
        {
          "targetEdgeId": "mall_weirdcore",
          "label": "Mall door behind you",
          "hint": "Step back toward the 3:00 AM shopping mall",
          "x": 50,
          "y": 50,
          "behindCamera": true
        },
        {
          "targetEdgeId": "meadow_hall",
          "label": "Freestanding white door",
          "hint": "Ajar wooden door revealing checkered tiles inside",
          "x": 17,
          "y": 46
        },
        {
          "targetEdgeId": "meadow_atrium",
          "label": "Floating checkered arch",
          "hint": "Stone archway hovering above the grassy hill",
          "x": 81.5,
          "y": 34
        }
      ]
    },
    "weird_checkered_hall": {
      "id": "weird_checkered_hall",
      "clusterId": "weirdcore",
      "shortName": "Checkered Hall",
      "name": "Endless Checkered Hall",
      "subtitle": "Weirdcore Dreamspace",
      "description": "Glossy black-and-white tiles stretch between pastel-pink and sky-blue walls hung with empty cloud-window frames. A tall clock ticks without hands beside a warm yellow-lit staircase.",
      "image": "assets/loc_weird_checkered_hall.png",
      "mapPos": {
        "x": 75,
        "y": 175
      },
      "hotspots": [
        {
          "targetEdgeId": "meadow_hall",
          "label": "Back to Sky Meadow",
          "hint": "Return through the white doorframe to the grass",
          "x": 50,
          "y": 50,
          "behindCamera": true
        },
        {
          "targetEdgeId": "hall_void",
          "label": "Yellow-lit staircase arch",
          "hint": "Concrete stairs climbing into soft lavender fog",
          "x": 81.5,
          "y": 50
        }
      ]
    },
    "eye_atrium": {
      "id": "eye_atrium",
      "clusterId": "weirdcore",
      "shortName": "Watcher Atrium",
      "name": "CRT Watcher Atrium",
      "subtitle": "Weirdcore Dreamspace",
      "description": "Pale-yellow tiled pillars frame bright cloud-sky windows above shallow mirror-still water. Stacked vintage televisions watch the courtyard with calm unblinking eyes while a dark-violet doorway hovers above the pool.",
      "image": "assets/loc_eye_atrium.png",
      "mapPos": {
        "x": 230,
        "y": 80
      },
      "hotspots": [
        {
          "targetEdgeId": "meadow_atrium",
          "label": "Back to Sky Meadow",
          "hint": "Return through the checkered colonnade to the hill",
          "x": 50,
          "y": 50,
          "behindCamera": true
        },
        {
          "targetEdgeId": "atrium_void",
          "label": "Floating violet doorway",
          "hint": "Dark-violet frame hovering above mirror-still water",
          "x": 13.5,
          "y": 48
        }
      ]
    },
    "liminal_stair_void": {
      "id": "liminal_stair_void",
      "clusterId": "weirdcore",
      "shortName": "Stair Void",
      "name": "Impossible Staircase Void",
      "subtitle": "Weirdcore Dreamspace",
      "description": "Interlocking pastel-cream and teal concrete staircases climb into soft lavender-white fog, while a lone red plastic chair hovers effortlessly in the stairwell void.",
      "image": "assets/loc_liminal_stair_void.png",
      "mapPos": {
        "x": 210,
        "y": 190
      },
      "hotspots": [
        {
          "targetEdgeId": "atrium_void",
          "label": "Back to Watcher Atrium",
          "hint": "Return toward the tiled water courtyard",
          "x": 50,
          "y": 50,
          "behindCamera": true
        },
        {
          "targetEdgeId": "hall_void",
          "label": "Glowing white doorframe",
          "hint": "Open white door leading onto checkered tiles",
          "x": 6,
          "y": 54
        }
      ]
    },
    "khrushchyovka_podyezd": {
      "id": "khrushchyovka_podyezd",
      "clusterId": "doomer_district",
      "shortName": "Podyezd",
      "name": "Khrushchyovka Stairwell",
      "subtitle": "Panelki & Winter Night",
      "description": "Peeling seafoam-green paint, rusted metal mailboxes, and a bare 40-watt amber bulb humming overhead. A frost-rimed steel door on the left opens onto snowy orange streetlights, while an ajar apartment door on the right spills warm kitchen light.",
      "image": "assets/loc_khrushchyovka_podyezd.png",
      "mapPos": {
        "x": 95,
        "y": 70
      },
      "hotspots": [
        {
          "targetEdgeId": "subway_doomer",
          "label": "Subway stairs behind you",
          "hint": "Descend back toward the tiled underground platform",
          "x": 50,
          "y": 50,
          "behindCamera": true
        },
        {
          "targetEdgeId": "podyezd_courtyard",
          "label": "Frost-rimed steel door",
          "hint": "Heavy entrance door opening onto snowy orange streetlights",
          "x": 24.5,
          "y": 52
        },
        {
          "targetEdgeId": "podyezd_kitchen",
          "label": "Ajar apartment door",
          "hint": "Warm tungsten light spilling from a quiet kitchen",
          "x": 76.5,
          "y": 50
        }
      ]
    },
    "doomer_kitchen": {
      "id": "doomer_kitchen",
      "clusterId": "doomer_district",
      "shortName": "Kitchen",
      "name": "Late-Night Soviet Kitchen",
      "subtitle": "Panelki & Winter Night",
      "description": "3:00 AM beneath a low tungsten pendant lamp. A cassette player and glass teacup in a metal holder rest on floral oilcloth beside a humming white refrigerator, looking out through frost-rimmed glass at snowy panel blocks.",
      "image": "assets/loc_doomer_kitchen.png",
      "mapPos": {
        "x": 65,
        "y": 180
      },
      "hotspots": [
        {
          "targetEdgeId": "podyezd_kitchen",
          "label": "Back to Podyezd",
          "hint": "Step back out through the apartment hallway",
          "x": 50,
          "y": 50,
          "behindCamera": true
        }
      ]
    },
    "panelki_courtyard": {
      "id": "panelki_courtyard",
      "clusterId": "doomer_district",
      "shortName": "Courtyard",
      "name": "Snowy Panelki Courtyard",
      "subtitle": "Panelki & Winter Night",
      "description": "Nine-story concrete panelki enclose a silent winter courtyard under sparse orange sodium streetlights. Empty swings creak faintly in the falling snow beside a concrete archway leading to the street.",
      "image": "assets/loc_panelki_courtyard.png",
      "mapPos": {
        "x": 225,
        "y": 75
      },
      "hotspots": [
        {
          "targetEdgeId": "podyezd_courtyard",
          "label": "Podyezd door behind you",
          "hint": "Return inside the warm amber-lit stairwell",
          "x": 50,
          "y": 50,
          "behindCamera": true
        },
        {
          "targetEdgeId": "courtyard_tram",
          "label": "Snow-dusted concrete arch",
          "hint": "Tunnel beneath the panelki leading to the street",
          "x": 85,
          "y": 72
        }
      ]
    },
    "night_tram_stop": {
      "id": "night_tram_stop",
      "clusterId": "doomer_district",
      "shortName": "Tram Stop",
      "name": "2:00 AM Winter Tram Stop",
      "subtitle": "Panelki & Winter Night",
      "description": "A rusted metal shelter and snow-packed steel tram rails stretching into cold blue-amber fog. No tram has passed for hours, though the overhead wires still hum softly in the freezing air.",
      "image": "assets/loc_night_tram_stop.png",
      "mapPos": {
        "x": 220,
        "y": 185
      },
      "hotspots": [
        {
          "targetEdgeId": "courtyard_tram",
          "label": "Back through the arch",
          "hint": "Return into the snowy panelki courtyard",
          "x": 50,
          "y": 50,
          "behindCamera": true
        }
      ]
    },
    "quartz_gallery": {
      "id": "quartz_gallery",
      "clusterId": "crystal_cave",
      "shortName": "Quartz Hall",
      "name": "Bioluminescent Quartz Gallery",
      "subtitle": "Crystal Cavern Depths",
      "description": "Towering translucent white and pale-cyan quartz spires rise from damp limestone walls. A narrow violet-amethyst fissure glows on the left while a luminous cyan cavern arch leads toward subterranean water.",
      "image": "assets/loc_quartz_gallery.png",
      "mapPos": {
        "x": 95,
        "y": 70
      },
      "hotspots": [
        {
          "targetEdgeId": "parking_crystal",
          "label": "Level B6 breach behind you",
          "hint": "Return through the broken concrete wall to Flooded Level B6",
          "x": 50,
          "y": 50,
          "behindCamera": true
        },
        {
          "targetEdgeId": "quartz_amethyst",
          "label": "Glowing amethyst fissure",
          "hint": "Narrow rock cleft lit by deep violet crystals",
          "x": 11,
          "y": 56
        },
        {
          "targetEdgeId": "quartz_lake",
          "label": "Crystalline lake archway",
          "hint": "Pale-cyan quartz tunnel leading toward underground water",
          "x": 42,
          "y": 46
        }
      ],
      "accentColor": "#38bdf8",
      "audio": {
        "preset": "water_echo",
        "cues": [
          "distant_cave_drip",
          "crystal_resonance_hum",
          "wet_stone_reverb"
        ]
      },
      "inspects": [
        {
          "label": "Mineral Reflection Pool",
          "description": "Still subterranean water mirroring the pale-cyan quartz spires overhead.",
          "x": 55,
          "y": 82,
          "soundCue": "water_drop"
        },
        {
          "label": "Luminous Quartz Spire",
          "description": "A translucent pillar humming softly with cool mineral bioluminescence.",
          "x": 78,
          "y": 44,
          "soundCue": "crystal_chime"
        }
      ]
    },
    "amethyst_grotto": {
      "id": "amethyst_grotto",
      "clusterId": "crystal_cave",
      "shortName": "Amethyst",
      "name": "Deep Amethyst Geode",
      "subtitle": "Crystal Cavern Depths",
      "description": "A hollow geode chamber encrusted floor-to-ceiling with faceted violet amethyst crystals. Wet dark basalt mirrors the purple glow beside a low cyan tunnel.",
      "image": "assets/loc_amethyst_grotto.png",
      "mapPos": {
        "x": 65,
        "y": 185
      },
      "hotspots": [
        {
          "targetEdgeId": "quartz_amethyst",
          "label": "Back to Quartz Gallery",
          "hint": "Return through the violet crystal fissure",
          "x": 50,
          "y": 50,
          "behindCamera": true
        },
        {
          "targetEdgeId": "amethyst_prism",
          "label": "Low cyan crystal tunnel",
          "hint": "Brighter turquoise glow beyond the amethyst vault",
          "x": 89,
          "y": 46
        }
      ],
      "accentColor": "#a855f7",
      "audio": {
        "preset": "water_echo",
        "cues": [
          "deep_geode_resonance",
          "purple_crystal_hum",
          "slow_water_drip"
        ]
      },
      "inspects": [
        {
          "label": "Fallen Crystal Cluster",
          "description": "A severed amethyst-and-gold crystal formation resting on wet basalt.",
          "x": 54,
          "y": 68,
          "soundCue": "crystal_chime"
        },
        {
          "label": "Geode Hollow Dome",
          "description": "Thousands of deep violet crystal points glittering in silent darkness.",
          "x": 46,
          "y": 32,
          "soundCue": "cave_hum"
        }
      ]
    },
    "crystal_lake": {
      "id": "crystal_lake",
      "clusterId": "crystal_cave",
      "shortName": "Crystal Lake",
      "name": "Subterranean Crystal Lake",
      "subtitle": "Crystal Cavern Depths",
      "description": "Mirror-still turquoise underground water cradling submerged glowing crystal spires. A narrow stone causeway curves toward a vaulted prismatic crystal archway.",
      "image": "assets/loc_crystal_lake.png",
      "mapPos": {
        "x": 225,
        "y": 75
      },
      "hotspots": [
        {
          "targetEdgeId": "quartz_lake",
          "label": "Back to Quartz Gallery",
          "hint": "Follow the damp limestone path back",
          "x": 50,
          "y": 50,
          "behindCamera": true
        },
        {
          "targetEdgeId": "lake_prism",
          "label": "Prismatic crystal archway",
          "hint": "Vaulted rainbow-lit arch at the end of the causeway",
          "x": 81,
          "y": 42
        }
      ],
      "accentColor": "#2dd4bf",
      "audio": {
        "preset": "water_echo",
        "cues": [
          "still_lake_lap",
          "cavern_stalactite_drip",
          "airy_crystal_shimmer"
        ]
      },
      "inspects": [
        {
          "label": "Submerged Crystal Spire",
          "description": "Jagged turquoise quartz rising like an island from the mirror-still lake.",
          "x": 31,
          "y": 48,
          "soundCue": "water_ripple"
        },
        {
          "label": "Stone Causeway",
          "description": "A narrow natural limestone path curving just above the glowing water.",
          "x": 55,
          "y": 84,
          "soundCue": "footstep_stone"
        }
      ]
    },
    "prism_hall": {
      "id": "prism_hall",
      "clusterId": "crystal_cave",
      "shortName": "Prism Hall",
      "name": "Prism Resonance Hall",
      "subtitle": "Crystal Cavern Depths",
      "description": "Giant faceted rose-and-clear quartz pillars refract soft beams of cyan, magenta, and gold across wet dark slate, flanked by a dark obsidian cleft and a violet passage.",
      "image": "assets/loc_prism_hall.png",
      "mapPos": {
        "x": 205,
        "y": 180
      },
      "hotspots": [
        {
          "targetEdgeId": "lake_prism",
          "label": "Back to Crystal Lake",
          "hint": "Return along the vaulted prismatic causeway",
          "x": 50,
          "y": 50,
          "behindCamera": true
        },
        {
          "targetEdgeId": "prism_sanctum",
          "label": "Dark obsidian cleft",
          "hint": "Tall shadow-filled opening descending into black rock",
          "x": 14,
          "y": 56
        },
        {
          "targetEdgeId": "amethyst_prism",
          "label": "Violet amethyst passage",
          "hint": "Deep purple geode glow tucked behind the crystal pillars",
          "x": 90,
          "y": 56
        }
      ],
      "accentColor": "#f472b6",
      "audio": {
        "preset": "water_echo",
        "cues": [
          "harmonic_prism_chord",
          "cathedral_cave_echo",
          "soft_water_drip"
        ]
      },
      "inspects": [
        {
          "label": "Refracting Rose Pillar",
          "description": "A colossal faceted quartz column splitting subterranean light into soft rainbows.",
          "x": 54,
          "y": 50,
          "soundCue": "prism_chime"
        },
        {
          "label": "Rainbow Slate Floor",
          "description": "Wet dark slate tiles painted with refracted bands of cyan and magenta.",
          "x": 76,
          "y": 84,
          "soundCue": "wet_slate"
        }
      ]
    },
    "obsidian_sanctum": {
      "id": "obsidian_sanctum",
      "clusterId": "crystal_cave",
      "shortName": "Sanctum",
      "name": "Sunken Geode Sanctum",
      "subtitle": "Crystal Cavern Depths",
      "description": "Glossy black volcanic obsidian walls studded with pale ice-blue celestite crystals surround a still circular mineral pool lit by a quiet overhead shaft.",
      "image": "assets/loc_obsidian_sanctum.png",
      "mapPos": {
        "x": 285,
        "y": 190
      },
      "hotspots": [
        {
          "targetEdgeId": "prism_sanctum",
          "label": "Ascend to Prism Hall",
          "hint": "Climb the dark stone steps back to the refracting pillars",
          "x": 50,
          "y": 50,
          "behindCamera": true
        }
      ],
      "accentColor": "#60a5fa",
      "audio": {
        "preset": "void_wind",
        "cues": [
          "deep_sanctum_silence",
          "celestite_harmonic",
          "single_water_drop"
        ]
      },
      "inspects": [
        {
          "label": "Sunken Mineral Basin",
          "description": "A circular pool of crystal-clear water framed by smooth black marble steps.",
          "x": 44,
          "y": 68,
          "soundCue": "water_drop"
        },
        {
          "label": "Celestite Altar Spire",
          "description": "Pale ice-blue crystals bathed in a quiet overhead shaft of subterranean light.",
          "x": 52,
          "y": 38,
          "soundCue": "crystal_chime"
        }
      ]
    },
    "decon_airlock": {
      "id": "decon_airlock",
      "clusterId": "chem_lab",
      "shortName": "Airlock",
      "name": "Decontamination Airlock",
      "subtitle": "Sublevel Chemical Lab",
      "description": "Sterile white tiles, overhead misting nozzles, and yellow-and-black hazard tape on damp epoxy. A steel-and-glass door on the left opens to reagent shelves while a stainless corridor on the right leads toward glowing fume hoods.",
      "image": "assets/loc_decon_airlock.png",
      "mapPos": {
        "x": 95,
        "y": 70
      },
      "hotspots": [
        {
          "targetEdgeId": "office_chemlab",
          "label": "Office airlock behind you",
          "hint": "Return to the 1990s corporate office hallway",
          "x": 50,
          "y": 50,
          "behindCamera": true
        },
        {
          "targetEdgeId": "airlock_reagent",
          "label": "Steel-and-glass reagent door",
          "hint": "Rows of amber reagent bottles visible through the door window",
          "x": 10,
          "y": 50
        },
        {
          "targetEdgeId": "airlock_synthesis",
          "label": "Biohazard fume-hood corridor",
          "hint": "Stainless passage leading toward glowing synthesis hoods",
          "x": 80,
          "y": 56
        }
      ],
      "accentColor": "#6ee7b7",
      "audio": {
        "preset": "fluorescent_hum",
        "cues": [
          "sterile_ventilation",
          "mist_nozzle_drip",
          "fluorescent_ballast"
        ]
      },
      "inspects": [
        {
          "label": "Emergency Eyewash Station",
          "description": "An orange-red chemical eyewash basin mounted beneath stainless overhead misting nozzles.",
          "x": 47,
          "y": 56,
          "soundCue": "valve_hiss"
        },
        {
          "label": "Damp Hazard Floor",
          "description": "Yellow-and-black safety tape framing puddles of condensation on gray epoxy.",
          "x": 44,
          "y": 86,
          "soundCue": "wet_step"
        }
      ]
    },
    "reagent_hall": {
      "id": "reagent_hall",
      "clusterId": "chem_lab",
      "shortName": "Reagents",
      "name": "Reagent Glassware Hall",
      "subtitle": "Sublevel Chemical Lab",
      "description": "Long black-resin laboratory benches lined with amber reagent bottles and pale-green glowing Erlenmeyer flasks under cool-white fluorescent tubes, ending at a frosted glass archive door.",
      "image": "assets/loc_reagent_hall.png",
      "mapPos": {
        "x": 65,
        "y": 180
      },
      "hotspots": [
        {
          "targetEdgeId": "airlock_reagent",
          "label": "Back to Decontamination Airlock",
          "hint": "Return through the steel-and-glass lab door",
          "x": 50,
          "y": 50,
          "behindCamera": true
        },
        {
          "targetEdgeId": "reagent_archive",
          "label": "Frosted glass archive door",
          "hint": "Cold cyan glow visible behind frosted laboratory glass",
          "x": 90,
          "y": 54
        }
      ],
      "accentColor": "#4ade80",
      "audio": {
        "preset": "fluorescent_hum",
        "cues": [
          "cool_tube_hum",
          "glassware_resonance",
          "vent_airflow"
        ]
      },
      "inspects": [
        {
          "label": "Luminous Titration Flasks",
          "description": "Borosilicate Erlenmeyer flasks filled with faintly glowing pale-green reagent.",
          "x": 44,
          "y": 74,
          "soundCue": "glass_clink"
        },
        {
          "label": "Amber Reagent Rack",
          "description": "Rows of sealed brown glass chemical bottles labeled in faded 1990s monospace.",
          "x": 22,
          "y": 26,
          "soundCue": "glass_rattle"
        }
      ]
    },
    "synthesis_lab": {
      "id": "synthesis_lab",
      "clusterId": "chem_lab",
      "shortName": "Synthesis",
      "name": "Fume-Hood Synthesis Lab",
      "subtitle": "Sublevel Chemical Lab",
      "description": "Illuminated glass-sash fume hoods glow with emerald and amber backlight over rotary evaporators and vacuum tubing, beside a frost-rimmed insulated freezer door.",
      "image": "assets/loc_synthesis_lab.png",
      "mapPos": {
        "x": 225,
        "y": 75
      },
      "hotspots": [
        {
          "targetEdgeId": "airlock_synthesis",
          "label": "Back to Decontamination Airlock",
          "hint": "Return down the stainless biohazard corridor",
          "x": 50,
          "y": 50,
          "behindCamera": true
        },
        {
          "targetEdgeId": "synthesis_archive",
          "label": "Insulated freezer door",
          "hint": "Heavy frost-rimmed steel door beside the gas cylinders",
          "x": 11,
          "y": 56
        },
        {
          "targetEdgeId": "synthesis_toxic",
          "label": "Waste chute door behind you",
          "hint": "A yellow hazard door behind you vents faint acid-green mist",
          "x": 50,
          "y": 50,
          "behindCamera": true
        }
      ],
      "accentColor": "#fbbf24",
      "audio": {
        "preset": "machinery_drone",
        "cues": [
          "fume_hood_blower",
          "vacuum_pump_hum",
          "glass_condenser_drip"
        ]
      },
      "inspects": [
        {
          "label": "Rotary Evaporator",
          "description": "Glass condenser coils and amber-lit vacuum tubing humming quietly inside the fume hood.",
          "x": 84,
          "y": 62,
          "soundCue": "pump_hum",
          "image": "assets/inspect_synthesis_lab_rotary_evaporator.png"
        },
        {
          "label": "Chained Gas Cylinders",
          "description": "Twin steel compressed-gas tanks standing beside the frost-rimmed freezer door.",
          "x": 24,
          "y": 66,
          "soundCue": "metal_ring",
          "image": "assets/inspect_synthesis_lab_gas_cylinders.png"
        }
      ]
    },
    "sample_archive": {
      "id": "sample_archive",
      "clusterId": "chem_lab",
      "shortName": "Archive",
      "name": "Cryogenic Sample Archive",
      "subtitle": "Sublevel Chemical Lab",
      "description": "Frost-dusted stainless steel racks holding neat rows of sealed glass specimen vials in pale cyan-green LED light, with cold mist drifting across the grated floor.",
      "image": "assets/loc_sample_archive.png",
      "mapPos": {
        "x": 205,
        "y": 185
      },
      "hotspots": [
        {
          "targetEdgeId": "synthesis_archive",
          "label": "Back to Synthesis Lab",
          "hint": "Step back out through the insulated freezer door",
          "x": 50,
          "y": 50,
          "behindCamera": true
        },
        {
          "targetEdgeId": "reagent_archive",
          "label": "Frosted glass lab door",
          "hint": "Return into the analytical reagent hall",
          "x": 27,
          "y": 52
        }
      ],
      "accentColor": "#67e8f9",
      "audio": {
        "preset": "void_wind",
        "cues": [
          "cryo_compressor_hum",
          "cold_mist_hiss",
          "metal_grate_creak"
        ]
      },
      "inspects": [
        {
          "label": "Cryogenic Vial Racks",
          "description": "Hundreds of sealed glass specimen vials resting on frost-dusted steel shelves.",
          "x": 80,
          "y": 56,
          "soundCue": "glass_clink"
        },
        {
          "label": "Grated Cold Floor",
          "description": "Sub-zero mist drifting across perforated metal floor tiles.",
          "x": 28,
          "y": 86,
          "soundCue": "cold_vent"
        }
      ]
    },
    "drum_yard": {
      "id": "drum_yard",
      "clusterId": "toxic_waste",
      "shortName": "Drum Yard",
      "name": "Contaminated Drum Yard",
      "subtitle": "Toxic Containment Sector",
      "description": "Cracked damp concrete stacked with leaking yellow-and-black 55-gallon chemical drums under sodium floodlights. A corroded steel catwalk on the left overlooks a glowing basin, while a hazard-striped doorway on the right leads to the pump room.",
      "image": "assets/loc_drum_yard.png",
      "mapPos": {
        "x": 95,
        "y": 70
      },
      "hotspots": [
        {
          "targetEdgeId": "synthesis_toxic",
          "label": "Lab chute behind you",
          "hint": "Return through the yellow hazard door to the Synthesis Lab",
          "x": 50,
          "y": 50,
          "behindCamera": true
        },
        {
          "targetEdgeId": "yard_basin",
          "label": "Corroded steel catwalk",
          "hint": "Elevated rusted walkway overlooking glowing green sludge",
          "x": 12,
          "y": 34
        },
        {
          "targetEdgeId": "yard_pump",
          "label": "Hazard-striped pump doorway",
          "hint": "Concrete opening revealing corroded pipes and valves",
          "x": 89,
          "y": 52
        }
      ],
      "accentColor": "#a3e635",
      "audio": {
        "preset": "machinery_drone",
        "cues": [
          "sodium_floodlight_buzz",
          "distant_pipe_drip",
          "hollow_concrete_echo"
        ]
      },
      "inspects": [
        {
          "label": "Leaking 55-Gallon Drums",
          "description": "Stacked yellow-and-black steel barrels weeping faintly luminous residue onto cracked concrete.",
          "x": 34,
          "y": 56,
          "soundCue": "metal_creak"
        },
        {
          "label": "Acid Runoff Puddle",
          "description": "Slick greenish-amber puddles reflecting the overhead sodium floodlights.",
          "x": 54,
          "y": 82,
          "soundCue": "sludge_drip"
        }
      ]
    },
    "sludge_basin": {
      "id": "sludge_basin",
      "clusterId": "toxic_waste",
      "shortName": "Sludge Basin",
      "name": "Flooded Acid-Sludge Basin",
      "subtitle": "Toxic Containment Sector",
      "description": "A vast concrete retention basin flooded with still, viscous lime-green chemical runoff and half-sunken rusted barrels. A narrow steel grating walkway leads toward a heavy corroded blast door.",
      "image": "assets/loc_sludge_basin.png",
      "mapPos": {
        "x": 65,
        "y": 180
      },
      "hotspots": [
        {
          "targetEdgeId": "yard_basin",
          "label": "Back to Drum Yard",
          "hint": "Follow the rusted catwalk back to the stacked drums",
          "x": 50,
          "y": 50,
          "behindCamera": true
        },
        {
          "targetEdgeId": "basin_bunker",
          "label": "Rusted blast door",
          "hint": "Heavy hazard-striped blast door at the end of the grating",
          "x": 90,
          "y": 54
        }
      ],
      "accentColor": "#84cc16",
      "audio": {
        "preset": "water_echo",
        "cues": [
          "viscous_sludge_lap",
          "overhead_pipe_drip",
          "cavernous_concrete_reverb"
        ]
      },
      "inspects": [
        {
          "label": "Submerged Chemical Drums",
          "description": "Half-sunken rusted barrels resting motionless in thick glowing lime-green sludge.",
          "x": 32,
          "y": 62,
          "soundCue": "sludge_bubble"
        },
        {
          "label": "Corroded Grating Walkway",
          "description": "Narrow rusted steel mesh suspended just above the toxic retention basin.",
          "x": 62,
          "y": 78,
          "soundCue": "metal_clank"
        }
      ]
    },
    "pump_station": {
      "id": "pump_station",
      "clusterId": "toxic_waste",
      "shortName": "Pump Station",
      "name": "Rusted Hazard Pumping Station",
      "subtitle": "Toxic Containment Sector",
      "description": "Tangled corroded industrial pipes, analog pressure gauges, red valve wheels, and a pulsing amber beacon above puddles of fluorescent green coolant, beside a low concrete tunnel.",
      "image": "assets/loc_pump_station.png",
      "mapPos": {
        "x": 225,
        "y": 75
      },
      "hotspots": [
        {
          "targetEdgeId": "yard_pump",
          "label": "Back to Drum Yard",
          "hint": "Step back out through the hazard-striped doorway",
          "x": 50,
          "y": 50,
          "behindCamera": true
        },
        {
          "targetEdgeId": "pump_bunker",
          "label": "Concrete containment tunnel",
          "hint": "Low concrete passage descending beside coolant puddles",
          "x": 19,
          "y": 58
        }
      ],
      "accentColor": "#f59e0b",
      "audio": {
        "preset": "machinery_drone",
        "cues": [
          "heavy_pump_throb",
          "steam_valve_hiss",
          "amber_beacon_hum"
        ]
      },
      "inspects": [
        {
          "label": "Analog Pressure Manifold",
          "description": "Corroded iron pipes, red valve wheels, and a blinking amber warning beacon.",
          "x": 60,
          "y": 44,
          "soundCue": "valve_hiss"
        },
        {
          "label": "Fluorescent Coolant Pool",
          "description": "Bright acid-green liquid pooling across wet diamond-plate steel flooring.",
          "x": 40,
          "y": 84,
          "soundCue": "sludge_drip"
        }
      ]
    },
    "containment_bunker": {
      "id": "containment_bunker",
      "clusterId": "toxic_waste",
      "shortName": "Bunker",
      "name": "Concrete Containment Bunker",
      "subtitle": "Toxic Containment Sector",
      "description": "Thick angled brutalist concrete walls enclosing sealed yellow-and-black lead-lined waste casks beneath a flickering pale-green fluorescent tube, beside an ajar rusted blast door.",
      "image": "assets/loc_containment_bunker.png",
      "mapPos": {
        "x": 205,
        "y": 185
      },
      "hotspots": [
        {
          "targetEdgeId": "pump_bunker",
          "label": "Back to Pump Station",
          "hint": "Walk back through the concrete service tunnel",
          "x": 50,
          "y": 50,
          "behindCamera": true
        },
        {
          "targetEdgeId": "basin_bunker",
          "label": "Heavy rusted blast door",
          "hint": "Ajar steel blast door glowing with green sludge light",
          "x": 18,
          "y": 56
        }
      ],
      "accentColor": "#bef264",
      "audio": {
        "preset": "fluorescent_hum",
        "cues": [
          "bunker_fluorescent_flicker",
          "faint_geiger_click",
          "thick_concrete_silence"
        ]
      },
      "inspects": [
        {
          "label": "Sealed Waste Casks",
          "description": "Yellow-and-black lead-lined containment canisters lined up along the angled concrete wall.",
          "x": 66,
          "y": 66,
          "soundCue": "geiger_tick"
        },
        {
          "label": "Flickering Fluorescent Tube",
          "description": "A lone pale-green tube casting harsh shadows across brutalist concrete.",
          "x": 54,
          "y": 22,
          "soundCue": "fluorescent_buzz"
        }
      ]
    },
    "parking_ramp_b5": {
      "id": "parking_ramp_b5",
      "clusterId": "parking_wing",
      "shortName": "Ramp B5",
      "name": "Spiral Concrete Ramp (B5)",
      "subtitle": "Deep Parking Levels",
      "description": "A sweeping curved concrete down-ramp marked with yellow-and-black chevron arrows and a convex traffic mirror. Damp tire tracks curve past a glowing amber glass vestibule marked B5.",
      "image": "assets/loc_parking_ramp_b5.png",
      "mapPos": {
        "x": 90,
        "y": 75
      },
      "hotspots": [
        {
          "targetEdgeId": "parking_b4_ramp",
          "label": "Up to Parking B4",
          "hint": "Climb the concrete spiral back to level B4",
          "x": 50,
          "y": 50,
          "behindCamera": true
        },
        {
          "targetEdgeId": "ramp_lobby",
          "label": "Amber glass lobby doors",
          "hint": "Warm-lit glass vestibule marked B5 beside the spiral",
          "x": 90,
          "y": 50
        }
      ],
      "accentColor": "#eab308",
      "audio": {
        "preset": "fluorescent_hum",
        "cues": [
          "spiral_ramp_echo",
          "fluorescent_tube_buzz",
          "distant_vent_hum"
        ]
      },
      "inspects": [
        {
          "label": "Convex Traffic Mirror",
          "description": "A dusty round mirror reflecting the empty concrete curve behind you.",
          "x": 36,
          "y": 38,
          "soundCue": "metal_creak"
        }
      ]
    },
    "parking_toll_lobby": {
      "id": "parking_toll_lobby",
      "clusterId": "parking_wing",
      "shortName": "Toll Lobby",
      "name": "24h Tollbooth & Lift Lobby",
      "subtitle": "Deep Parking Levels",
      "description": "An unoccupied glass-walled attendant booth with a glowing amber CRT monitor beside an out-of-order ticket kiosk and brushed steel elevator doors. On the left, a steep service ramp descends into darkness.",
      "image": "assets/loc_parking_toll_lobby.png",
      "mapPos": {
        "x": 225,
        "y": 85
      },
      "hotspots": [
        {
          "targetEdgeId": "ramp_lobby",
          "label": "Back to Spiral Ramp B5",
          "hint": "Step back out onto the curved B5 concrete ramp",
          "x": 50,
          "y": 50,
          "behindCamera": true
        },
        {
          "targetEdgeId": "lobby_b6",
          "label": "Steep B6 service ramp",
          "hint": "Damp concrete ramp descending into sub-basement darkness",
          "x": 16,
          "y": 52
        }
      ],
      "accentColor": "#f59e0b",
      "audio": {
        "preset": "crt_static",
        "cues": [
          "attendant_crt_hum",
          "elevator_shaft_draft",
          "amber_ballast"
        ]
      },
      "inspects": [
        {
          "label": "Attendant CRT Terminal",
          "description": "An amber monochrome monitor humming inside the empty glass tollbooth.",
          "x": 58,
          "y": 54,
          "soundCue": "crt_buzz"
        },
        {
          "label": "Out-of-Order Ticket Kiosk",
          "description": "A dark gray parking pay-station beside sealed steel elevator doors.",
          "x": 69,
          "y": 56,
          "soundCue": "button_click"
        }
      ]
    },
    "parking_b6": {
      "id": "parking_b6",
      "clusterId": "parking_wing",
      "shortName": "Level B6",
      "name": "Flooded Sub-Basement B6",
      "subtitle": "Deep Parking Levels",
      "description": "Mirror-still rainwater floods the forgotten B6 concrete deck beneath flickering fluorescent tubes. Along the right wall, orange cones, hazard tape, and a tripod floodlight cordon off a fractured concrete breach.",
      "image": "assets/loc_parking_b6.png",
      "mapPos": {
        "x": 160,
        "y": 185
      },
      "hotspots": [
        {
          "targetEdgeId": "lobby_b6",
          "label": "Up to Toll Lobby",
          "hint": "Climb the damp service ramp back to the B5 lobby",
          "x": 50,
          "y": 50,
          "behindCamera": true
        },
        {
          "targetEdgeId": "parking_crystal",
          "label": "Cordoned-off wall breach",
          "hint": "Hazard cones and floodlights mark a collapsed concrete wall",
          "x": 80,
          "y": 54
        }
      ],
      "accentColor": "#facc15",
      "audio": {
        "preset": "water_echo",
        "cues": [
          "flooded_concrete_drip",
          "tripod_floodlight_buzz",
          "cavern_draft_through_breach"
        ]
      },
      "inspects": [
        {
          "label": "Work Tripod Floodlight",
          "description": "A portable halogen work lamp illuminating the fractured concrete wall and puddles.",
          "x": 80,
          "y": 38,
          "soundCue": "halogen_hum"
        },
        {
          "label": "Flooded Concrete Mirror",
          "description": "Shallow stagnant rainwater reflecting the overhead fluorescent tubes and B6 pillars.",
          "x": 44,
          "y": 80,
          "soundCue": "water_drip"
        }
      ]
    }
  },
  "edges": {
    "corridor": {
      "id": "corridor",
      "shortName": "CORRIDOR",
      "name": "Service Corridor",
      "subtitle": "EDGE A // POOLROOMS ⇄ OFFICE",
      "description": "A narrow, damp concrete utility corridor between zones. Fluorescent tubes flicker above shallow puddles on the floor. Heavy gray steel fire doors with round porthole windows seal both ends.",
      "image": "assets/trans_corridor.png",
      "connects": [
        "poolrooms",
        "office"
      ],
      "hotspots": {
        "poolrooms": {
          "x": 31,
          "y": 52,
          "label": "Door to Poolrooms"
        },
        "office": {
          "x": 73,
          "y": 53,
          "label": "Door to Office"
        }
      }
    },
    "elevator": {
      "id": "elevator",
      "shortName": "ELEVATOR",
      "name": "Freight Elevator",
      "subtitle": "EDGE B // OFFICE ⇄ MALL",
      "description": "A double-ended brushed stainless steel freight elevator. A brass control panel with glowing amber buttons divides two worlds: ajar doors on the left reveal yellow Office drywall, while the right opens onto marble floors and pastel Mall neon.",
      "image": "assets/trans_elevator.png",
      "connects": [
        "office",
        "mall"
      ],
      "hotspots": {
        "office": {
          "x": 18,
          "y": 44,
          "label": "Exit to Office"
        },
        "mall": {
          "x": 74,
          "y": 55,
          "label": "Exit to Mall"
        }
      }
    },
    "stairwell": {
      "id": "stairwell",
      "shortName": "STAIRS",
      "name": "Concrete Stairwell",
      "subtitle": "EDGE C // MALL ⇄ POOLROOMS",
      "description": "A split-level brutalist concrete stairwell with no clear beginning or end. On the left, stairs ascend toward a glass doorway glowing with pastel Mall light; on the right, steps descend into white tiles bathed in cool turquoise Poolroom glow.",
      "image": "assets/trans_stairwell.png",
      "connects": [
        "mall",
        "poolrooms"
      ],
      "hotspots": {
        "mall": {
          "x": 37,
          "y": 40,
          "label": "Up to Mall"
        },
        "poolrooms": {
          "x": 68,
          "y": 72,
          "label": "Down to Poolrooms"
        }
      }
    },
    "vestibule": {
      "id": "vestibule",
      "shortName": "ANNEX",
      "name": "Mezzanine Annex Vestibule",
      "subtitle": "EDGE D // OFFICE ⇄ HOTEL",
      "description": "A quiet partition room where two decades meet. A plain gray corporate door under fluorescent acoustic tiles faces ornate dark-walnut double doors glowing warmly through textured glass.",
      "image": "assets/trans_vestibule.png",
      "connects": [
        "office",
        "hotel"
      ],
      "hotspots": {
        "office": {
          "x": 24,
          "y": 54,
          "label": "Door to Office"
        },
        "hotel": {
          "x": 69,
          "y": 52,
          "label": "Double doors to Hotel"
        }
      }
    },
    "escalator": {
      "id": "escalator",
      "shortName": "ESCALATOR",
      "name": "Stopped Transit Escalator",
      "subtitle": "EDGE E // MALL ⇄ SUBWAY",
      "description": "An intermediate landing deep inside a sage-green tiled escalator shaft. Frozen metal steps climb left toward pastel-lit mall glass and plunge right toward an empty subway platform.",
      "image": "assets/trans_escalator.png",
      "connects": [
        "mall",
        "subway"
      ],
      "hotspots": {
        "mall": {
          "x": 35,
          "y": 35,
          "label": "Up to Mall"
        },
        "subway": {
          "x": 56,
          "y": 78,
          "label": "Down to Subway"
        }
      }
    },
    "tunnel": {
      "id": "tunnel",
      "shortName": "TUNNEL",
      "name": "Tiled Utility Tunnel",
      "subtitle": "EDGE F // POOLROOMS ⇄ PARKING B4",
      "description": "A damp subterranean threshold where glossy white natatorium tile gives way to raw cast concrete. Through the left arch shimmers still turquoise pool water; ahead looms concrete pillar B4.",
      "image": "assets/trans_tunnel.png",
      "connects": [
        "poolrooms",
        "parking"
      ],
      "hotspots": {
        "poolrooms": {
          "x": 20,
          "y": 55,
          "label": "Archway to Poolrooms"
        },
        "parking": {
          "x": 72,
          "y": 50,
          "label": "Archway to Parking B4"
        }
      }
    },
    "underpass": {
      "id": "underpass",
      "shortName": "METRO",
      "name": "Tiled Metro Concourse",
      "subtitle": "EDGE G // HOTEL ⇄ SUBWAY",
      "description": "Vintage amber sconces warm a cream-and-green tiled pedestrian concourse. Tiled steps rise left to brass METRO doors opening into the 1970s hotel, while a vaulted tunnel curves right toward the platform.",
      "image": "assets/trans_underpass.png",
      "connects": [
        "hotel",
        "subway"
      ],
      "hotspots": {
        "hotel": {
          "x": 26,
          "y": 46,
          "label": "Up to 1970s Hotel"
        },
        "subway": {
          "x": 83,
          "y": 54,
          "label": "Tunnel to Subway"
        }
      }
    },
    "ramp": {
      "id": "ramp",
      "shortName": "PASSAGE",
      "name": "Concrete Transfer Passage",
      "subtitle": "EDGE H // SUBWAY ⇄ PARKING B4",
      "description": "A stark brutalist concrete corridor sloping between underground levels. Brushed steel doors marked with a glowing blue P lead back to the tracks, opposite heavy fire doors framed in yellow-black hazard stripes.",
      "image": "assets/trans_ramp.png",
      "connects": [
        "subway",
        "parking"
      ],
      "hotspots": {
        "subway": {
          "x": 21,
          "y": 55,
          "label": "Doors to Subway (P)"
        },
        "parking": {
          "x": 80,
          "y": 45,
          "label": "Hazard doors to Parking B4"
        }
      }
    },
    "greenhouse_door": {
      "id": "greenhouse_door",
      "shortName": "THRESHOLD",
      "name": "Conservatory Vestibule",
      "subtitle": "EDGE I // HOTEL ⇄ CONSERVATORY",
      "description": "Walnut wainscoting meets wet pale celadon tile in a quiet airlock between two eras. An amber sconce warms the open hotel doorway opposite fogged verdigris-copper conservatory doors.",
      "image": "assets/trans_greenhouse_door.png",
      "connects": [
        "hotel",
        "conservatory"
      ],
      "hotspots": {
        "hotel": {
          "x": 28.55,
          "y": 47.2,
          "label": "Door to 1970s Hotel"
        },
        "conservatory": {
          "x": 67.2,
          "y": 50,
          "label": "Doors to Conservatory"
        }
      }
    },
    "glassway": {
      "id": "glassway",
      "shortName": "GLASSWAY",
      "name": "Glazed Breezeway",
      "subtitle": "EDGE J // CONSERVATORY ⇄ AQUEDUCT",
      "description": "A humid condensation-beaded corridor of oxidized copper mullions and cast concrete. Ferns spill from the glasshouse side as the tiled floor slopes into a misty aqueduct channel.",
      "image": "assets/trans_glassway.png",
      "connects": [
        "conservatory",
        "aqueduct"
      ],
      "hotspots": {
        "conservatory": {
          "x": 23.9,
          "y": 49.65,
          "label": "Arch to Conservatory"
        },
        "aqueduct": {
          "x": 80,
          "y": 53,
          "label": "Gallery to Aqueduct"
        }
      }
    },
    "catwalk": {
      "id": "catwalk",
      "shortName": "CATWALK",
      "name": "Verdigris Copper Catwalk",
      "subtitle": "EDGE K // AQUEDUCT ⇄ OBSERVATORY",
      "description": "An elevated grated copper walkway suspended above still celadon cistern water, climbing from the concrete aqueduct vault toward the frosted-glass dome of the observatory.",
      "image": "assets/trans_catwalk.png",
      "connects": [
        "aqueduct",
        "observatory"
      ],
      "hotspots": {
        "aqueduct": {
          "x": 29.5,
          "y": 54.5,
          "label": "Arch to Aqueduct"
        },
        "observatory": {
          "x": 79,
          "y": 59.45,
          "label": "Steps to Observatory"
        }
      }
    },
    "drainage": {
      "id": "drainage",
      "shortName": "DRAINAGE",
      "name": "Subterranean Drainage Gallery",
      "subtitle": "EDGE L // AQUEDUCT ⇄ SLUICE CHAMBER",
      "description": "Oxidized copper pipes hug damp cast-concrete walls above shallow celadon water. A vaulted aqueduct tunnel recedes into mist opposite a heavy verdigris-framed sluice opening.",
      "image": "assets/trans_drainage.png",
      "connects": [
        "aqueduct",
        "sluice_hall"
      ],
      "hotspots": {
        "aqueduct": {
          "x": 17.5,
          "y": 48,
          "label": "Tunnel to Aqueduct"
        },
        "sluice_hall": {
          "x": 73,
          "y": 48,
          "label": "Passage to Sluice Chamber"
        }
      }
    },
    "overgrown_arch": {
      "id": "overgrown_arch",
      "shortName": "OVERGROWN",
      "name": "Fern-Draped Observatory Arch",
      "subtitle": "EDGE M // SLUICE CHAMBER ⇄ OBSERVATORY",
      "description": "Wet celadon tiles bridge a misty concrete sluice doorway and a fern-framed brutalist archway opening directly beneath the frosted-glass dome of the observatory rotunda.",
      "image": "assets/trans_overgrown_arch.png",
      "connects": [
        "sluice_hall",
        "observatory"
      ],
      "hotspots": {
        "sluice_hall": {
          "x": 21.15,
          "y": 48.5,
          "label": "Doorway to Sluice Chamber"
        },
        "observatory": {
          "x": 71,
          "y": 46,
          "label": "Arch to Observatory Dome"
        }
      }
    },
    "cable_duct": {
      "id": "cable_duct",
      "shortName": "DUCT",
      "name": "Underground Cable Duct",
      "subtitle": "EDGE N // PARKING B4 ⇄ SERVER VAULT",
      "description": "Thick bundles of power cables run overhead in steel trays above damp concrete. Yellow hazard striping marks the ramp back to Parking B4 opposite a heavy steel vault door glowing with cool cyan server LEDs.",
      "image": "assets/trans_cable_duct.png",
      "connects": [
        "parking",
        "server_vault"
      ],
      "hotspots": {
        "parking": {
          "x": 31,
          "y": 52,
          "label": "Ramp to Parking B4"
        },
        "server_vault": {
          "x": 73,
          "y": 52,
          "label": "Vault door to Servers"
        }
      }
    },
    "neon_airlock": {
      "id": "neon_airlock",
      "shortName": "AIRLOCK",
      "name": "Decontamination Airlock",
      "subtitle": "EDGE O // SERVER VAULT ⇄ NEON ALLEY",
      "description": "Brushed steel walls and condensation-beaded glass divide two worlds: dark blue server racks behind the left vault door, and wet black asphalt reflecting magenta neon in the alley beyond.",
      "image": "assets/trans_neon_airlock.png",
      "connects": [
        "server_vault",
        "neon_alley"
      ],
      "hotspots": {
        "server_vault": {
          "x": 29,
          "y": 53,
          "label": "Door to Server Vault"
        },
        "neon_alley": {
          "x": 65,
          "y": 53,
          "label": "Exit to Neon Alley"
        }
      }
    },
    "clinic_corridor": {
      "id": "clinic_corridor",
      "shortName": "CORRIDOR",
      "name": "Security Corridor",
      "subtitle": "EDGE P // SERVER VAULT ⇄ CYBER-CLINIC",
      "description": "Matte-slate composite panels and electric-blue floor strip lighting link a heavy steel data-vault bulkhead on the left with a bright white-and-teal clinic doorway on the right.",
      "image": "assets/trans_clinic_corridor.png",
      "connects": [
        "server_vault",
        "cyber_clinic"
      ],
      "hotspots": {
        "server_vault": {
          "x": 31,
          "y": 52,
          "label": "Bulkhead to Server Vault"
        },
        "cyber_clinic": {
          "x": 73,
          "y": 55,
          "label": "Door to Cyber-Clinic"
        }
      }
    },
    "clinic_vestibule": {
      "id": "clinic_vestibule",
      "shortName": "VESTIBULE",
      "name": "Clinic Glass Vestibule",
      "subtitle": "EDGE Q // NEON ALLEY ⇄ CYBER-CLINIC",
      "description": "Wet terrazzo tiles reflect a teal overhead fluorescent tube between rain-streaked glass double doors opening onto the neon alley and a sterile clinic bay doorway.",
      "image": "assets/trans_clinic_vestibule.png",
      "connects": [
        "neon_alley",
        "cyber_clinic"
      ],
      "hotspots": {
        "neon_alley": {
          "x": 35,
          "y": 52,
          "label": "Glass doors to Alley"
        },
        "cyber_clinic": {
          "x": 66,
          "y": 52,
          "label": "Bay to Cyber-Clinic"
        }
      }
    },
    "track_tunnel": {
      "id": "track_tunnel",
      "shortName": "TUNNEL",
      "name": "Subway Track Tunnel",
      "subtitle": "EDGE R // CYBER-CLINIC ⇄ SUBWAY",
      "description": "Ribbed concrete walls and dim fluorescent tubes follow a narrow steel rail track from a teal-lit clinic stairwell door toward a dark arched subway tunnel with a yellow tactile edge.",
      "image": "assets/trans_track_tunnel.png",
      "connects": [
        "cyber_clinic",
        "subway"
      ],
      "hotspots": {
        "cyber_clinic": {
          "x": 33,
          "y": 51,
          "label": "Stairwell to Clinic"
        },
        "subway": {
          "x": 72,
          "y": 51,
          "label": "Tunnel to Subway"
        }
      }
    },
    "steam_conduit": {
      "id": "steam_conduit",
      "shortName": "CONDUIT",
      "name": "Steam Conduit Passage",
      "subtitle": "EDGE S // NEON ALLEY ⇄ REACTOR CORE",
      "description": "Thick bundled power cables and hissing steam pipes line concrete and rusted steel walls above wet metal grating, linking the rain-slicked neon alley to a heavy turbine bulkhead.",
      "image": "assets/trans_steam_conduit.png",
      "connects": [
        "neon_alley",
        "reactor_core"
      ],
      "hotspots": {
        "neon_alley": {
          "x": 26,
          "y": 53,
          "label": "Alley arch to Sector 9"
        },
        "reactor_core": {
          "x": 73,
          "y": 52,
          "label": "Turbine bulkhead"
        }
      }
    },
    "blast_gantry": {
      "id": "blast_gantry",
      "shortName": "GANTRY",
      "name": "Armored Blast Gantry",
      "subtitle": "EDGE T // REACTOR CORE ⇄ CABLE FOUNDRY",
      "description": "An elevated steel catwalk flanked by massive hydraulic conduits, pulsing cyan coolant pipes, and hanging cable bundles bridges the steamy reactor bay and the cavernous cable foundry.",
      "image": "assets/trans_blast_gantry.png",
      "connects": [
        "reactor_core",
        "cable_foundry"
      ],
      "hotspots": {
        "reactor_core": {
          "x": 20,
          "y": 63,
          "label": "Bay door to Reactor"
        },
        "cable_foundry": {
          "x": 71,
          "y": 56,
          "label": "Gantry to Cable Foundry"
        }
      }
    },
    "hatch_shaft": {
      "id": "hatch_shaft",
      "shortName": "AIRLOCK",
      "name": "Mainframe Umbilical Airlock",
      "subtitle": "EDGE U // CABLE FOUNDRY ⇄ NETRUNNER SANCTUM",
      "description": "Wall-mounted server blades, coiled fiber-optic umbilical cables, and neon strip lights crowd a tight pressurized airlock between the foundry hatch and the glowing CRT sanctum.",
      "image": "assets/trans_hatch_shaft.png",
      "connects": [
        "cable_foundry",
        "netrunner_den"
      ],
      "hotspots": {
        "cable_foundry": {
          "x": 24,
          "y": 52,
          "label": "Hatch to Cable Foundry"
        },
        "netrunner_den": {
          "x": 69,
          "y": 53,
          "label": "Door to Netrunner Sanctum"
        }
      }
    },
    "hotel_y2k": {
      "id": "hotel_y2k",
      "shortName": "Door 2004",
      "name": "Hotel-to-Y2K Threshold",
      "subtitle": "Transitional Vestibule",
      "description": "Faded 1970s amber hotel carpet meets a glowing hot-pink doorway draped in shimmering beaded curtains and fairy lights.",
      "image": "assets/trans_hotel_y2k.png",
      "connects": [
        "hotel",
        "y2k_bedroom"
      ],
      "hotspots": {
        "hotel": {
          "x": 24,
          "y": 54,
          "label": "Back to Hotel Corridor"
        },
        "y2k_bedroom": {
          "x": 64.5,
          "y": 52,
          "label": "Enter Y2K Bedroom"
        }
      }
    },
    "y2k_closet_link": {
      "id": "y2k_closet_link",
      "shortName": "Closet Arch",
      "name": "Beaded Closet Passage",
      "subtitle": "Transitional Alcove",
      "description": "Parted pink-and-black beaded curtains separate the fairy-lit bedroom from the hot-pink shag carpet of the vanity closet.",
      "image": "assets/trans_y2k_closet.png",
      "connects": [
        "y2k_bedroom",
        "y2k_closet"
      ],
      "hotspots": {
        "y2k_bedroom": {
          "x": 24.5,
          "y": 52,
          "label": "Back to Y2K Bedroom"
        },
        "y2k_closet": {
          "x": 68.5,
          "y": 50,
          "label": "Enter Vanity Closet"
        }
      }
    },
    "mirror_crossing": {
      "id": "mirror_crossing",
      "shortName": "The Mirror",
      "name": "Looking-Glass Crossing",
      "subtitle": "Liminal Mirror Threshold",
      "description": "Inside the ornate silver frame, warm pink bedroom light ripples like liquid mercury into cold dark-violet glass and reversed black lace shadows.",
      "image": "assets/trans_mirror_crossing.png",
      "connects": [
        "y2k_bedroom",
        "mirror_threshold"
      ],
      "hotspots": {
        "y2k_bedroom": {
          "x": 28,
          "y": 44,
          "label": "Return to Pink Bedroom"
        },
        "mirror_threshold": {
          "x": 71,
          "y": 46,
          "label": "Cross into Dark Side"
        }
      }
    },
    "mirror_lounge": {
      "id": "mirror_lounge",
      "shortName": "Shadow Hall",
      "name": "Cracked Glass Passage",
      "subtitle": "Other-Side Corridor",
      "description": "A cracked silvered-glass archway opens onto red-and-black checkerboard linoleum and peeling monochrome flyers.",
      "image": "assets/trans_mirror_lounge.png",
      "connects": [
        "mirror_threshold",
        "dark_emo_lounge"
      ],
      "hotspots": {
        "mirror_threshold": {
          "x": 21,
          "y": 50,
          "label": "Back to Mirror Gallery"
        },
        "dark_emo_lounge": {
          "x": 73,
          "y": 52,
          "label": "Enter Shadow Lounge"
        }
      }
    },
    "mirror_boudoir": {
      "id": "mirror_boudoir",
      "shortName": "Obsidian Hall",
      "name": "Obsidian Mirror Corridor",
      "subtitle": "Other-Side Corridor",
      "description": "Low violet mist drifts across dark floorboards between shattered mirror panels toward the silhouette of a four-poster bed.",
      "image": "assets/trans_mirror_boudoir.png",
      "connects": [
        "mirror_threshold",
        "void_boudoir"
      ],
      "hotspots": {
        "mirror_threshold": {
          "x": 49.5,
          "y": 48,
          "label": "Back to Mirror Gallery"
        },
        "void_boudoir": {
          "x": 76.5,
          "y": 52,
          "label": "Enter Dark Bedroom"
        }
      }
    },
    "lounge_boudoir": {
      "id": "lounge_boudoir",
      "shortName": "Velvet Arch",
      "name": "Curtained Basement Passage",
      "subtitle": "Other-Side Corridor",
      "description": "Heavy black velvet curtains part between the static-lit basement lounge and the cold violet moonlight of the inverted bedroom.",
      "image": "assets/trans_lounge_boudoir.png",
      "connects": [
        "dark_emo_lounge",
        "void_boudoir"
      ],
      "hotspots": {
        "dark_emo_lounge": {
          "x": 20,
          "y": 50,
          "label": "Back to Shadow Lounge"
        },
        "void_boudoir": {
          "x": 66.5,
          "y": 52,
          "label": "Enter Dark Bedroom"
        }
      }
    },
    "mall_weirdcore": {
      "id": "mall_weirdcore",
      "shortName": "Sky Door",
      "name": "Mall-to-Meadow Threshold",
      "subtitle": "Inter-Cluster Gateway",
      "description": "A cool fluorescent mall corridor ends at an open white doorframe spilling warm sunlight and fresh grass onto the tiles.",
      "image": "assets/trans_mall_weirdcore.png",
      "connects": [
        "mall",
        "dream_meadow"
      ],
      "hotspots": {
        "mall": {
          "x": 17,
          "y": 48,
          "label": "Back to Abandoned Mall"
        },
        "dream_meadow": {
          "x": 74,
          "y": 50,
          "label": "Step into Sky Meadow"
        }
      }
    },
    "meadow_hall": {
      "id": "meadow_hall",
      "shortName": "White Door",
      "name": "Meadow-to-Hall Doorframe",
      "subtitle": "Weirdcore Passage",
      "description": "Through a freestanding white doorframe, green dreamcore grass gives way abruptly to endless black-and-white checkered tiles.",
      "image": "assets/trans_meadow_hall.png",
      "connects": [
        "dream_meadow",
        "weird_checkered_hall"
      ],
      "hotspots": {
        "dream_meadow": {
          "x": 26,
          "y": 50,
          "label": "Back to Sky Meadow"
        },
        "weird_checkered_hall": {
          "x": 77,
          "y": 52,
          "label": "Enter Checkered Hall"
        }
      }
    },
    "meadow_atrium": {
      "id": "meadow_atrium",
      "shortName": "Stone Arch",
      "name": "Checkered Hill Archway",
      "subtitle": "Weirdcore Passage",
      "description": "A stone checkered arch crowns the grassy hill, opening onto pale-yellow tiled colonnades and stacked CRT watchers.",
      "image": "assets/trans_meadow_atrium.png",
      "connects": [
        "dream_meadow",
        "eye_atrium"
      ],
      "hotspots": {
        "dream_meadow": {
          "x": 19,
          "y": 52,
          "label": "Back to Sky Meadow"
        },
        "eye_atrium": {
          "x": 76,
          "y": 54,
          "label": "Enter Watcher Atrium"
        }
      }
    },
    "hall_void": {
      "id": "hall_void",
      "shortName": "Yellow Arch",
      "name": "Pastel Staircase Threshold",
      "subtitle": "Weirdcore Passage",
      "description": "A yellow-trimmed doorway bridges the pastel-pink checkered corridor and concrete stairs ascending into lavender mist.",
      "image": "assets/trans_hall_void.png",
      "connects": [
        "weird_checkered_hall",
        "liminal_stair_void"
      ],
      "hotspots": {
        "weird_checkered_hall": {
          "x": 18,
          "y": 52,
          "label": "Back to Checkered Hall"
        },
        "liminal_stair_void": {
          "x": 71,
          "y": 50,
          "label": "Enter Staircase Void"
        }
      }
    },
    "atrium_void": {
      "id": "atrium_void",
      "shortName": "Violet Door",
      "name": "Floating Pool Threshold",
      "subtitle": "Weirdcore Passage",
      "description": "Pale-yellow tiled arches over mirror-still water meet a dark-violet doorway opening onto impossible pastel stairs.",
      "image": "assets/trans_atrium_void.png",
      "connects": [
        "eye_atrium",
        "liminal_stair_void"
      ],
      "hotspots": {
        "eye_atrium": {
          "x": 16,
          "y": 50,
          "label": "Back to Watcher Atrium"
        },
        "liminal_stair_void": {
          "x": 71.5,
          "y": 52,
          "label": "Enter Staircase Void"
        }
      }
    },
    "subway_doomer": {
      "id": "subway_doomer",
      "shortName": "Underpass",
      "name": "Subway-to-Podyezd Stairs",
      "subtitle": "Inter-Cluster Gateway",
      "description": "Cool fluorescent tiles of the abandoned subway platform give way to worn concrete steps ascending behind a heavy steel door into a peeling green stairwell.",
      "image": "assets/trans_subway_doomer.png",
      "connects": [
        "subway",
        "khrushchyovka_podyezd"
      ],
      "hotspots": {
        "subway": {
          "x": 14,
          "y": 52,
          "label": "Back to Subway Platform"
        },
        "khrushchyovka_podyezd": {
          "x": 61.5,
          "y": 52,
          "label": "Up to Podyezd"
        }
      }
    },
    "podyezd_courtyard": {
      "id": "podyezd_courtyard",
      "shortName": "Steel Door",
      "name": "Podyezd-to-Courtyard Threshold",
      "subtitle": "Winter Night Passage",
      "description": "A propped-open steel entryway bridges the warm amber-lit stairwell and the freezing orange glow of a snowy panelki courtyard.",
      "image": "assets/trans_podyezd_courtyard.png",
      "connects": [
        "khrushchyovka_podyezd",
        "panelki_courtyard"
      ],
      "hotspots": {
        "khrushchyovka_podyezd": {
          "x": 16,
          "y": 58,
          "label": "Back to Podyezd"
        },
        "panelki_courtyard": {
          "x": 64.5,
          "y": 52,
          "label": "Out to Snowy Courtyard"
        }
      }
    },
    "podyezd_kitchen": {
      "id": "podyezd_kitchen",
      "shortName": "Apt. Door",
      "name": "Apartment Entryway",
      "subtitle": "Interior Passage",
      "description": "Through a dark padded door, a narrow floral-wallpapered hallway leads from the concrete landing into a quiet tungsten-lit kitchen.",
      "image": "assets/trans_podyezd_kitchen.png",
      "connects": [
        "khrushchyovka_podyezd",
        "doomer_kitchen"
      ],
      "hotspots": {
        "khrushchyovka_podyezd": {
          "x": 18,
          "y": 54,
          "label": "Back to Podyezd"
        },
        "doomer_kitchen": {
          "x": 77.5,
          "y": 54,
          "label": "Enter Soviet Kitchen"
        }
      }
    },
    "courtyard_tram": {
      "id": "courtyard_tram",
      "shortName": "Snow Arch",
      "name": "Concrete Street Archway",
      "subtitle": "Winter Night Passage",
      "description": "A snow-dusted concrete archway tunnel connects the enclosed panelki courtyard to empty tram tracks and a rusted winter shelter.",
      "image": "assets/trans_courtyard_tram.png",
      "connects": [
        "panelki_courtyard",
        "night_tram_stop"
      ],
      "hotspots": {
        "panelki_courtyard": {
          "x": 15,
          "y": 62,
          "label": "Back to Courtyard"
        },
        "night_tram_stop": {
          "x": 68,
          "y": 58,
          "label": "Out to Tram Stop"
        }
      }
    },
    "parking_crystal": {
      "id": "parking_crystal",
      "shortName": "Rock Breach",
      "name": "B6-to-Cavern Breach",
      "subtitle": "Inter-Cluster Gateway",
      "description": "A cordoned-off concrete wall on flooded level B6 breaks open into a dark cavern lined with glowing pale-cyan quartz spires.",
      "image": "assets/trans_parking_crystal.png",
      "connects": [
        "parking_b6",
        "quartz_gallery"
      ],
      "hotspots": {
        "parking_b6": {
          "x": 18,
          "y": 52,
          "label": "Back to Level B6"
        },
        "quartz_gallery": {
          "x": 73,
          "y": 56,
          "label": "Enter Quartz Gallery"
        }
      },
      "accentColor": "#67e8f9",
      "audio": {
        "preset": "fluorescent_hum",
        "cues": [
          "parking_fluorescent_buzz",
          "cavern_breeze"
        ]
      }
    },
    "quartz_amethyst": {
      "id": "quartz_amethyst",
      "shortName": "Violet Cleft",
      "name": "Amethyst Fissure Passage",
      "subtitle": "Crystal Cavern Passage",
      "description": "A narrow stone path winds between pale-cyan quartz spires and a wall of glowing deep-violet amethyst crystals.",
      "image": "assets/trans_quartz_amethyst.png",
      "connects": [
        "quartz_gallery",
        "amethyst_grotto"
      ],
      "hotspots": {
        "quartz_gallery": {
          "x": 38,
          "y": 62,
          "label": "Back to Quartz Gallery"
        },
        "amethyst_grotto": {
          "x": 78,
          "y": 54,
          "label": "Enter Amethyst Geode"
        }
      },
      "accentColor": "#c084fc",
      "audio": {
        "preset": "water_echo",
        "cues": [
          "narrow_fissure_drip",
          "crystal_hum"
        ]
      }
    },
    "quartz_lake": {
      "id": "quartz_lake",
      "shortName": "Lake Arch",
      "name": "Crystalline Lake Archway",
      "subtitle": "Crystal Cavern Passage",
      "description": "Translucent quartz columns frame a damp stone footpath descending to the edge of a luminous turquoise underground lake.",
      "image": "assets/trans_quartz_lake.png",
      "connects": [
        "quartz_gallery",
        "crystal_lake"
      ],
      "hotspots": {
        "quartz_gallery": {
          "x": 34,
          "y": 64,
          "label": "Back to Quartz Gallery"
        },
        "crystal_lake": {
          "x": 78,
          "y": 58,
          "label": "Out to Crystal Lake"
        }
      },
      "accentColor": "#22d3ee",
      "audio": {
        "preset": "water_echo",
        "cues": [
          "shoreline_lap",
          "cave_echo"
        ]
      }
    },
    "amethyst_prism": {
      "id": "amethyst_prism",
      "shortName": "Cyan Tunnel",
      "name": "Amethyst-to-Prism Tunnel",
      "subtitle": "Crystal Cavern Passage",
      "description": "Deep purple geode walls transition seamlessly into luminous cyan and golden refracting crystal pillars.",
      "image": "assets/trans_amethyst_prism.png",
      "connects": [
        "amethyst_grotto",
        "prism_hall"
      ],
      "hotspots": {
        "amethyst_grotto": {
          "x": 24,
          "y": 52,
          "label": "Back to Amethyst Geode"
        },
        "prism_hall": {
          "x": 62,
          "y": 64,
          "label": "Enter Prism Hall"
        }
      },
      "accentColor": "#a78bfa",
      "audio": {
        "preset": "water_echo",
        "cues": [
          "amethyst_echo",
          "harmonic_shimmer"
        ]
      }
    },
    "lake_prism": {
      "id": "lake_prism",
      "shortName": "Prism Vault",
      "name": "Vaulted Prism Causeway",
      "subtitle": "Crystal Cavern Passage",
      "description": "Turquoise cave water laps beside a stone causeway leading into a vaulted colonnade of refracting rose-quartz pillars.",
      "image": "assets/trans_lake_prism.png",
      "connects": [
        "crystal_lake",
        "prism_hall"
      ],
      "hotspots": {
        "crystal_lake": {
          "x": 28,
          "y": 62,
          "label": "Back to Crystal Lake"
        },
        "prism_hall": {
          "x": 63,
          "y": 50,
          "label": "Enter Prism Hall"
        }
      },
      "accentColor": "#67e8f9",
      "audio": {
        "preset": "water_echo",
        "cues": [
          "causeway_water_lap",
          "prism_resonance"
        ]
      }
    },
    "prism_sanctum": {
      "id": "prism_sanctum",
      "shortName": "Obsidian Cleft",
      "name": "Descending Obsidian Steps",
      "subtitle": "Crystal Cavern Passage",
      "description": "Rainbow-refracting quartz pillars give way to dark stone steps descending between glossy obsidian walls and pale ice-blue crystals.",
      "image": "assets/trans_prism_sanctum.png",
      "connects": [
        "prism_hall",
        "obsidian_sanctum"
      ],
      "hotspots": {
        "prism_hall": {
          "x": 22,
          "y": 52,
          "label": "Up to Prism Hall"
        },
        "obsidian_sanctum": {
          "x": 60,
          "y": 68,
          "label": "Descend to Sanctum"
        }
      },
      "accentColor": "#818cf8",
      "audio": {
        "preset": "void_wind",
        "cues": [
          "obsidian_steps_echo",
          "subterranean_draft"
        ]
      }
    },
    "office_chemlab": {
      "id": "office_chemlab",
      "shortName": "Lab Airlock",
      "name": "Office-to-Lab Airlock",
      "subtitle": "Inter-Cluster Gateway",
      "description": "Carpeted 1990s office drywall ends abruptly at a heavy steel airlock door with hazard stripes opening onto sterile mint-green tiles.",
      "image": "assets/trans_office_chemlab.png",
      "connects": [
        "office",
        "decon_airlock"
      ],
      "hotspots": {
        "office": {
          "x": 16,
          "y": 44,
          "label": "Back to Night Office"
        },
        "decon_airlock": {
          "x": 62,
          "y": 52,
          "label": "Enter Decontamination Airlock"
        }
      },
      "accentColor": "#6ee7b7",
      "audio": {
        "preset": "fluorescent_hum",
        "cues": [
          "office_ballast",
          "airlock_seal_hiss"
        ]
      }
    },
    "airlock_reagent": {
      "id": "airlock_reagent",
      "shortName": "Reagent Door",
      "name": "Decontamination-to-Reagent Door",
      "subtitle": "Chemical Lab Passage",
      "description": "Overhead misting nozzles line the damp epoxy passage through a steel-and-glass door into rows of amber chemical bottles.",
      "image": "assets/trans_airlock_reagent.png",
      "connects": [
        "decon_airlock",
        "reagent_hall"
      ],
      "hotspots": {
        "decon_airlock": {
          "x": 26,
          "y": 52,
          "label": "Back to Airlock"
        },
        "reagent_hall": {
          "x": 84,
          "y": 54,
          "label": "Enter Reagent Hall"
        }
      },
      "accentColor": "#4ade80",
      "audio": {
        "preset": "fluorescent_hum",
        "cues": [
          "mist_nozzle_hiss",
          "lab_ventilation"
        ]
      }
    },
    "airlock_synthesis": {
      "id": "airlock_synthesis",
      "shortName": "Hood Corridor",
      "name": "Biohazard Fume-Hood Corridor",
      "subtitle": "Chemical Lab Passage",
      "description": "Yellow-tiled hazard flooring runs past a sealed steel bulkhead toward glowing emerald and amber fume hoods.",
      "image": "assets/trans_airlock_synthesis.png",
      "connects": [
        "decon_airlock",
        "synthesis_lab"
      ],
      "hotspots": {
        "decon_airlock": {
          "x": 12,
          "y": 62,
          "label": "Back to Airlock"
        },
        "synthesis_lab": {
          "x": 74,
          "y": 52,
          "label": "Enter Synthesis Lab"
        }
      },
      "accentColor": "#fbbf24",
      "audio": {
        "preset": "machinery_drone",
        "cues": [
          "fume_hood_suction",
          "corridor_echo"
        ]
      }
    },
    "reagent_archive": {
      "id": "reagent_archive",
      "shortName": "Frosted Door",
      "name": "Frosted Cold-Room Threshold",
      "subtitle": "Chemical Lab Passage",
      "description": "Black-resin benches and borosilicate flasks meet a condensation-frosted glass door opening onto cryogenic vial racks.",
      "image": "assets/trans_reagent_archive.png",
      "connects": [
        "reagent_hall",
        "sample_archive"
      ],
      "hotspots": {
        "reagent_hall": {
          "x": 18,
          "y": 68,
          "label": "Back to Reagent Hall"
        },
        "sample_archive": {
          "x": 54,
          "y": 52,
          "label": "Enter Sample Archive"
        }
      },
      "accentColor": "#67e8f9",
      "audio": {
        "preset": "void_wind",
        "cues": [
          "freezer_draft",
          "fluorescent_hum"
        ]
      }
    },
    "synthesis_archive": {
      "id": "synthesis_archive",
      "shortName": "Freezer Door",
      "name": "Insulated Cryo-Vault Door",
      "subtitle": "Chemical Lab Passage",
      "description": "Chained compressed-gas cylinders stand beside an open thick insulated freezer door spilling pale cyan mist.",
      "image": "assets/trans_synthesis_archive.png",
      "connects": [
        "synthesis_lab",
        "sample_archive"
      ],
      "hotspots": {
        "synthesis_lab": {
          "x": 10,
          "y": 52,
          "label": "Back to Synthesis Lab"
        },
        "sample_archive": {
          "x": 60,
          "y": 52,
          "label": "Enter Sample Archive"
        }
      },
      "accentColor": "#67e8f9",
      "audio": {
        "preset": "void_wind",
        "cues": [
          "insulated_door_seal",
          "cryo_mist"
        ]
      }
    },
    "synthesis_toxic": {
      "id": "synthesis_toxic",
      "shortName": "Waste Chute",
      "name": "Lab-to-Yard Hazard Door",
      "subtitle": "Inter-Cluster Gateway",
      "description": "Clean tiled laboratory walls and glowing fume hoods end at an open yellow hazard door spilling pale acid-green mist over stacked drums.",
      "image": "assets/trans_synthesis_toxic.png",
      "connects": [
        "synthesis_lab",
        "drum_yard"
      ],
      "hotspots": {
        "synthesis_lab": {
          "x": 18,
          "y": 46,
          "label": "Back to Synthesis Lab"
        },
        "drum_yard": {
          "x": 64,
          "y": 56,
          "label": "Enter Drum Yard"
        }
      },
      "accentColor": "#a3e635",
      "audio": {
        "preset": "fluorescent_hum",
        "cues": [
          "airlock_door_creak",
          "acid_haze_hum"
        ]
      }
    },
    "yard_basin": {
      "id": "yard_basin",
      "shortName": "Catwalk",
      "name": "Corroded Catwalk Span",
      "subtitle": "Containment Passage",
      "description": "A rusted steel grating catwalk runs between towering stacks of yellow chemical barrels and the glowing lime-green sludge basin.",
      "image": "assets/trans_yard_basin.png",
      "connects": [
        "drum_yard",
        "sludge_basin"
      ],
      "hotspots": {
        "drum_yard": {
          "x": 22,
          "y": 52,
          "label": "Back to Drum Yard"
        },
        "sludge_basin": {
          "x": 56,
          "y": 54,
          "label": "Out to Sludge Basin"
        }
      },
      "accentColor": "#84cc16",
      "audio": {
        "preset": "water_echo",
        "cues": [
          "grating_footstep",
          "sludge_lap"
        ]
      }
    },
    "yard_pump": {
      "id": "yard_pump",
      "shortName": "Pump Door",
      "name": "Hazard-Striped Pump Doorway",
      "subtitle": "Containment Passage",
      "description": "A concrete doorway framed in chipped yellow-and-black hazard stripes opens from the misty drum yard onto corroded pipe manifolds.",
      "image": "assets/trans_yard_pump.png",
      "connects": [
        "drum_yard",
        "pump_station"
      ],
      "hotspots": {
        "drum_yard": {
          "x": 18,
          "y": 60,
          "label": "Back to Drum Yard"
        },
        "pump_station": {
          "x": 58,
          "y": 54,
          "label": "Enter Pump Station"
        }
      },
      "accentColor": "#f59e0b",
      "audio": {
        "preset": "machinery_drone",
        "cues": [
          "beacon_hum",
          "pipe_vibration"
        ]
      }
    },
    "basin_bunker": {
      "id": "basin_bunker",
      "shortName": "Blast Door",
      "name": "Sludge-to-Bunker Blast Door",
      "subtitle": "Containment Passage",
      "description": "A thick corroded steel blast door separates the open lime-green retention basin from the angled concrete walls of the bunker.",
      "image": "assets/trans_basin_bunker.png",
      "connects": [
        "sludge_basin",
        "containment_bunker"
      ],
      "hotspots": {
        "sludge_basin": {
          "x": 24,
          "y": 66,
          "label": "Back to Sludge Basin"
        },
        "containment_bunker": {
          "x": 78,
          "y": 58,
          "label": "Enter Containment Bunker"
        }
      },
      "accentColor": "#bef264",
      "audio": {
        "preset": "machinery_drone",
        "cues": [
          "blast_door_echo",
          "sludge_drip"
        ]
      }
    },
    "pump_bunker": {
      "id": "pump_bunker",
      "shortName": "Service Tunnel",
      "name": "Concrete Containment Tunnel",
      "subtitle": "Containment Passage",
      "description": "A damp concrete service tunnel leads away from warm amber-lit pipe valves toward sealed yellow waste casks under pale-green light.",
      "image": "assets/trans_pump_bunker.png",
      "connects": [
        "pump_station",
        "containment_bunker"
      ],
      "hotspots": {
        "pump_station": {
          "x": 18,
          "y": 52,
          "label": "Back to Pump Station"
        },
        "containment_bunker": {
          "x": 66,
          "y": 54,
          "label": "Enter Containment Bunker"
        }
      },
      "accentColor": "#bef264",
      "audio": {
        "preset": "fluorescent_hum",
        "cues": [
          "tunnel_echo",
          "bunker_hum"
        ]
      }
    },
    "parking_b4_ramp": {
      "id": "parking_b4_ramp",
      "shortName": "B5 Ramp",
      "name": "Level B4-to-B5 Down-Ramp",
      "subtitle": "Inter-Cluster Gateway",
      "description": "Damp yellow-striped parking bays on level B4 curve downward into the sweeping concrete spiral of level B5 past a convex mirror.",
      "image": "assets/trans_parking_b4_ramp.png",
      "connects": [
        "parking",
        "parking_ramp_b5"
      ],
      "hotspots": {
        "parking": {
          "x": 22,
          "y": 58,
          "label": "Back to Parking B4"
        },
        "parking_ramp_b5": {
          "x": 76,
          "y": 60,
          "label": "Descend Spiral Ramp B5"
        }
      },
      "accentColor": "#eab308",
      "audio": {
        "preset": "fluorescent_hum",
        "cues": [
          "garage_echo",
          "fluorescent_buzz"
        ]
      }
    },
    "ramp_lobby": {
      "id": "ramp_lobby",
      "shortName": "Lobby Doors",
      "name": "Spiral-to-Lobby Vestibule",
      "subtitle": "Parking Wing Passage",
      "description": "Curved concrete walls meet open glass-and-steel vestibule doors glowing with warm amber light from the attendant booth.",
      "image": "assets/trans_ramp_lobby.png",
      "connects": [
        "parking_ramp_b5",
        "parking_toll_lobby"
      ],
      "hotspots": {
        "parking_ramp_b5": {
          "x": 22,
          "y": 56,
          "label": "Back to Spiral Ramp B5"
        },
        "parking_toll_lobby": {
          "x": 68,
          "y": 54,
          "label": "Enter Tollbooth Lobby"
        }
      },
      "accentColor": "#f59e0b",
      "audio": {
        "preset": "fluorescent_hum",
        "cues": [
          "glass_door_hum",
          "lobby_fluorescent"
        ]
      }
    },
    "lobby_b6": {
      "id": "lobby_b6",
      "shortName": "B6 Slope",
      "name": "Sub-Basement B6 Ramp",
      "subtitle": "Parking Wing Passage",
      "description": "An open steel fire door beside the tollbooth lobby leads down a damp concrete slope into the flooded sub-basement B6.",
      "image": "assets/trans_lobby_b6.png",
      "connects": [
        "parking_toll_lobby",
        "parking_b6"
      ],
      "hotspots": {
        "parking_toll_lobby": {
          "x": 26,
          "y": 52,
          "label": "Up to Toll Lobby"
        },
        "parking_b6": {
          "x": 80,
          "y": 54,
          "label": "Down to Flooded B6"
        }
      },
      "accentColor": "#facc15",
      "audio": {
        "preset": "water_echo",
        "cues": [
          "concrete_slope_drip",
          "sub_basement_hum"
        ]
      }
    }
  }
};

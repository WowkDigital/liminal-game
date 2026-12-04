window.LIMINAL_GRAPH = {
  "nodes": {
    "poolrooms": {
      "id": "poolrooms",
      "shortName": "POOLS",
      "name": "The Poolrooms",
      "subtitle": "NODE 01 // ENDLESS NATATORIUM",
      "description": "An endless chamber clad in glossy white ceramic tile. Warm, crystal-clear turquoise water sits completely still while diffused light from an overhead frosted skylight seems to have no origin. In the distance, a faint ventilation hum lingers.",
      "image": "assets/loc_poolrooms.png",
      "mapPos": {
        "x": 95,
        "y": 34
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
      "shortName": "OFFICE",
      "name": "Night Office (Level 0)",
      "subtitle": "NODE 02 // LATE-90S OPEN-PLAN",
      "description": "Rows of empty cubicles and damp patterned carpet stretch toward the horizon. Overhead fluorescent panels buzz at a steady 50 Hz hum. Every wall clock stopped just past midnight.",
      "image": "assets/loc_office.png",
      "mapPos": {
        "x": 38,
        "y": 122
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
        }
      ]
    },
    "mall": {
      "id": "mall",
      "shortName": "MALL",
      "name": "Abandoned Mall (3:00 AM)",
      "subtitle": "NODE 03 // 1980S ATRIUM",
      "description": "Potted indoor palms and shuttered storefronts reflect across veined marble floors in faded pastel magenta and cyan neon. The air smells of ozone and dust while distant muffled muzak echoes through the empty atrium.",
      "image": "assets/loc_mall.png",
      "mapPos": {
        "x": 148,
        "y": 108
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
        }
      ]
    },
    "subway": {
      "id": "subway",
      "shortName": "SUBWAY",
      "name": "Abandoned Subway Platform",
      "subtitle": "NODE 04 // DEEP TRANSIT LEVEL",
      "description": "A silent underground station platform lined with sage-green and cream tile. No train ever arrives in the dark pit beside the yellow tactile strip, yet cool fluorescent tubes hum above a stopped escalator and an arched pedestrian tunnel.",
      "image": "assets/loc_subway.png",
      "mapPos": {
        "x": 216,
        "y": 168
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
          "x": 47,
          "y": 50
        },
        {
          "targetEdgeId": "ramp",
          "label": "Steel doors (P)",
          "hint": "Passage toward Parking B4",
          "x": 84,
          "y": 57
        }
      ]
    },
    "hotel": {
      "id": "hotel",
      "shortName": "HOTEL",
      "name": "1970s Hotel Corridor",
      "subtitle": "NODE 05 // ENDLESS GUEST FLOOR",
      "description": "Warm amber brass sconces cast a honeyed glow across geometric burnt-orange carpet and walnut wainscoting. Behind heavy frosted-glass double doors lies an office annex, while a vintage illuminated METRO entrance descends into tile.",
      "image": "assets/loc_hotel.png",
      "mapPos": {
        "x": 78,
        "y": 186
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
        }
      ]
    },
    "parking": {
      "id": "parking",
      "shortName": "PARKING",
      "name": "Subterranean Parking B4",
      "subtitle": "NODE 06 // CONCRETE DECK B4",
      "description": "Unoccupied concrete stalls with crisp yellow lines stretch beneath low industrial vapour lamps. Humid turquoise mist drifts out of a white-tiled utility arch on the left, opposite raised steel fire doors striped in hazard yellow.",
      "image": "assets/loc_parking.png",
      "mapPos": {
        "x": 222,
        "y": 44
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
        }
      ]
    },
    "conservatory": {
      "id": "conservatory",
      "shortName": "CONSERV.",
      "name": "Overgrown Conservatory",
      "subtitle": "NODE 07 // 1970S BRUTALIST GLASSHOUSE",
      "description": "Condensation beads across frosted skylights and oxidized verdigris copper ribs. Silent ferns crowd wet pale celadon-green tiles between a warm amber walnut doorway and a misty glasshouse arch.",
      "image": "assets/loc_conservatory.png",
      "mapPos": {
        "x": 148,
        "y": 222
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
      "shortName": "AQUEDUCT",
      "name": "Subterranean Aqueduct",
      "subtitle": "NODE 08 // CELADON WATER CHANNEL",
      "description": "A vaulted brutalist concrete gallery bisected by a still mirror-like channel of celadon water. Humid mist drifts past a glazed greenhouse arch toward a grated metal staircase rising to the catwalk.",
      "image": "assets/loc_aqueduct.png",
      "mapPos": {
        "x": 236,
        "y": 222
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
      "shortName": "OBSERV.",
      "name": "Botanical Observatory Dome",
      "subtitle": "NODE 09 // FOGGY ROTUNDA SANCTUARY",
      "description": "A quiet circular rotunda beneath a fogged frosted-glass dome framed in verdigris copper. Rainwater rests motionless in a central celadon basin beside an open concrete portal and grated catwalk descending into mist.",
      "image": "assets/loc_observatory.png",
      "mapPos": {
        "x": 310,
        "y": 178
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
      "shortName": "SLUICE",
      "name": "Flooded Sluice Chamber",
      "subtitle": "NODE 10 // BRUTALIST CISTERN SLUICE",
      "description": "Shallow rainwater pools across pale celadon ceramic tiles beneath a fogged glass skylight. Oxidized verdigris sluice gates divide a dark vaulted aqueduct tunnel from an overgrown fern archway.",
      "image": "assets/loc_sluice_hall.png",
      "mapPos": {
        "x": 320,
        "y": 240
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
    }
  }
};

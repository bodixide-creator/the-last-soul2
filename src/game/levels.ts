import type { AreaDef, AreaId } from './types';

// Generated atmospheric backdrop URLs (Prologue uses a fully modeled interactive 2D architectural room!)
export const BACKDROP_PATHS: Partial<Record<AreaId | 'title', string>> = {
  title: '/src/assets/images/title_bg_1797882539851.jpg',
  woods: '/src/assets/images/bg_forgotten_woods_1797882539511.jpg',
  city: '/src/assets/images/bg_hollow_city_1797882538783.jpg',
  station: '/src/assets/images/bg_last_station_1797913623131.jpg',
  valley: '/src/assets/images/bg_pale_valley_1797882539870.jpg',
  swamp: '/src/assets/images/bg_silent_swamp_1797882540254.jpg',
  fortress: '/src/assets/images/bg_ashen_fortress_1797882539974.jpg',
  rooftop: '/src/assets/images/bg_dawn_rooftop_1797913622310.jpg',
  void: '/src/assets/images/bg_last_void_1797883390666.jpg',
};

export const GROUND_Y = 520;

export const TOTAL_MEMORIES_COUNT = 24;

// Final baked static coordinates (stage widening & trap corridors pre-applied; no runtime mutation).
export const AREAS: Record<AreaId, AreaDef> = {
  "prologue": {
    "id": "prologue",
    "index": 0,
    "width": 1280,
    "height": 720,
    "spawnX": 256,
    "spawnY": 510,
    "nextArea": "woods",
    "palette": {
      "skyTop": "#0b0d12",
      "skyBottom": "#151922",
      "fogColor": "rgba(130, 146, 170, 0.05)",
      "groundFill": "#1d1613",
      "groundTop": "#362a23",
      "accent": "#b4c6dc",
      "ambientTint": "rgba(8, 10, 15, 0.08)",
      "lightColor": "#d9ccb2"
    },
    "weather": "none",
    "musicTheme": "prologue",
    "pitKillY": 900,
    "platforms": [
      {
        "x": 0,
        "y": 554,
        "w": 1280,
        "h": 170,
        "kind": "wood"
      },
      {
        "x": 0,
        "y": 0,
        "w": 42,
        "h": 720,
        "kind": "wall"
      },
      {
        "x": 1238,
        "y": 0,
        "w": 42,
        "h": 720,
        "kind": "wall"
      }
    ],
    "props": [
      {
        "id": "rug1",
        "kind": "rug",
        "x": 340,
        "y": 550,
        "w": 470,
        "h": 14,
        "layer": "back"
      },
      {
        "id": "bed1",
        "kind": "bed",
        "x": 64,
        "y": 458,
        "w": 224,
        "h": 96,
        "layer": "back",
        "dialogueId": "inspect_bed"
      },
      {
        "id": "stand1",
        "kind": "nightstand",
        "x": 294,
        "y": 496,
        "w": 50,
        "h": 58,
        "layer": "back",
        "dialogueId": "inspect_nightstand"
      },
      {
        "id": "photos1",
        "kind": "photos",
        "x": 118,
        "y": 262,
        "w": 92,
        "h": 96,
        "layer": "back",
        "dialogueId": "inspect_photos"
      },
      {
        "id": "clock1",
        "kind": "clock",
        "x": 368,
        "y": 324,
        "w": 86,
        "h": 230,
        "layer": "back",
        "dialogueId": "inspect_clock"
      },
      {
        "id": "win1",
        "kind": "window",
        "x": 516,
        "y": 178,
        "w": 204,
        "h": 260,
        "layer": "back",
        "dialogueId": "inspect_window"
      },
      {
        "id": "sconce1",
        "kind": "torch",
        "x": 472,
        "y": 246,
        "w": 20,
        "h": 52,
        "layer": "back"
      },
      {
        "id": "sconce2",
        "kind": "torch",
        "x": 742,
        "y": 246,
        "w": 20,
        "h": 52,
        "layer": "back"
      },
      {
        "id": "portrait1",
        "kind": "portrait",
        "x": 786,
        "y": 228,
        "w": 116,
        "h": 148,
        "layer": "back",
        "dialogueId": "inspect_portrait"
      },
      {
        "id": "shelf1",
        "kind": "bookshelf",
        "x": 938,
        "y": 334,
        "w": 118,
        "h": 220,
        "layer": "back",
        "dialogueId": "inspect_bookshelf"
      },
      {
        "id": "door1",
        "kind": "exitDoor",
        "x": 1094,
        "y": 374,
        "w": 112,
        "h": 180,
        "layer": "back",
        "locked": true,
        "opensToArea": "woods"
      }
    ],
    "checkpoints": [],
    "memories": [
      {
        "id": "mem_prologue_1",
        "areaId": "prologue",
        "x": 185,
        "y": 398,
        "kind": "photo",
        "titleEn": "Torn Calendar Corner",
        "titleAr": "طرفُ تقويم ممزّق",
        "textEn": "A single date circled in faded ink. Under it, one short line: \"Call home before closing.\"",
        "textAr": "تاريخ واحد محاط بدائرة باهتة، وتحته سطر قصير: «اتصل بالبيت قبل الإغلاق»."
      }
    ],
    "enemies": [],
    "ghosts": [
      {
        "id": "ghost_prologue_mother",
        "character": "mother",
        "x": 845,
        "y": 554,
        "triggerX": 600,
        "dialogueId": "prologue_mother",
        "disappearAfter": true,
        "pose": "reach"
      }
    ],
    "hasExitDoor": {
      "x": 1094,
      "y": 374,
      "w": 112,
      "h": 180
    }
  },
  "woods": {
    "id": "woods",
    "index": 1,
    "width": 7480,
    "height": 760,
    "spawnX": 120,
    "spawnY": 476,
    "nextArea": "city",
    "palette": {
      "skyTop": "#0d1116",
      "skyBottom": "#1c242c",
      "fogColor": "rgba(148, 168, 178, 0.14)",
      "groundFill": "#121514",
      "groundTop": "#313a34",
      "accent": "#90a69c",
      "ambientTint": "rgba(12, 16, 18, 0.16)",
      "lightColor": "#d9d4c2"
    },
    "weather": "mist",
    "backdropImage": "/src/assets/images/bg_forgotten_woods_1797882539511.jpg",
    "musicTheme": "woods",
    "pitKillY": 840,
    "platforms": [
      {
        "x": 0,
        "y": 520,
        "w": 760,
        "h": 280,
        "kind": "ground"
      },
      {
        "x": 880,
        "y": 520,
        "w": 840,
        "h": 280,
        "kind": "ground"
      },
      {
        "x": 510,
        "y": 416,
        "w": 200,
        "h": 18,
        "kind": "wood",
        "oneWay": true
      },
      {
        "x": 710,
        "y": 330,
        "w": 180,
        "h": 18,
        "kind": "wood",
        "oneWay": true
      },
      {
        "x": 1090,
        "y": 410,
        "w": 190,
        "h": 18,
        "kind": "stone",
        "oneWay": true
      },
      {
        "x": 1840,
        "y": 486,
        "w": 260,
        "h": 290,
        "kind": "ruin"
      },
      {
        "x": 2220,
        "y": 520,
        "w": 1420,
        "h": 280,
        "kind": "ground"
      },
      {
        "x": 2290,
        "y": 400,
        "w": 200,
        "h": 18,
        "kind": "wood",
        "oneWay": true
      },
      {
        "x": 2530,
        "y": 300,
        "w": 200,
        "h": 18,
        "kind": "stone",
        "oneWay": true
      },
      {
        "x": 2810,
        "y": 230,
        "w": 210,
        "h": 18,
        "kind": "stone",
        "oneWay": true
      },
      {
        "x": 2990,
        "y": 390,
        "w": 190,
        "h": 18,
        "kind": "wood",
        "oneWay": true
      },
      {
        "x": 3760,
        "y": 520,
        "w": 1380,
        "h": 280,
        "kind": "ground"
      },
      {
        "x": 3890,
        "y": 405,
        "w": 190,
        "h": 18,
        "kind": "stone",
        "oneWay": true
      },
      {
        "x": 4130,
        "y": 318,
        "w": 200,
        "h": 18,
        "kind": "stone",
        "oneWay": true
      },
      {
        "x": 4390,
        "y": 405,
        "w": 190,
        "h": 18,
        "kind": "stone",
        "oneWay": true
      },
      {
        "x": 5090,
        "y": 120,
        "w": 32,
        "h": 400,
        "kind": "gate",
        "puzzleGateId": "woods_seal"
      },
      {
        "x": 5260,
        "y": 520,
        "w": 360,
        "h": 280,
        "kind": "bridge"
      },
      {
        "x": 5660,
        "y": 520,
        "w": 1820,
        "h": 280,
        "kind": "ground"
      },
      {
        "x": 5930,
        "y": 392,
        "w": 170,
        "h": 16,
        "kind": "stone",
        "oneWay": true
      },
      {
        "x": 6350,
        "y": 392,
        "w": 170,
        "h": 16,
        "kind": "stone",
        "oneWay": true
      },
      {
        "x": 6770,
        "y": 364,
        "w": 180,
        "h": 16,
        "kind": "stone",
        "oneWay": true
      },
      {
        "x": 5650,
        "y": 120,
        "w": 26,
        "h": 400,
        "kind": "gate",
        "bossGate": true
      }
    ],
    "props": [
      {
        "id": "w_tree1",
        "kind": "tree",
        "x": 190,
        "y": 330,
        "w": 90,
        "h": 190,
        "layer": "back"
      },
      {
        "id": "w_torch0",
        "kind": "torch",
        "x": 310,
        "y": 456,
        "w": 20,
        "h": 64,
        "layer": "back"
      },
      {
        "id": "w_grave1",
        "kind": "grave",
        "x": 420,
        "y": 474,
        "w": 34,
        "h": 46,
        "layer": "back"
      },
      {
        "id": "w_arch1",
        "kind": "ruinArch",
        "x": 960,
        "y": 370,
        "w": 120,
        "h": 150,
        "layer": "back"
      },
      {
        "id": "w_torch1",
        "kind": "torch",
        "x": 1090,
        "y": 456,
        "w": 20,
        "h": 64,
        "layer": "back"
      },
      {
        "id": "w_well1",
        "kind": "well",
        "x": 1940,
        "y": 428,
        "w": 68,
        "h": 58,
        "layer": "back"
      },
      {
        "id": "w_tree2",
        "kind": "tree",
        "x": 2310,
        "y": 330,
        "w": 90,
        "h": 190,
        "layer": "back"
      },
      {
        "id": "w_torch2",
        "kind": "torch",
        "x": 2680,
        "y": 456,
        "w": 20,
        "h": 64,
        "layer": "back"
      },
      {
        "id": "w_shrine1",
        "kind": "shrine",
        "x": 2880,
        "y": 162,
        "w": 54,
        "h": 68,
        "layer": "back"
      },
      {
        "id": "w_grave2",
        "kind": "grave",
        "x": 3860,
        "y": 474,
        "w": 34,
        "h": 46,
        "layer": "back"
      },
      {
        "id": "w_grave3",
        "kind": "grave",
        "x": 4040,
        "y": 478,
        "w": 32,
        "h": 42,
        "layer": "back"
      },
      {
        "id": "w_arch2",
        "kind": "ruinArch",
        "x": 4280,
        "y": 370,
        "w": 120,
        "h": 150,
        "layer": "back"
      },
      {
        "id": "w_torch3",
        "kind": "torch",
        "x": 5040,
        "y": 456,
        "w": 20,
        "h": 64,
        "layer": "back"
      },
      {
        "id": "w_tree3",
        "kind": "tree",
        "x": 5340,
        "y": 330,
        "w": 90,
        "h": 190,
        "layer": "back"
      },
      {
        "id": "w_mir1",
        "kind": "mirror",
        "x": 5960,
        "y": 442,
        "w": 36,
        "h": 78,
        "layer": "back"
      },
      {
        "id": "w_mir2",
        "kind": "mirror",
        "x": 6480,
        "y": 428,
        "w": 42,
        "h": 92,
        "layer": "back"
      },
      {
        "id": "w_torch4",
        "kind": "torch",
        "x": 7120,
        "y": 456,
        "w": 20,
        "h": 64,
        "layer": "back"
      },
      {
        "id": "w_exit",
        "kind": "exitDoor",
        "x": 7260,
        "y": 402,
        "w": 66,
        "h": 118,
        "layer": "back",
        "locked": true,
        "opensToArea": "city"
      },
      {
        "id": "w_ob_spike2_marker",
        "kind": "torch",
        "x": 4718,
        "y": 456,
        "w": 20,
        "h": 64,
        "layer": "back"
      },
      {
        "id": "w_ob_pend1_marker",
        "kind": "torch",
        "x": 3268,
        "y": 456,
        "w": 20,
        "h": 64,
        "layer": "back"
      },
      {
        "id": "w_ob_spike1_marker",
        "kind": "torch",
        "x": 1368,
        "y": 456,
        "w": 20,
        "h": 64,
        "layer": "back"
      }
    ],
    "puzzleNodes": [
      {
        "id": "wz_b1",
        "kind": "brazier",
        "x": 1185,
        "y": 410,
        "gateId": "woods_seal",
        "hintEn": "Light Soul Brazier",
        "hintAr": "أشعل مجمرة الروح",
        "hitToActivate": true
      },
      {
        "id": "wz_b2",
        "kind": "brazier",
        "x": 3080,
        "y": 390,
        "gateId": "woods_seal",
        "hintEn": "Light Soul Brazier",
        "hintAr": "أشعل مجمرة الروح",
        "hitToActivate": true
      },
      {
        "id": "wz_b3",
        "kind": "brazier",
        "x": 4230,
        "y": 318,
        "gateId": "woods_seal",
        "hintEn": "Light Soul Brazier",
        "hintAr": "أشعل مجمرة الروح",
        "hitToActivate": true
      }
    ],
    "weaponPickups": [
      {
        "id": "wp_mirror_shard",
        "weaponId": "mirror_shard",
        "x": 2915,
        "y": 230,
        "dialogueId": "pickup_mirror_shard"
      }
    ],
    "checkpoints": [
      {
        "id": "cp_woods_1",
        "x": 2270,
        "y": 520
      },
      {
        "id": "cp_woods_2",
        "x": 3880,
        "y": 520
      },
      {
        "id": "cp_woods_3",
        "x": 5480,
        "y": 520
      }
    ],
    "memories": [
      {
        "id": "mem_woods_1",
        "areaId": "woods",
        "x": 795,
        "y": 282,
        "kind": "letter",
        "titleEn": "Old Movie Stub",
        "titleAr": "تذكرة سينما قديمة",
        "textEn": "Two tickets stapled together. On the back in her handwriting: \"Next time, do not check your phone.\"",
        "textAr": "تذكرتان معًا، وعلى الظهر بخطها: «في المرة القادمة، لا تراقب هاتفك»."
      },
      {
        "id": "mem_woods_2",
        "areaId": "woods",
        "x": 2630,
        "y": 252,
        "kind": "echo",
        "titleEn": "Muted Laughter",
        "titleAr": "ضحكة مكتومة",
        "textEn": "For a second you hear a girl teasing someone for always arriving ten minutes late.",
        "textAr": "لثانية واحدة، سمعت ضحكة فتاة تمازح شخصًا لأنه يتأخر دائمًا عشر دقائق."
      },
      {
        "id": "mem_woods_3",
        "areaId": "woods",
        "x": 4485,
        "y": 355,
        "kind": "object",
        "titleEn": "Cracked Pocket Mirror",
        "titleAr": "مرآة جيب متشقّقة",
        "textEn": "A hairline crack runs down the middle. Still, it looks like someone carried it for years.",
        "textAr": "شق رفيع يعبر منتصفها. ومع ذلك، يبدو أن أحدهم احتفظ بها سنوات."
      },
      {
        "id": "mem_woods_4",
        "areaId": "woods",
        "x": 3140,
        "y": 256,
        "kind": "letter",
        "titleEn": "Coffee Shop Napkin",
        "titleAr": "منديل مقهى",
        "textEn": "Scribbled hastily: \"You promised to take Sunday off.\" The paper is stained with dry rain.",
        "textAr": "مكتوب بعجلة: «وعدت أن تأخذ يوم الأحد إجازة». والورقة مبتلة بأثر مطر قديم."
      }
    ],
    "enemies": [
      {
        "id": "we_1",
        "kind": "watcher",
        "x": 560,
        "y": 464,
        "patrolMinX": 430,
        "patrolMaxX": 690
      },
      {
        "id": "we_2",
        "kind": "fleer",
        "x": 1120,
        "y": 480,
        "patrolMinX": 900,
        "patrolMaxX": 1326
      },
      {
        "id": "we_3",
        "kind": "charger",
        "x": 2500,
        "y": 484,
        "patrolMinX": 2300,
        "patrolMaxX": 2800
      },
      {
        "id": "we_4",
        "kind": "watcher",
        "x": 3080,
        "y": 464,
        "patrolMinX": 2920,
        "patrolMaxX": 3226
      },
      {
        "id": "we_5",
        "kind": "spitter",
        "x": 4100,
        "y": 464,
        "patrolMinX": 3880,
        "patrolMaxX": 4320
      },
      {
        "id": "we_6",
        "kind": "charger",
        "x": 4580,
        "y": 484,
        "patrolMinX": 4360,
        "patrolMaxX": 4676
      }
    ],
    "ghosts": [
      {
        "id": "ghost_love_woods",
        "character": "love",
        "x": 5380,
        "y": 520,
        "triggerX": 5240,
        "dialogueId": "love_woods",
        "disappearAfter": true,
        "pose": "idle"
      }
    ],
    "cutscenes": [
      {
        "id": "trig_scene_woods_echo",
        "cutsceneId": "scene_woods_echo",
        "triggerX": 2780
      }
    ],
    "obstacles": [
      {
        "id": "w_ob_plat1",
        "kind": "movingPlatform",
        "x": 1720,
        "y": 452,
        "w": 112,
        "h": 20,
        "range": 110,
        "axis": "y",
        "period": 3.4,
        "phase": 0
      },
      {
        "id": "w_ob_crumb1",
        "kind": "crumbleBridge",
        "x": 3630,
        "y": 520,
        "w": 126,
        "h": 22
      },
      {
        "id": "w_ob_spike2",
        "kind": "spikes",
        "y": 494,
        "w": 96,
        "h": 28,
        "period": 2.9,
        "phase": 0.5,
        "damage": 14,
        "x": 4782
      },
      {
        "id": "w_ob_pend1",
        "kind": "pendulum",
        "y": 232,
        "w": 72,
        "h": 254,
        "range": 0.72,
        "period": 2.8,
        "phase": 0,
        "damage": 16,
        "x": 3390
      },
      {
        "id": "w_ob_spike1",
        "kind": "spikes",
        "y": 494,
        "w": 96,
        "h": 28,
        "period": 3.2,
        "phase": 0.2,
        "damage": 14,
        "x": 1432
      }
    ],
    "boss": {
      "id": "denial",
      "spawnX": 6420,
      "spawnY": 382,
      "arenaMinX": 5690,
      "arenaMaxX": 7220,
      "triggerX": 5800,
      "maxHp": 340,
      "preDialogueId": "boss_denial_pre",
      "midDialogueId": "boss_denial_mid",
      "postDialogueId": "boss_denial_post"
    }
  },
  "city": {
    "id": "city",
    "index": 2,
    "width": 7030,
    "height": 760,
    "spawnX": 110,
    "spawnY": 476,
    "nextArea": "station",
    "palette": {
      "skyTop": "#0e0e13",
      "skyBottom": "#1c1d26",
      "fogColor": "rgba(155, 160, 175, 0.14)",
      "groundFill": "#17171c",
      "groundTop": "#3e3d47",
      "accent": "#b8a57e",
      "ambientTint": "rgba(14, 14, 20, 0.16)",
      "lightColor": "#d9c6a0"
    },
    "weather": "heavyRain",
    "backdropImage": "/src/assets/images/bg_hollow_city_1797882538783.jpg",
    "musicTheme": "city",
    "pitKillY": 840,
    "platforms": [
      {
        "x": 0,
        "y": 520,
        "w": 980,
        "h": 280,
        "kind": "stone"
      },
      {
        "x": 450,
        "y": 396,
        "w": 210,
        "h": 18,
        "kind": "wood",
        "oneWay": true
      },
      {
        "x": 690,
        "y": 298,
        "w": 200,
        "h": 18,
        "kind": "stone",
        "oneWay": true
      },
      {
        "x": 1120,
        "y": 520,
        "w": 1710,
        "h": 280,
        "kind": "stone"
      },
      {
        "x": 1540,
        "y": 392,
        "w": 200,
        "h": 18,
        "kind": "wood",
        "oneWay": true
      },
      {
        "x": 1820,
        "y": 292,
        "w": 210,
        "h": 18,
        "kind": "stone",
        "oneWay": true
      },
      {
        "x": 2120,
        "y": 392,
        "w": 200,
        "h": 18,
        "kind": "wood",
        "oneWay": true
      },
      {
        "x": 2970,
        "y": 472,
        "w": 320,
        "h": 300,
        "kind": "ruin"
      },
      {
        "x": 3430,
        "y": 520,
        "w": 1720,
        "h": 280,
        "kind": "stone"
      },
      {
        "x": 3600,
        "y": 382,
        "w": 200,
        "h": 18,
        "kind": "wood",
        "oneWay": true
      },
      {
        "x": 3870,
        "y": 274,
        "w": 200,
        "h": 18,
        "kind": "stone",
        "oneWay": true
      },
      {
        "x": 4160,
        "y": 382,
        "w": 200,
        "h": 18,
        "kind": "wood",
        "oneWay": true
      },
      {
        "x": 5100,
        "y": 120,
        "w": 32,
        "h": 400,
        "kind": "gate",
        "puzzleGateId": "city_gate"
      },
      {
        "x": 5270,
        "y": 520,
        "w": 340,
        "h": 280,
        "kind": "bridge"
      },
      {
        "x": 5650,
        "y": 520,
        "w": 1380,
        "h": 280,
        "kind": "stone"
      },
      {
        "x": 5940,
        "y": 386,
        "w": 180,
        "h": 16,
        "kind": "stone",
        "oneWay": true
      },
      {
        "x": 6400,
        "y": 386,
        "w": 180,
        "h": 16,
        "kind": "stone",
        "oneWay": true
      },
      {
        "x": 5640,
        "y": 120,
        "w": 26,
        "h": 400,
        "kind": "gate",
        "bossGate": true
      }
    ],
    "props": [
      {
        "id": "c_cart1",
        "kind": "cart",
        "x": 290,
        "y": 462,
        "w": 108,
        "h": 58,
        "layer": "back"
      },
      {
        "id": "c_well1",
        "kind": "well",
        "x": 1180,
        "y": 462,
        "w": 68,
        "h": 58,
        "layer": "back"
      },
      {
        "id": "c_cage1",
        "kind": "cage",
        "x": 1770,
        "y": 180,
        "w": 42,
        "h": 66,
        "layer": "back"
      },
      {
        "id": "c_arch1",
        "kind": "ruinArch",
        "x": 2210,
        "y": 370,
        "w": 120,
        "h": 150,
        "layer": "back"
      },
      {
        "id": "c_cart2",
        "kind": "cart",
        "x": 3070,
        "y": 414,
        "w": 108,
        "h": 58,
        "layer": "back"
      },
      {
        "id": "c_shrine1",
        "kind": "shrine",
        "x": 3940,
        "y": 206,
        "w": 54,
        "h": 68,
        "layer": "back"
      },
      {
        "id": "c_cage2",
        "kind": "cage",
        "x": 4350,
        "y": 160,
        "w": 42,
        "h": 66,
        "layer": "back"
      },
      {
        "id": "c_pill1",
        "kind": "pillar",
        "x": 5930,
        "y": 340,
        "w": 30,
        "h": 180,
        "layer": "back"
      },
      {
        "id": "c_pill2",
        "kind": "pillar",
        "x": 6650,
        "y": 340,
        "w": 30,
        "h": 180,
        "layer": "back"
      },
      {
        "id": "c_exit",
        "kind": "exitDoor",
        "x": 6850,
        "y": 402,
        "w": 66,
        "h": 118,
        "layer": "back",
        "locked": true,
        "opensToArea": "station"
      },
      {
        "id": "c_ob_spike2_marker",
        "kind": "torch",
        "x": 4788,
        "y": 456,
        "w": 20,
        "h": 64,
        "layer": "back"
      },
      {
        "id": "c_ob_crush1_marker",
        "kind": "torch",
        "x": 4418,
        "y": 456,
        "w": 20,
        "h": 64,
        "layer": "back"
      },
      {
        "id": "c_ob_pend1_marker",
        "kind": "torch",
        "x": 2418,
        "y": 456,
        "w": 20,
        "h": 64,
        "layer": "back"
      },
      {
        "id": "c_ob_spike1_marker",
        "kind": "torch",
        "x": 1293,
        "y": 456,
        "w": 20,
        "h": 64,
        "layer": "back"
      }
    ],
    "puzzleNodes": [
      {
        "id": "ct_l1",
        "kind": "lever",
        "x": 1920,
        "y": 292,
        "gateId": "city_gate",
        "hintEn": "Pull Iron Lever",
        "hintAr": "اسحب الرافعة الحديدية"
      },
      {
        "id": "ct_l2",
        "kind": "lever",
        "x": 4260,
        "y": 382,
        "gateId": "city_gate",
        "hintEn": "Pull Iron Lever",
        "hintAr": "اسحب الرافعة الحديدية"
      }
    ],
    "weaponPickups": [
      {
        "id": "wp_bell_hammer",
        "weaponId": "bell_hammer",
        "x": 3970,
        "y": 274,
        "dialogueId": "pickup_bell_hammer"
      }
    ],
    "checkpoints": [
      {
        "id": "cp_city_1",
        "x": 1240,
        "y": 520
      },
      {
        "id": "cp_city_2",
        "x": 3490,
        "y": 520
      },
      {
        "id": "cp_city_3",
        "x": 5430,
        "y": 520
      }
    ],
    "memories": [
      {
        "id": "mem_city_1",
        "areaId": "city",
        "x": 790,
        "y": 250,
        "kind": "object",
        "titleEn": "Mother’s Handwritten Note",
        "titleAr": "ملاحظة بخط الأم",
        "textEn": "Left under a teacup: \"Eat something warm when you get back. I left the lamp on.\"",
        "textAr": "تُركت تحت كوب الشاي: «تناول شيئًا دافئًا حين تعود. تركت لك المصباح مضاءً»."
      },
      {
        "id": "mem_city_2",
        "areaId": "city",
        "x": 2220,
        "y": 342,
        "kind": "photo",
        "titleEn": "Overtime Timecard",
        "titleAr": "بطاقة عمل إضافي",
        "textEn": "Fourteen straight nights punched past midnight. The initials in the corner are faded, smudged with cold rain.",
        "textAr": "أربع عشرة ليلة متتالية بعد منتصف الليل. الأحرف في الزاوية باهتة وممحوة بأثر المطر."
      },
      {
        "id": "mem_city_3",
        "areaId": "city",
        "x": 3700,
        "y": 332,
        "kind": "letter",
        "titleEn": "Stacked Rent Receipts",
        "titleAr": "إيصالات إيجار متراكمة",
        "textEn": "Paid one month at a time, stamped PAID beside red debt reminders.",
        "textAr": "مدفوعة شهرًا بعد شهر، ومختومة بعبارة «مدفوع» بجانب تذكيرات الديون الحمراء."
      }
    ],
    "enemies": [
      {
        "id": "ce_1",
        "kind": "charger",
        "x": 640,
        "y": 484,
        "patrolMinX": 460,
        "patrolMaxX": 900
      },
      {
        "id": "ce_2",
        "kind": "sentinel",
        "x": 1710,
        "y": 458,
        "patrolMinX": 1549,
        "patrolMaxX": 1950
      },
      {
        "id": "ce_3",
        "kind": "spitter",
        "x": 2230,
        "y": 464,
        "patrolMinX": 2010,
        "patrolMaxX": 2376
      },
      {
        "id": "ce_4",
        "kind": "watcher",
        "x": 3710,
        "y": 464,
        "patrolMinX": 3510,
        "patrolMaxX": 3950
      },
      {
        "id": "ce_5",
        "kind": "sentinel",
        "x": 4290,
        "y": 458,
        "patrolMinX": 4090,
        "patrolMaxX": 4376
      },
      {
        "id": "ce_6",
        "kind": "fleer",
        "x": 5350,
        "y": 480,
        "patrolMinX": 5280,
        "patrolMaxX": 5550
      }
    ],
    "ghosts": [
      {
        "id": "ghost_mother_city",
        "character": "mother",
        "x": 3190,
        "y": 472,
        "triggerX": 3020,
        "dialogueId": "mother_city",
        "disappearAfter": true,
        "pose": "idle"
      }
    ],
    "cutscenes": [
      {
        "id": "trig_scene_mother_letter",
        "cutsceneId": "scene_mother_letter",
        "triggerX": 3550
      }
    ],
    "obstacles": [
      {
        "id": "c_ob_crumb1",
        "kind": "crumbleBridge",
        "x": 980,
        "y": 520,
        "w": 136,
        "h": 22
      },
      {
        "id": "c_ob_plat1",
        "kind": "movingPlatform",
        "x": 2820,
        "y": 454,
        "w": 120,
        "h": 20,
        "range": 110,
        "axis": "x",
        "period": 3.6,
        "phase": 0
      },
      {
        "id": "c_ob_spike2",
        "kind": "spikes",
        "y": 494,
        "w": 96,
        "h": 28,
        "period": 2.6,
        "phase": 0.6,
        "damage": 16,
        "x": 4842
      },
      {
        "id": "c_ob_crush1",
        "kind": "crusher",
        "y": 316,
        "w": 84,
        "h": 68,
        "range": 136,
        "period": 3.4,
        "phase": 0.1,
        "damage": 22,
        "x": 4488
      },
      {
        "id": "c_ob_pend1",
        "kind": "pendulum",
        "y": 230,
        "w": 74,
        "h": 256,
        "range": 0.76,
        "period": 2.5,
        "phase": 0.25,
        "damage": 18,
        "x": 2540
      },
      {
        "id": "c_ob_spike1",
        "kind": "spikes",
        "y": 494,
        "w": 96,
        "h": 28,
        "period": 2.8,
        "phase": 0,
        "damage": 16,
        "x": 1352
      }
    ],
    "boss": {
      "id": "greed",
      "spawnX": 6430,
      "spawnY": 400,
      "arenaMinX": 5680,
      "arenaMaxX": 6790,
      "triggerX": 5790,
      "maxHp": 420,
      "preDialogueId": "boss_greed_pre",
      "midDialogueId": "boss_greed_mid",
      "postDialogueId": "boss_greed_post"
    }
  },
  "station": {
    "id": "station",
    "index": 3,
    "width": 4590,
    "height": 760,
    "spawnX": 110,
    "spawnY": 476,
    "nextArea": "valley",
    "palette": {
      "skyTop": "#0b0e15",
      "skyBottom": "#1c2432",
      "fogColor": "rgba(138, 160, 192, 0.14)",
      "groundFill": "#151821",
      "groundTop": "#3e4454",
      "accent": "#d8aa6a",
      "ambientTint": "rgba(10, 14, 24, 0.16)",
      "lightColor": "#f2cb8a"
    },
    "weather": "rain",
    "backdropImage": "/src/assets/images/bg_last_station_1797913623131.jpg",
    "musicTheme": "station",
    "pitKillY": 840,
    "platforms": [
      {
        "x": 0,
        "y": 520,
        "w": 1020,
        "h": 280,
        "kind": "stone"
      },
      {
        "x": 410,
        "y": 400,
        "w": 210,
        "h": 18,
        "kind": "wood",
        "oneWay": true
      },
      {
        "x": 690,
        "y": 312,
        "w": 200,
        "h": 18,
        "kind": "stone",
        "oneWay": true
      },
      {
        "x": 1150,
        "y": 520,
        "w": 1770,
        "h": 280,
        "kind": "stone"
      },
      {
        "x": 1670,
        "y": 392,
        "w": 200,
        "h": 18,
        "kind": "wood",
        "oneWay": true
      },
      {
        "x": 1980,
        "y": 298,
        "w": 210,
        "h": 18,
        "kind": "stone",
        "oneWay": true
      },
      {
        "x": 2280,
        "y": 392,
        "w": 200,
        "h": 18,
        "kind": "wood",
        "oneWay": true
      },
      {
        "x": 3050,
        "y": 520,
        "w": 1540,
        "h": 280,
        "kind": "stone"
      },
      {
        "x": 3390,
        "y": 388,
        "w": 200,
        "h": 18,
        "kind": "stone",
        "oneWay": true
      },
      {
        "x": 3720,
        "y": 300,
        "w": 210,
        "h": 18,
        "kind": "wood",
        "oneWay": true
      }
    ],
    "props": [
      {
        "id": "st_lamp1",
        "kind": "lantern",
        "x": 260,
        "y": 400,
        "w": 24,
        "h": 120,
        "layer": "back"
      },
      {
        "id": "st_clock1",
        "kind": "clock",
        "x": 640,
        "y": 332,
        "w": 72,
        "h": 188,
        "layer": "back",
        "dialogueId": "inspect_station_clock"
      },
      {
        "id": "st_arch1",
        "kind": "ruinArch",
        "x": 1320,
        "y": 370,
        "w": 120,
        "h": 150,
        "layer": "back"
      },
      {
        "id": "st_lamp2",
        "kind": "lantern",
        "x": 2140,
        "y": 400,
        "w": 24,
        "h": 120,
        "layer": "back"
      },
      {
        "id": "st_bench",
        "kind": "cart",
        "x": 3150,
        "y": 462,
        "w": 108,
        "h": 58,
        "layer": "back"
      },
      {
        "id": "st_lamp3",
        "kind": "lantern",
        "x": 3650,
        "y": 400,
        "w": 24,
        "h": 120,
        "layer": "back"
      },
      {
        "id": "st_exit",
        "kind": "exitDoor",
        "x": 4410,
        "y": 402,
        "w": 66,
        "h": 118,
        "layer": "back",
        "locked": false,
        "opensToArea": "valley"
      },
      {
        "id": "st_ob_crush1_marker",
        "kind": "lantern",
        "x": 4008,
        "y": 400,
        "w": 24,
        "h": 120,
        "layer": "back"
      },
      {
        "id": "st_ob_pend1_marker",
        "kind": "lantern",
        "x": 2573,
        "y": 400,
        "w": 24,
        "h": 120,
        "layer": "back"
      },
      {
        "id": "st_ob_spike1_marker",
        "kind": "lantern",
        "x": 1398,
        "y": 400,
        "w": 24,
        "h": 120,
        "layer": "back"
      }
    ],
    "checkpoints": [
      {
        "id": "cp_station_1",
        "x": 1270,
        "y": 520
      },
      {
        "id": "cp_station_2",
        "x": 3150,
        "y": 520
      }
    ],
    "memories": [
      {
        "id": "mem_station_1",
        "areaId": "station",
        "x": 790,
        "y": 262,
        "kind": "object",
        "titleEn": "Punched 10:15 Ticket",
        "titleAr": "تذكرة الساعة 10:15",
        "textEn": "Bought for the evening train home. Never used because you stayed behind to finish one report.",
        "textAr": "اشتُريت لقطار العودة مساءً، لكنها لم تُستخدم لأنك بقيت تنهي آخر تقرير."
      },
      {
        "id": "mem_station_2",
        "areaId": "station",
        "x": 3825,
        "y": 250,
        "kind": "letter",
        "titleEn": "Missed Call Log",
        "titleAr": "سجل مكالمة فائتة",
        "textEn": "Incoming — 10:15 PM. Right beneath it, a text: \"We are outside in the car. Call when you finish.\"",
        "textAr": "مكالمة واردة — 10:15 مساءً. وأسفلها رسالة: «نحن في الخارج بالسيارة. اتصل حين تنتهي»."
      }
    ],
    "enemies": [
      {
        "id": "ste_1",
        "kind": "watcher",
        "x": 540,
        "y": 464,
        "patrolMinX": 380,
        "patrolMaxX": 740
      },
      {
        "id": "ste_2",
        "kind": "charger",
        "x": 1830,
        "y": 484,
        "patrolMinX": 1654,
        "patrolMaxX": 2110
      },
      {
        "id": "ste_3",
        "kind": "spitter",
        "x": 2330,
        "y": 464,
        "patrolMinX": 2130,
        "patrolMaxX": 2531
      },
      {
        "id": "ste_4",
        "kind": "watcher",
        "x": 3470,
        "y": 464,
        "patrolMinX": 3270,
        "patrolMaxX": 3710
      }
    ],
    "ghosts": [
      {
        "id": "ghost_love_station",
        "character": "love",
        "x": 2510,
        "y": 520,
        "triggerX": 2360,
        "dialogueId": "love_station",
        "disappearAfter": true,
        "pose": "idle"
      }
    ],
    "cutscenes": [
      {
        "id": "trig_scene_call",
        "cutsceneId": "scene_call",
        "triggerX": 1340
      }
    ],
    "obstacles": [
      {
        "id": "st_ob_crumb1",
        "kind": "crumbleBridge",
        "x": 1020,
        "y": 520,
        "w": 128,
        "h": 22
      },
      {
        "id": "st_ob_plat1",
        "kind": "movingPlatform",
        "x": 2920,
        "y": 458,
        "w": 118,
        "h": 20,
        "range": 104,
        "axis": "y",
        "period": 3.1,
        "phase": 0
      },
      {
        "id": "st_ob_crush1",
        "kind": "crusher",
        "y": 316,
        "w": 80,
        "h": 68,
        "range": 136,
        "period": 3.3,
        "phase": 0.35,
        "damage": 20,
        "x": 4080
      },
      {
        "id": "st_ob_pend1",
        "kind": "pendulum",
        "y": 232,
        "w": 72,
        "h": 254,
        "range": 0.72,
        "period": 2.7,
        "phase": 0.5,
        "damage": 18,
        "x": 2695
      },
      {
        "id": "st_ob_spike1",
        "kind": "spikes",
        "y": 494,
        "w": 96,
        "h": 28,
        "period": 3,
        "phase": 0.2,
        "damage": 14,
        "x": 1457
      }
    ]
  },
  "valley": {
    "id": "valley",
    "index": 4,
    "width": 7080,
    "height": 760,
    "spawnX": 110,
    "spawnY": 476,
    "nextArea": "swamp",
    "palette": {
      "skyTop": "#16141f",
      "skyBottom": "#2d2838",
      "fogColor": "rgba(182, 168, 198, 0.16)",
      "groundFill": "#1d1a24",
      "groundTop": "#4e4859",
      "accent": "#b0a2c7",
      "ambientTint": "rgba(22, 18, 28, 0.16)",
      "lightColor": "#dfd8f0"
    },
    "weather": "mist",
    "backdropImage": "/src/assets/images/bg_pale_valley_1797882539870.jpg",
    "musicTheme": "valley",
    "pitKillY": 840,
    "platforms": [
      {
        "x": 0,
        "y": 520,
        "w": 860,
        "h": 280,
        "kind": "stone"
      },
      {
        "x": 990,
        "y": 476,
        "w": 280,
        "h": 300,
        "kind": "ruin"
      },
      {
        "x": 1410,
        "y": 520,
        "w": 1720,
        "h": 280,
        "kind": "stone"
      },
      {
        "x": 1890,
        "y": 382,
        "w": 200,
        "h": 18,
        "kind": "stone",
        "oneWay": true
      },
      {
        "x": 2150,
        "y": 282,
        "w": 200,
        "h": 18,
        "kind": "stone",
        "oneWay": true
      },
      {
        "x": 2410,
        "y": 382,
        "w": 200,
        "h": 18,
        "kind": "stone",
        "oneWay": true
      },
      {
        "x": 3280,
        "y": 448,
        "w": 260,
        "h": 320,
        "kind": "ruin"
      },
      {
        "x": 3680,
        "y": 520,
        "w": 1620,
        "h": 280,
        "kind": "stone"
      },
      {
        "x": 4170,
        "y": 382,
        "w": 200,
        "h": 18,
        "kind": "stone",
        "oneWay": true
      },
      {
        "x": 4470,
        "y": 292,
        "w": 210,
        "h": 18,
        "kind": "stone",
        "oneWay": true
      },
      {
        "x": 5240,
        "y": 120,
        "w": 32,
        "h": 400,
        "kind": "gate",
        "puzzleGateId": "valley_rune_gate"
      },
      {
        "x": 5400,
        "y": 520,
        "w": 300,
        "h": 280,
        "kind": "bridge"
      },
      {
        "x": 5760,
        "y": 520,
        "w": 1320,
        "h": 280,
        "kind": "stone"
      },
      {
        "x": 6030,
        "y": 380,
        "w": 180,
        "h": 16,
        "kind": "stone",
        "oneWay": true
      },
      {
        "x": 6470,
        "y": 380,
        "w": 180,
        "h": 16,
        "kind": "stone",
        "oneWay": true
      },
      {
        "x": 5750,
        "y": 120,
        "w": 26,
        "h": 400,
        "kind": "gate",
        "bossGate": true
      }
    ],
    "props": [
      {
        "id": "v_stat1",
        "kind": "statue",
        "x": 560,
        "y": 400,
        "w": 56,
        "h": 120,
        "layer": "back"
      },
      {
        "id": "v_grave1",
        "kind": "grave",
        "x": 1080,
        "y": 430,
        "w": 34,
        "h": 46,
        "layer": "back"
      },
      {
        "id": "v_stat2",
        "kind": "statue",
        "x": 1980,
        "y": 400,
        "w": 56,
        "h": 120,
        "layer": "back"
      },
      {
        "id": "v_mir1",
        "kind": "mirror",
        "x": 2500,
        "y": 424,
        "w": 40,
        "h": 96,
        "layer": "back"
      },
      {
        "id": "v_stat3",
        "kind": "statue",
        "x": 3380,
        "y": 328,
        "w": 56,
        "h": 120,
        "layer": "back"
      },
      {
        "id": "v_arch1",
        "kind": "ruinArch",
        "x": 4360,
        "y": 370,
        "w": 120,
        "h": 150,
        "layer": "back"
      },
      {
        "id": "v_stat4",
        "kind": "statue",
        "x": 6000,
        "y": 400,
        "w": 56,
        "h": 120,
        "layer": "back"
      },
      {
        "id": "v_exit",
        "kind": "exitDoor",
        "x": 6900,
        "y": 402,
        "w": 66,
        "h": 118,
        "layer": "back",
        "locked": true,
        "opensToArea": "swamp"
      },
      {
        "id": "v_ob_pend2_marker",
        "kind": "torch",
        "x": 4818,
        "y": 456,
        "w": 20,
        "h": 64,
        "layer": "back"
      },
      {
        "id": "v_ob_crush1_marker",
        "kind": "torch",
        "x": 3878,
        "y": 456,
        "w": 20,
        "h": 64,
        "layer": "back"
      },
      {
        "id": "v_ob_spike1_marker",
        "kind": "torch",
        "x": 2718,
        "y": 456,
        "w": 20,
        "h": 64,
        "layer": "back"
      },
      {
        "id": "v_ob_pend1_marker",
        "kind": "torch",
        "x": 1603,
        "y": 456,
        "w": 20,
        "h": 64,
        "layer": "back"
      }
    ],
    "puzzleNodes": [
      {
        "id": "vl_r1",
        "kind": "rune",
        "x": 2250,
        "y": 282,
        "gateId": "valley_rune_gate",
        "hintEn": "Awaken Moon Rune",
        "hintAr": "أيقِظ رونة القمر",
        "hitToActivate": true
      },
      {
        "id": "vl_r2",
        "kind": "rune",
        "x": 4575,
        "y": 292,
        "gateId": "valley_rune_gate",
        "hintEn": "Awaken Moon Rune",
        "hintAr": "أيقِظ رونة القمر",
        "hitToActivate": true
      }
    ],
    "checkpoints": [
      {
        "id": "cp_valley_1",
        "x": 1480,
        "y": 520
      },
      {
        "id": "cp_valley_2",
        "x": 3740,
        "y": 520
      },
      {
        "id": "cp_valley_3",
        "x": 5540,
        "y": 520
      }
    ],
    "memories": [
      {
        "id": "mem_valley_1",
        "areaId": "valley",
        "x": 1130,
        "y": 424,
        "kind": "echo",
        "titleEn": "Deleted Draft Photo",
        "titleAr": "صورة محذوفة",
        "textEn": "A selfie beside friends that you deleted because you thought you looked too tired.",
        "textAr": "صورة مع الأصدقاء حذفتها لأنك شعرت أنك تبدو متعبًا أكثر منهم."
      },
      {
        "id": "mem_valley_2",
        "areaId": "valley",
        "x": 2510,
        "y": 332,
        "kind": "photo",
        "titleEn": "Half-Cut Portrait",
        "titleAr": "صورة مقصوصة النصف",
        "textEn": "You cropped yourself out of a family picture, keeping only the faces of the two people you loved.",
        "textAr": "قصصت نفسك من صورة العائلة، ولم تحتفظ إلا بوجهي من تحب."
      },
      {
        "id": "mem_valley_3",
        "areaId": "valley",
        "x": 4270,
        "y": 332,
        "kind": "object",
        "titleEn": "Karim’s Old Notebook",
        "titleAr": "دفتر كريم القديم",
        "textEn": "One line crossed out twice: \"Everyone else has it figured out. Why am I still stuck?\"",
        "textAr": "سطر مشطوب مرتين: «الجميع يعرف طريقه. لماذا أشعر أنني ما زلت عالقًا؟»"
      }
    ],
    "enemies": [
      {
        "id": "ve_1",
        "kind": "spitter",
        "x": 640,
        "y": 464,
        "patrolMinX": 420,
        "patrolMaxX": 810
      },
      {
        "id": "ve_2",
        "kind": "watcher",
        "x": 2040,
        "y": 464,
        "patrolMinX": 1889,
        "patrolMaxX": 2320
      },
      {
        "id": "ve_3",
        "kind": "fleer",
        "x": 2540,
        "y": 480,
        "patrolMinX": 2320,
        "patrolMaxX": 2676
      },
      {
        "id": "ve_4",
        "kind": "charger",
        "x": 4180,
        "y": 484,
        "patrolMinX": 4144,
        "patrolMaxX": 4480
      },
      {
        "id": "ve_5",
        "kind": "spitter",
        "x": 4620,
        "y": 464,
        "patrolMinX": 4420,
        "patrolMaxX": 4776
      },
      {
        "id": "ve_6",
        "kind": "watcher",
        "x": 5460,
        "y": 464,
        "patrolMinX": 5410,
        "patrolMaxX": 5660
      }
    ],
    "ghosts": [
      {
        "id": "ghost_love_valley",
        "character": "love",
        "x": 3400,
        "y": 448,
        "triggerX": 3240,
        "dialogueId": "love_valley",
        "disappearAfter": true,
        "pose": "sit"
      }
    ],
    "cutscenes": [
      {
        "id": "trig_scene_comparison",
        "cutsceneId": "scene_comparison",
        "triggerX": 4720
      }
    ],
    "obstacles": [
      {
        "id": "v_ob_plat1",
        "kind": "movingPlatform",
        "x": 865,
        "y": 468,
        "w": 118,
        "h": 20,
        "range": 86,
        "axis": "y",
        "period": 3.2,
        "phase": 0.1
      },
      {
        "id": "v_ob_crumb1",
        "kind": "crumbleBridge",
        "x": 3135,
        "y": 468,
        "w": 140,
        "h": 22
      },
      {
        "id": "v_ob_pend2",
        "kind": "pendulum",
        "y": 232,
        "w": 72,
        "h": 254,
        "range": 0.74,
        "period": 2.5,
        "phase": 0.6,
        "damage": 20,
        "x": 4940
      },
      {
        "id": "v_ob_crush1",
        "kind": "crusher",
        "y": 316,
        "w": 86,
        "h": 68,
        "range": 136,
        "period": 3,
        "phase": 0.2,
        "damage": 24,
        "x": 3947
      },
      {
        "id": "v_ob_spike1",
        "kind": "spikes",
        "y": 494,
        "w": 112,
        "h": 28,
        "period": 2.6,
        "phase": 0.4,
        "damage": 18,
        "x": 2774
      },
      {
        "id": "v_ob_pend1",
        "kind": "pendulum",
        "y": 230,
        "w": 74,
        "h": 256,
        "range": 0.78,
        "period": 2.4,
        "phase": 0,
        "damage": 20,
        "x": 1725
      }
    ],
    "boss": {
      "id": "envy",
      "spawnX": 6520,
      "spawnY": 382,
      "arenaMinX": 5790,
      "arenaMaxX": 6840,
      "triggerX": 5900,
      "maxHp": 460,
      "preDialogueId": "boss_envy_pre",
      "midDialogueId": "boss_envy_mid",
      "postDialogueId": "boss_envy_post"
    }
  },
  "swamp": {
    "id": "swamp",
    "index": 5,
    "width": 7130,
    "height": 760,
    "spawnX": 110,
    "spawnY": 476,
    "nextArea": "fortress",
    "waterLevelY": 562,
    "palette": {
      "skyTop": "#0d1310",
      "skyBottom": "#1c241e",
      "fogColor": "rgba(128, 148, 126, 0.16)",
      "groundFill": "#141a15",
      "groundTop": "#333d33",
      "accent": "#7f967b",
      "ambientTint": "rgba(12, 18, 13, 0.18)",
      "lightColor": "#c2d4bd"
    },
    "weather": "spores",
    "backdropImage": "/src/assets/images/bg_silent_swamp_1797882540254.jpg",
    "musicTheme": "swamp",
    "pitKillY": 840,
    "platforms": [
      {
        "x": 0,
        "y": 520,
        "w": 780,
        "h": 280,
        "kind": "ground"
      },
      {
        "x": 920,
        "y": 532,
        "w": 420,
        "h": 280,
        "kind": "wood"
      },
      {
        "x": 1480,
        "y": 520,
        "w": 1690,
        "h": 280,
        "kind": "ground"
      },
      {
        "x": 1920,
        "y": 392,
        "w": 200,
        "h": 18,
        "kind": "wood",
        "oneWay": true
      },
      {
        "x": 2200,
        "y": 298,
        "w": 210,
        "h": 18,
        "kind": "wood",
        "oneWay": true
      },
      {
        "x": 2480,
        "y": 392,
        "w": 200,
        "h": 18,
        "kind": "wood",
        "oneWay": true
      },
      {
        "x": 3310,
        "y": 528,
        "w": 420,
        "h": 280,
        "kind": "wood"
      },
      {
        "x": 3870,
        "y": 520,
        "w": 1520,
        "h": 280,
        "kind": "ground"
      },
      {
        "x": 4080,
        "y": 392,
        "w": 200,
        "h": 18,
        "kind": "wood",
        "oneWay": true
      },
      {
        "x": 4380,
        "y": 300,
        "w": 210,
        "h": 18,
        "kind": "wood",
        "oneWay": true
      },
      {
        "x": 5330,
        "y": 120,
        "w": 32,
        "h": 400,
        "kind": "gate",
        "puzzleGateId": "swamp_totems"
      },
      {
        "x": 5490,
        "y": 520,
        "w": 300,
        "h": 280,
        "kind": "bridge"
      },
      {
        "x": 5830,
        "y": 520,
        "w": 1300,
        "h": 280,
        "kind": "ground"
      },
      {
        "x": 6120,
        "y": 390,
        "w": 180,
        "h": 16,
        "kind": "wood",
        "oneWay": true
      },
      {
        "x": 6540,
        "y": 390,
        "w": 180,
        "h": 16,
        "kind": "wood",
        "oneWay": true
      },
      {
        "x": 5820,
        "y": 120,
        "w": 26,
        "h": 400,
        "kind": "gate",
        "bossGate": true
      }
    ],
    "props": [
      {
        "id": "s_reed1",
        "kind": "reeds",
        "x": 560,
        "y": 490,
        "w": 36,
        "h": 30,
        "layer": "front"
      },
      {
        "id": "s_tree1",
        "kind": "tree",
        "x": 1020,
        "y": 350,
        "w": 80,
        "h": 170,
        "layer": "back"
      },
      {
        "id": "s_reed2",
        "kind": "reeds",
        "x": 1580,
        "y": 490,
        "w": 36,
        "h": 30,
        "layer": "front"
      },
      {
        "id": "s_grave1",
        "kind": "grave",
        "x": 2290,
        "y": 474,
        "w": 34,
        "h": 46,
        "layer": "back"
      },
      {
        "id": "s_tree2",
        "kind": "tree",
        "x": 3390,
        "y": 350,
        "w": 80,
        "h": 170,
        "layer": "back"
      },
      {
        "id": "s_well1",
        "kind": "well",
        "x": 3990,
        "y": 462,
        "w": 68,
        "h": 58,
        "layer": "back"
      },
      {
        "id": "s_reed3",
        "kind": "reeds",
        "x": 5570,
        "y": 490,
        "w": 36,
        "h": 30,
        "layer": "front"
      },
      {
        "id": "s_exit",
        "kind": "exitDoor",
        "x": 6950,
        "y": 402,
        "w": 66,
        "h": 118,
        "layer": "back",
        "locked": true,
        "opensToArea": "fortress"
      },
      {
        "id": "sw_ob_spike2_marker",
        "kind": "torch",
        "x": 5018,
        "y": 456,
        "w": 20,
        "h": 64,
        "layer": "back"
      },
      {
        "id": "sw_ob_crush1_marker",
        "kind": "torch",
        "x": 4668,
        "y": 456,
        "w": 20,
        "h": 64,
        "layer": "back"
      },
      {
        "id": "sw_ob_pend1_marker",
        "kind": "torch",
        "x": 2778,
        "y": 456,
        "w": 20,
        "h": 64,
        "layer": "back"
      },
      {
        "id": "sw_ob_spike1_marker",
        "kind": "torch",
        "x": 1668,
        "y": 456,
        "w": 20,
        "h": 64,
        "layer": "back"
      }
    ],
    "puzzleNodes": [
      {
        "id": "sw_t1",
        "kind": "totem",
        "x": 1130,
        "y": 532,
        "gateId": "swamp_totems",
        "hintEn": "Cleanse Corruption Totem",
        "hintAr": "طهّر طوطم الفساد",
        "hitToActivate": true
      },
      {
        "id": "sw_t2",
        "kind": "totem",
        "x": 2305,
        "y": 298,
        "gateId": "swamp_totems",
        "hintEn": "Cleanse Corruption Totem",
        "hintAr": "طهّر طوطم الفساد",
        "hitToActivate": true
      },
      {
        "id": "sw_t3",
        "kind": "totem",
        "x": 4485,
        "y": 300,
        "gateId": "swamp_totems",
        "hintEn": "Cleanse Corruption Totem",
        "hintAr": "طهّر طوطم الفساد",
        "hitToActivate": true
      }
    ],
    "checkpoints": [
      {
        "id": "cp_swamp_1",
        "x": 1600,
        "y": 520
      },
      {
        "id": "cp_swamp_2",
        "x": 3990,
        "y": 520
      },
      {
        "id": "cp_swamp_3",
        "x": 5630,
        "y": 520
      }
    ],
    "memories": [
      {
        "id": "mem_swamp_1",
        "areaId": "swamp",
        "x": 2020,
        "y": 342,
        "kind": "letter",
        "titleEn": "Hospital Wristband",
        "titleAr": "سوار المستشفى",
        "textEn": "Plastic edges worn soft. Kept folded inside a jacket pocket instead of thrown away.",
        "textAr": "سوار بلاستيكي باهت، ظل مطويًا داخل جيب السترة بدل أن يُرمى."
      },
      {
        "id": "mem_swamp_2",
        "areaId": "swamp",
        "x": 3520,
        "y": 464,
        "kind": "echo",
        "titleEn": "Saved Voicemail (0:14)",
        "titleAr": "رسالة صوتية محفوظة (0:14)",
        "textEn": "\"Hey, I bought the tea you like. Just drive safe when you leave, okay?\"",
        "textAr": "«مرحبًا، اشتريت الشاي الذي تحبه. انتبه في الطريق حين تغادر، حسنًا؟»"
      },
      {
        "id": "mem_swamp_3",
        "areaId": "swamp",
        "x": 4180,
        "y": 342,
        "kind": "object",
        "titleEn": "Unanswered Messages",
        "titleAr": "رسائل بلا رد",
        "textEn": "Twelve texts from old friends asking if you were home. Every single one left unread.",
        "textAr": "اثنتا عشرة رسالة من أصدقاء قدامى يسألون عنك. جميعها بقيت بلا رد."
      }
    ],
    "enemies": [
      {
        "id": "se_1",
        "kind": "charger",
        "x": 560,
        "y": 484,
        "patrolMinX": 360,
        "patrolMaxX": 740
      },
      {
        "id": "se_2",
        "kind": "spitter",
        "x": 1180,
        "y": 470,
        "patrolMinX": 980,
        "patrolMaxX": 1300
      },
      {
        "id": "se_3",
        "kind": "sentinel",
        "x": 2110,
        "y": 458,
        "patrolMinX": 1924,
        "patrolMaxX": 2390
      },
      {
        "id": "se_4",
        "kind": "watcher",
        "x": 2670,
        "y": 464,
        "patrolMinX": 2470,
        "patrolMaxX": 2736
      },
      {
        "id": "se_5",
        "kind": "spitter",
        "x": 4210,
        "y": 464,
        "patrolMinX": 3990,
        "patrolMaxX": 4450
      },
      {
        "id": "se_6",
        "kind": "sentinel",
        "x": 4590,
        "y": 458,
        "patrolMinX": 4410,
        "patrolMaxX": 4626
      }
    ],
    "ghosts": [
      {
        "id": "ghost_love_swamp",
        "character": "love",
        "x": 5650,
        "y": 520,
        "triggerX": 5510,
        "dialogueId": "love_swamp",
        "disappearAfter": true,
        "pose": "idle"
      }
    ],
    "cutscenes": [
      {
        "id": "trig_scene_hospital_rain",
        "cutsceneId": "scene_hospital_rain",
        "triggerX": 3450
      }
    ],
    "obstacles": [
      {
        "id": "sw_ob_crumb1",
        "kind": "crumbleBridge",
        "x": 785,
        "y": 526,
        "w": 130,
        "h": 22
      },
      {
        "id": "sw_ob_plat1",
        "kind": "movingPlatform",
        "x": 3175,
        "y": 468,
        "w": 120,
        "h": 20,
        "range": 94,
        "axis": "y",
        "period": 3,
        "phase": 0
      },
      {
        "id": "sw_ob_spike2",
        "kind": "spikes",
        "y": 494,
        "w": 96,
        "h": 28,
        "period": 2.5,
        "phase": 0.7,
        "damage": 18,
        "x": 5072
      },
      {
        "id": "sw_ob_crush1",
        "kind": "crusher",
        "y": 316,
        "w": 84,
        "h": 68,
        "range": 136,
        "period": 2.9,
        "phase": 0.5,
        "damage": 24,
        "x": 4738
      },
      {
        "id": "sw_ob_pend1",
        "kind": "pendulum",
        "y": 232,
        "w": 74,
        "h": 254,
        "range": 0.76,
        "period": 2.6,
        "phase": 0.3,
        "damage": 20,
        "x": 2900
      },
      {
        "id": "sw_ob_spike1",
        "kind": "spikes",
        "y": 494,
        "w": 112,
        "h": 28,
        "period": 2.7,
        "phase": 0.15,
        "damage": 18,
        "x": 1719
      }
    ],
    "boss": {
      "id": "apathy",
      "spawnX": 6590,
      "spawnY": 412,
      "arenaMinX": 5860,
      "arenaMaxX": 6890,
      "triggerX": 5970,
      "maxHp": 520,
      "preDialogueId": "boss_apathy_pre",
      "midDialogueId": "boss_apathy_mid",
      "postDialogueId": "boss_apathy_post"
    }
  },
  "fortress": {
    "id": "fortress",
    "index": 6,
    "width": 7540,
    "height": 760,
    "spawnX": 110,
    "spawnY": 476,
    "nextArea": "rooftop",
    "palette": {
      "skyTop": "#160d0e",
      "skyBottom": "#2b1819",
      "fogColor": "rgba(182, 112, 102, 0.14)",
      "groundFill": "#1a1516",
      "groundTop": "#473638",
      "accent": "#b86259",
      "ambientTint": "rgba(26, 12, 12, 0.18)",
      "lightColor": "#ebb196"
    },
    "weather": "ash",
    "backdropImage": "/src/assets/images/bg_ashen_fortress_1797882539974.jpg",
    "musicTheme": "fortress",
    "pitKillY": 840,
    "platforms": [
      {
        "x": 0,
        "y": 520,
        "w": 940,
        "h": 280,
        "kind": "stone"
      },
      {
        "x": 450,
        "y": 392,
        "w": 200,
        "h": 18,
        "kind": "stone",
        "oneWay": true
      },
      {
        "x": 1080,
        "y": 520,
        "w": 1740,
        "h": 280,
        "kind": "stone"
      },
      {
        "x": 1550,
        "y": 392,
        "w": 210,
        "h": 18,
        "kind": "stone",
        "oneWay": true
      },
      {
        "x": 1850,
        "y": 290,
        "w": 210,
        "h": 18,
        "kind": "stone",
        "oneWay": true
      },
      {
        "x": 2150,
        "y": 392,
        "w": 200,
        "h": 18,
        "kind": "stone",
        "oneWay": true
      },
      {
        "x": 2980,
        "y": 472,
        "w": 320,
        "h": 300,
        "kind": "stone"
      },
      {
        "x": 3440,
        "y": 520,
        "w": 2180,
        "h": 280,
        "kind": "stone"
      },
      {
        "x": 3910,
        "y": 382,
        "w": 210,
        "h": 18,
        "kind": "stone",
        "oneWay": true
      },
      {
        "x": 4220,
        "y": 268,
        "w": 200,
        "h": 18,
        "kind": "stone",
        "oneWay": true
      },
      {
        "x": 4530,
        "y": 382,
        "w": 210,
        "h": 18,
        "kind": "stone",
        "oneWay": true
      },
      {
        "x": 5560,
        "y": 120,
        "w": 32,
        "h": 400,
        "kind": "gate",
        "puzzleGateId": "fortress_furnace"
      },
      {
        "x": 5730,
        "y": 520,
        "w": 320,
        "h": 280,
        "kind": "bridge"
      },
      {
        "x": 6100,
        "y": 520,
        "w": 1440,
        "h": 280,
        "kind": "stone"
      },
      {
        "x": 6390,
        "y": 380,
        "w": 180,
        "h": 16,
        "kind": "stone",
        "oneWay": true
      },
      {
        "x": 6850,
        "y": 380,
        "w": 180,
        "h": 16,
        "kind": "stone",
        "oneWay": true
      },
      {
        "x": 6090,
        "y": 120,
        "w": 26,
        "h": 400,
        "kind": "gate",
        "bossGate": true
      }
    ],
    "props": [
      {
        "id": "f_torch1",
        "kind": "torch",
        "x": 320,
        "y": 442,
        "w": 16,
        "h": 78,
        "layer": "back"
      },
      {
        "id": "f_banner1",
        "kind": "banner",
        "x": 580,
        "y": 160,
        "w": 34,
        "h": 110,
        "layer": "back"
      },
      {
        "id": "f_chain1",
        "kind": "chain",
        "x": 1140,
        "y": 0,
        "w": 8,
        "h": 310,
        "layer": "back"
      },
      {
        "id": "f_cage1",
        "kind": "cage",
        "x": 1760,
        "y": 170,
        "w": 42,
        "h": 66,
        "layer": "back"
      },
      {
        "id": "f_banner2",
        "kind": "banner",
        "x": 2240,
        "y": 150,
        "w": 34,
        "h": 110,
        "layer": "back"
      },
      {
        "id": "f_torch2",
        "kind": "torch",
        "x": 3100,
        "y": 394,
        "w": 16,
        "h": 78,
        "layer": "back"
      },
      {
        "id": "f_shrine1",
        "kind": "shrine",
        "x": 4290,
        "y": 200,
        "w": 54,
        "h": 68,
        "layer": "back"
      },
      {
        "id": "f_banner3",
        "kind": "banner",
        "x": 4720,
        "y": 160,
        "w": 34,
        "h": 110,
        "layer": "back"
      },
      {
        "id": "f_torch3",
        "kind": "torch",
        "x": 6260,
        "y": 442,
        "w": 16,
        "h": 78,
        "layer": "back"
      },
      {
        "id": "f_torch4",
        "kind": "torch",
        "x": 7100,
        "y": 442,
        "w": 16,
        "h": 78,
        "layer": "back"
      },
      {
        "id": "f_exit",
        "kind": "exitDoor",
        "x": 7360,
        "y": 402,
        "w": 66,
        "h": 118,
        "layer": "back",
        "locked": true,
        "opensToArea": "rooftop"
      },
      {
        "id": "ft_ob_crush2_marker",
        "kind": "torch",
        "x": 5218,
        "y": 456,
        "w": 20,
        "h": 64,
        "layer": "back"
      },
      {
        "id": "ft_ob_pend2_marker",
        "kind": "torch",
        "x": 4818,
        "y": 456,
        "w": 20,
        "h": 64,
        "layer": "back"
      },
      {
        "id": "ft_ob_spike1_marker",
        "kind": "torch",
        "x": 3638,
        "y": 456,
        "w": 20,
        "h": 64,
        "layer": "back"
      },
      {
        "id": "ft_ob_crush1_marker",
        "kind": "torch",
        "x": 2438,
        "y": 456,
        "w": 20,
        "h": 64,
        "layer": "back"
      },
      {
        "id": "ft_ob_pend1_marker",
        "kind": "torch",
        "x": 1288,
        "y": 456,
        "w": 20,
        "h": 64,
        "layer": "back"
      }
    ],
    "puzzleNodes": [
      {
        "id": "ft_b1",
        "kind": "brazier",
        "x": 550,
        "y": 392,
        "gateId": "fortress_furnace",
        "hintEn": "Ignite Furnace Seal",
        "hintAr": "أوقد ختم الموقد",
        "hitToActivate": true
      },
      {
        "id": "ft_b2",
        "kind": "brazier",
        "x": 1955,
        "y": 290,
        "gateId": "fortress_furnace",
        "hintEn": "Ignite Furnace Seal",
        "hintAr": "أوقد ختم الموقد",
        "hitToActivate": true
      },
      {
        "id": "ft_b3",
        "kind": "brazier",
        "x": 4635,
        "y": 382,
        "gateId": "fortress_furnace",
        "hintEn": "Ignite Furnace Seal",
        "hintAr": "أوقد ختم الموقد",
        "hitToActivate": true
      }
    ],
    "weaponPickups": [
      {
        "id": "wp_lantern_scythe",
        "weaponId": "lantern_scythe",
        "x": 4320,
        "y": 268,
        "dialogueId": "pickup_lantern_scythe"
      }
    ],
    "checkpoints": [
      {
        "id": "cp_fort_1",
        "x": 1170,
        "y": 520
      },
      {
        "id": "cp_fort_2",
        "x": 3500,
        "y": 520
      },
      {
        "id": "cp_fort_3",
        "x": 5880,
        "y": 520
      }
    ],
    "memories": [
      {
        "id": "mem_fort_1",
        "areaId": "fortress",
        "x": 2250,
        "y": 342,
        "kind": "object",
        "titleEn": "Shattered Keychain",
        "titleAr": "ميدالية مفاتيح مكسورة",
        "textEn": "Bent steel keys from the family car. Clenched so hard it left marks on your palms.",
        "textAr": "مفاتيح السيارة المعدنية مثنية، كأن يدًا قبضت عليها بقوة شديدة."
      },
      {
        "id": "mem_fort_2",
        "areaId": "fortress",
        "x": 4015,
        "y": 332,
        "kind": "letter",
        "titleEn": "Police Weather Note",
        "titleAr": "ملاحظة عن حالة الطقس",
        "textEn": "Heavy storm reported on the coastal bend at 10:25 PM. Zero visibility across both lanes.",
        "textAr": "عاصفة مطرية كثيفة عند المنعطف الساعة 10:25 مساءً. الرؤية شبه معدومة في المسارين."
      },
      {
        "id": "mem_fort_3",
        "areaId": "fortress",
        "x": 4720,
        "y": 344,
        "kind": "object",
        "titleEn": "Silver Locket",
        "titleAr": "قلادة فضية دافئة",
        "textEn": "Opens gently at last. Inside: a tiny photo of your mother smiling in the kitchen.",
        "textAr": "انفتحت أخيرًا. بداخلها صورة صغيرة لوالدتك وهي تبتسم في المطبخ."
      }
    ],
    "enemies": [
      {
        "id": "fe_1",
        "kind": "sentinel",
        "x": 680,
        "y": 458,
        "patrolMinX": 500,
        "patrolMaxX": 880
      },
      {
        "id": "fe_2",
        "kind": "charger",
        "x": 1660,
        "y": 484,
        "patrolMinX": 1574,
        "patrolMaxX": 1920
      },
      {
        "id": "fe_3",
        "kind": "spitter",
        "x": 2200,
        "y": 464,
        "patrolMinX": 1980,
        "patrolMaxX": 2396
      },
      {
        "id": "fe_4",
        "kind": "sentinel",
        "x": 3960,
        "y": 458,
        "patrolMinX": 3904,
        "patrolMaxX": 4220
      },
      {
        "id": "fe_5",
        "kind": "watcher",
        "x": 4480,
        "y": 464,
        "patrolMinX": 4300,
        "patrolMaxX": 4720
      },
      {
        "id": "fe_6",
        "kind": "sentinel",
        "x": 5120,
        "y": 458,
        "patrolMinX": 5104,
        "patrolMaxX": 5176
      }
    ],
    "ghosts": [
      {
        "id": "ghost_mother_fortress",
        "character": "mother",
        "x": 3200,
        "y": 472,
        "triggerX": 3030,
        "dialogueId": "mother_fortress",
        "disappearAfter": true,
        "pose": "reach"
      }
    ],
    "cutscenes": [
      {
        "id": "trig_scene_truth",
        "cutsceneId": "scene_truth",
        "triggerX": 5880
      }
    ],
    "obstacles": [
      {
        "id": "ft_ob_crumb1",
        "kind": "crumbleBridge",
        "x": 945,
        "y": 520,
        "w": 132,
        "h": 22
      },
      {
        "id": "ft_ob_plat1",
        "kind": "movingPlatform",
        "x": 2825,
        "y": 468,
        "w": 130,
        "h": 20,
        "range": 100,
        "axis": "x",
        "period": 3.1,
        "phase": 0
      },
      {
        "id": "ft_ob_crush2",
        "kind": "crusher",
        "y": 316,
        "w": 86,
        "h": 68,
        "range": 136,
        "period": 2.6,
        "phase": 0.15,
        "damage": 26,
        "x": 5287
      },
      {
        "id": "ft_ob_pend2",
        "kind": "pendulum",
        "y": 230,
        "w": 76,
        "h": 256,
        "range": 0.78,
        "period": 2.2,
        "phase": 0.55,
        "damage": 22,
        "x": 4940
      },
      {
        "id": "ft_ob_spike1",
        "kind": "spikes",
        "y": 494,
        "w": 112,
        "h": 28,
        "period": 2.4,
        "phase": 0.25,
        "damage": 20,
        "x": 3694
      },
      {
        "id": "ft_ob_crush1",
        "kind": "crusher",
        "y": 316,
        "w": 86,
        "h": 68,
        "range": 136,
        "period": 2.7,
        "phase": 0.4,
        "damage": 26,
        "x": 2507
      },
      {
        "id": "ft_ob_pend1",
        "kind": "pendulum",
        "y": 230,
        "w": 76,
        "h": 256,
        "range": 0.8,
        "period": 2.3,
        "phase": 0,
        "damage": 22,
        "x": 1410
      }
    ],
    "boss": {
      "id": "wrath",
      "spawnX": 6880,
      "spawnY": 378,
      "arenaMinX": 6130,
      "arenaMaxX": 7280,
      "triggerX": 6260,
      "maxHp": 600,
      "preDialogueId": "boss_wrath_pre",
      "midDialogueId": "boss_wrath_mid",
      "postDialogueId": "boss_wrath_post"
    }
  },
  "rooftop": {
    "id": "rooftop",
    "index": 7,
    "width": 3400,
    "height": 760,
    "spawnX": 110,
    "spawnY": 476,
    "nextArea": "void",
    "palette": {
      "skyTop": "#242b42",
      "skyBottom": "#6a5968",
      "fogColor": "rgba(235, 198, 174, 0.14)",
      "groundFill": "#1a1a24",
      "groundTop": "#564c5a",
      "accent": "#f0bc88",
      "ambientTint": "rgba(28, 20, 32, 0.08)",
      "lightColor": "#ffd6a4"
    },
    "weather": "mist",
    "backdropImage": "/src/assets/images/bg_dawn_rooftop_1797913622310.jpg",
    "musicTheme": "rooftop",
    "pitKillY": 840,
    "platforms": [
      {
        "x": 0,
        "y": 520,
        "w": 940,
        "h": 280,
        "kind": "stone"
      },
      {
        "x": 520,
        "y": 400,
        "w": 200,
        "h": 18,
        "kind": "stone",
        "oneWay": true
      },
      {
        "x": 1080,
        "y": 506,
        "w": 720,
        "h": 294,
        "kind": "stone"
      },
      {
        "x": 1270,
        "y": 382,
        "w": 210,
        "h": 18,
        "kind": "wood",
        "oneWay": true
      },
      {
        "x": 1580,
        "y": 286,
        "w": 200,
        "h": 18,
        "kind": "stone",
        "oneWay": true
      },
      {
        "x": 1940,
        "y": 520,
        "w": 620,
        "h": 280,
        "kind": "stone"
      },
      {
        "x": 2130,
        "y": 392,
        "w": 210,
        "h": 18,
        "kind": "wood",
        "oneWay": true
      },
      {
        "x": 2680,
        "y": 520,
        "w": 720,
        "h": 280,
        "kind": "stone"
      }
    ],
    "props": [
      {
        "id": "rt_lamp1",
        "kind": "lantern",
        "x": 280,
        "y": 400,
        "w": 24,
        "h": 120,
        "layer": "back"
      },
      {
        "id": "rt_shrine",
        "kind": "shrine",
        "x": 1650,
        "y": 218,
        "w": 54,
        "h": 68,
        "layer": "back"
      },
      {
        "id": "rt_mir",
        "kind": "mirror",
        "x": 2240,
        "y": 424,
        "w": 40,
        "h": 96,
        "layer": "back"
      },
      {
        "id": "rt_lamp2",
        "kind": "lantern",
        "x": 2940,
        "y": 400,
        "w": 24,
        "h": 120,
        "layer": "back"
      },
      {
        "id": "rt_exit",
        "kind": "whiteDoor",
        "x": 3220,
        "y": 370,
        "w": 86,
        "h": 150,
        "layer": "back",
        "locked": false,
        "opensToArea": "void"
      }
    ],
    "checkpoints": [
      {
        "id": "cp_rooftop_1",
        "x": 1200,
        "y": 506
      },
      {
        "id": "cp_rooftop_2",
        "x": 2740,
        "y": 520
      }
    ],
    "memories": [
      {
        "id": "mem_rooftop_1",
        "areaId": "rooftop",
        "x": 1680,
        "y": 236,
        "kind": "photo",
        "titleEn": "Early Bakery Scent",
        "titleAr": "رائحة الصباح المبكر",
        "textEn": "5:00 AM above the rooftops. The city sounds gentler before the rush starts.",
        "textAr": "الخامسة فجرًا فوق السطوح. تبدو المدينة أهدأ كثيرًا قبل أن يبدأ الضجيج."
      },
      {
        "id": "mem_rooftop_2",
        "areaId": "rooftop",
        "x": 2235,
        "y": 342,
        "kind": "echo",
        "titleEn": "Friend’s Voice Note",
        "titleAr": "رسالة صوتية من صديق",
        "textEn": "\"You do not have to explain a thing, Karim. Just come sit with us for an hour.\"",
        "textAr": "«لا حاجة لأن تشرح شيئًا يا كريم. تعال واجلس معنا ساعة واحدة فقط»."
      }
    ],
    "enemies": [],
    "ghosts": [
      {
        "id": "ghost_mother_rooftop",
        "character": "mother",
        "x": 2060,
        "y": 520,
        "triggerX": 1920,
        "dialogueId": "rooftop_moment",
        "disappearAfter": false,
        "pose": "idle"
      }
    ],
    "cutscenes": [
      {
        "id": "trig_scene_rooftop",
        "cutsceneId": "scene_rooftop",
        "triggerX": 2280
      }
    ],
    "obstacles": [
      {
        "id": "rt_ob_plat1",
        "kind": "movingPlatform",
        "x": 945,
        "y": 462,
        "w": 124,
        "h": 20,
        "range": 84,
        "axis": "y",
        "period": 3.8,
        "phase": 0
      },
      {
        "id": "rt_ob_plat2",
        "kind": "movingPlatform",
        "x": 1805,
        "y": 454,
        "w": 124,
        "h": 20,
        "range": 76,
        "axis": "y",
        "period": 3.6,
        "phase": 0.5
      }
    ]
  },
  "void": {
    "id": "void",
    "index": 8,
    "width": 4920,
    "height": 760,
    "spawnX": 110,
    "spawnY": 476,
    "nextArea": "ending",
    "palette": {
      "skyTop": "#030305",
      "skyBottom": "#0a0b10",
      "fogColor": "rgba(200, 210, 228, 0.08)",
      "groundFill": "#0e1017",
      "groundTop": "#3e4454",
      "accent": "#e2e6ed",
      "ambientTint": "rgba(0, 0, 0, 0.08)",
      "lightColor": "#f2f5fa"
    },
    "weather": "void",
    "backdropImage": "/src/assets/images/bg_last_void_1797883390666.jpg",
    "musicTheme": "void",
    "pitKillY": 840,
    "platforms": [
      {
        "x": 0,
        "y": 520,
        "w": 680,
        "h": 280,
        "kind": "void"
      },
      {
        "x": 800,
        "y": 520,
        "w": 460,
        "h": 280,
        "kind": "void"
      },
      {
        "x": 930,
        "y": 392,
        "w": 200,
        "h": 16,
        "kind": "stone",
        "oneWay": true
      },
      {
        "x": 1380,
        "y": 520,
        "w": 760,
        "h": 280,
        "kind": "void"
      },
      {
        "x": 1510,
        "y": 372,
        "w": 200,
        "h": 16,
        "kind": "stone",
        "oneWay": true
      },
      {
        "x": 2260,
        "y": 520,
        "w": 720,
        "h": 280,
        "kind": "void"
      },
      {
        "x": 2390,
        "y": 392,
        "w": 200,
        "h": 16,
        "kind": "stone",
        "oneWay": true
      },
      {
        "x": 2930,
        "y": 120,
        "w": 32,
        "h": 400,
        "kind": "gate",
        "puzzleGateId": "void_echoes"
      },
      {
        "x": 3080,
        "y": 520,
        "w": 1840,
        "h": 280,
        "kind": "void"
      },
      {
        "x": 3450,
        "y": 376,
        "w": 180,
        "h": 16,
        "kind": "stone",
        "oneWay": true
      },
      {
        "x": 3950,
        "y": 376,
        "w": 180,
        "h": 16,
        "kind": "stone",
        "oneWay": true
      },
      {
        "x": 3070,
        "y": 120,
        "w": 26,
        "h": 400,
        "kind": "gate",
        "bossGate": true
      }
    ],
    "props": [
      {
        "id": "vd_door1",
        "kind": "hangingDoor",
        "x": 380,
        "y": 200,
        "w": 54,
        "h": 98,
        "layer": "back"
      },
      {
        "id": "vd_mir1",
        "kind": "mirror",
        "x": 1120,
        "y": 410,
        "w": 42,
        "h": 110,
        "layer": "back"
      },
      {
        "id": "vd_door2",
        "kind": "hangingDoor",
        "x": 1700,
        "y": 150,
        "w": 54,
        "h": 98,
        "layer": "back"
      },
      {
        "id": "vd_mir2",
        "kind": "mirror",
        "x": 2520,
        "y": 410,
        "w": 42,
        "h": 110,
        "layer": "back"
      },
      {
        "id": "vd_white",
        "kind": "whiteDoor",
        "x": 4740,
        "y": 370,
        "w": 86,
        "h": 150,
        "layer": "back",
        "locked": true,
        "opensToArea": "ending"
      }
    ],
    "puzzleNodes": [
      {
        "id": "vd_m1",
        "kind": "mirror_pillar",
        "x": 1030,
        "y": 392,
        "gateId": "void_echoes",
        "hintEn": "Accept: Denial",
        "hintAr": "اقبَل: الإنكار"
      },
      {
        "id": "vd_m2",
        "kind": "mirror_pillar",
        "x": 1610,
        "y": 372,
        "gateId": "void_echoes",
        "hintEn": "Forgive: Regret",
        "hintAr": "سامِح: الندم"
      },
      {
        "id": "vd_m3",
        "kind": "mirror_pillar",
        "x": 2490,
        "y": 392,
        "gateId": "void_echoes",
        "hintEn": "Release: Grief",
        "hintAr": "حرّر: الحزن"
      }
    ],
    "checkpoints": [
      {
        "id": "cp_void_1",
        "x": 3010,
        "y": 520
      }
    ],
    "memories": [
      {
        "id": "mem_void_1",
        "areaId": "void",
        "x": 560,
        "y": 464,
        "kind": "echo",
        "titleEn": "Warm Jacket Sleeve",
        "titleAr": "كمّ معطف دافئ",
        "textEn": "Still carries the faint scent of home tea and dry morning air.",
        "textAr": "لا يزال يحمل رائحة الشاي الخفيفة وهواء الصباح الجاف."
      },
      {
        "id": "mem_void_2",
        "areaId": "void",
        "x": 1610,
        "y": 312,
        "kind": "echo",
        "titleEn": "Keys on the Table",
        "titleAr": "المفاتيح فوق الطاولة",
        "textEn": "The front door lock works from the inside. You were allowed to step out all along.",
        "textAr": "قفل الباب يفتح من الداخل. كان مسموحًا لك بالخروج طوال الوقت."
      },
      {
        "id": "mem_void_3",
        "areaId": "void",
        "x": 2490,
        "y": 332,
        "kind": "photo",
        "titleEn": "The Whole Family Photo",
        "titleAr": "الصورة العائلية كاملة",
        "textEn": "Taped back together carefully. Both women smiling beside a young man named Karim.",
        "textAr": "أُعيد لصق حوافها بعناية. امرأتان تبتسمان بجانب شاب اسمه كريم."
      }
    ],
    "enemies": [],
    "ghosts": [],
    "obstacles": [
      {
        "id": "vd_ob_plat1",
        "kind": "movingPlatform",
        "x": 680,
        "y": 472,
        "w": 112,
        "h": 20,
        "range": 74,
        "axis": "y",
        "period": 3.2,
        "phase": 0
      },
      {
        "id": "vd_ob_crumb1",
        "kind": "crumbleBridge",
        "x": 1260,
        "y": 520,
        "w": 118,
        "h": 22
      },
      {
        "id": "vd_ob_crumb2",
        "kind": "crumbleBridge",
        "x": 2140,
        "y": 520,
        "w": 118,
        "h": 22
      },
      {
        "id": "vd_ob_spike1",
        "kind": "spikes",
        "y": 494,
        "w": 96,
        "h": 28,
        "period": 2.4,
        "phase": 0.6,
        "damage": 20,
        "x": 2692
      },
      {
        "id": "vd_ob_pend1",
        "kind": "pendulum",
        "y": 230,
        "w": 74,
        "h": 256,
        "range": 0.76,
        "period": 2.3,
        "phase": 0.2,
        "damage": 22,
        "x": 1880
      }
    ],
    "boss": {
      "id": "despair",
      "spawnX": 4080,
      "spawnY": 356,
      "arenaMinX": 3120,
      "arenaMaxX": 4620,
      "triggerX": 3260,
      "maxHp": 720,
      "preDialogueId": "boss_despair_pre",
      "midDialogueId": "boss_despair_mid",
      "postDialogueId": "boss_despair_post"
    }
  },
  "ending": {
    "id": "ending",
    "index": 9,
    "width": 1400,
    "height": 720,
    "spawnX": 260,
    "spawnY": 476,
    "palette": {
      "skyTop": "#d7dce3",
      "skyBottom": "#f2f4f7",
      "fogColor": "rgba(255,255,255,0.28)",
      "groundFill": "#cfd6de",
      "groundTop": "#edf0f5",
      "accent": "#ffffff",
      "ambientTint": "rgba(255,255,255,0.1)",
      "lightColor": "#ffffff"
    },
    "weather": "none",
    "musicTheme": "ending",
    "pitKillY": 900,
    "platforms": [
      {
        "x": 0,
        "y": 520,
        "w": 1400,
        "h": 240,
        "kind": "stone"
      }
    ],
    "props": [
      {
        "id": "end_door",
        "kind": "whiteDoor",
        "x": 1120,
        "y": 370,
        "w": 96,
        "h": 150,
        "layer": "back",
        "locked": false
      }
    ],
    "checkpoints": [],
    "memories": [],
    "enemies": [],
    "ghosts": []
  }
};

export const ALL_MEMORIES = Object.values(AREAS).flatMap((area) =>
  area.memories.map((m) => ({ ...m, areaId: area.id }))
);

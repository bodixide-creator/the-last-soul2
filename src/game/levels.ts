import type { AreaDef, AreaId } from './types';

// Generated atmospheric backdrop URLs (Prologue now uses a fully modeled interactive 2D architectural room!)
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

const GROUND_Y = 520;

export const TOTAL_MEMORIES_COUNT = 24;

export const AREAS: Record<AreaId, AreaDef> = {
  // ==================== PROLOGUE: MODELED ARCHITECTURAL ROOM ====================
  prologue: {
    id: 'prologue',
    index: 0,
    width: 1280,
    height: 720,
    spawnX: 256,
    spawnY: GROUND_Y + 34 - 44,
    nextArea: 'woods',
    palette: {
      skyTop: '#0b0d12',
      skyBottom: '#151922',
      fogColor: 'rgba(130, 146, 170, 0.05)',
      groundFill: '#1d1613',
      groundTop: '#362a23',
      accent: '#b4c6dc',
      ambientTint: 'rgba(8, 10, 15, 0.08)',
      lightColor: '#d9ccb2',
    },
    weather: 'none',
    // No flat photo backdrop — rendered as a full layered architectural room model in engine.ts!
    musicTheme: 'prologue',
    pitKillY: 900,
    platforms: [
      { x: 0, y: GROUND_Y + 34, w: 1280, h: 170, kind: 'wood' },
      { x: 0, y: 0, w: 42, h: 720, kind: 'wall' },
      { x: 1238, y: 0, w: 42, h: 720, kind: 'wall' },
    ],
    props: [
      { id: 'rug1', kind: 'rug', x: 340, y: GROUND_Y + 30, w: 470, h: 14, layer: 'back' },
      { id: 'bed1', kind: 'bed', x: 64, y: GROUND_Y - 62, w: 224, h: 96, layer: 'back', dialogueId: 'inspect_bed' },
      { id: 'stand1', kind: 'nightstand', x: 294, y: GROUND_Y - 24, w: 50, h: 58, layer: 'back', dialogueId: 'inspect_nightstand' },
      { id: 'photos1', kind: 'photos', x: 118, y: 262, w: 92, h: 96, layer: 'back', dialogueId: 'inspect_photos' },
      { id: 'clock1', kind: 'clock', x: 368, y: GROUND_Y - 196, w: 86, h: 230, layer: 'back', dialogueId: 'inspect_clock' },
      { id: 'win1', kind: 'window', x: 516, y: 178, w: 204, h: 260, layer: 'back', dialogueId: 'inspect_window' },
      { id: 'sconce1', kind: 'torch', x: 472, y: 246, w: 20, h: 52, layer: 'back' },
      { id: 'sconce2', kind: 'torch', x: 742, y: 246, w: 20, h: 52, layer: 'back' },
      { id: 'portrait1', kind: 'portrait', x: 786, y: 228, w: 116, h: 148, layer: 'back', dialogueId: 'inspect_portrait' },
      { id: 'shelf1', kind: 'bookshelf', x: 938, y: GROUND_Y - 186, w: 118, h: 220, layer: 'back', dialogueId: 'inspect_bookshelf' },
      { id: 'door1', kind: 'exitDoor', x: 1094, y: GROUND_Y - 146, w: 112, h: 180, layer: 'back', locked: true, opensToArea: 'woods' },
    ],
    checkpoints: [],
    memories: [
      {
        id: 'mem_prologue_1',
        areaId: 'prologue',
        x: 185,
        y: GROUND_Y - 122,
        kind: 'photo',
        titleEn: 'Torn Calendar Corner',
        titleAr: 'طرفُ تقويم ممزّق',
        textEn: 'A single date circled in faded ink. Under it, one short line: "Call home before closing."',
        textAr: 'تاريخ واحد محاط بدائرة باهتة، وتحته سطر قصير: «اتصل بالبيت قبل الإغلاق».',
      },
    ],
    enemies: [],
    ghosts: [
      {
        id: 'ghost_prologue_mother',
        character: 'mother',
        x: 845,
        y: GROUND_Y + 34,
        triggerX: 600,
        dialogueId: 'prologue_mother',
        disappearAfter: true,
        pose: 'reach',
      },
    ],
    hasExitDoor: { x: 1094, y: GROUND_Y - 146, w: 112, h: 180 },
  },

  // ==================== 1. THE FORGOTTEN WOODS (DENIAL) ====================
  woods: {
    id: 'woods',
    index: 1,
    width: 6680,
    height: 760,
    spawnX: 120,
    spawnY: GROUND_Y - 44,
    nextArea: 'city',
    palette: {
      skyTop: '#0d1116',
      skyBottom: '#1c242c',
      fogColor: 'rgba(148, 168, 178, 0.14)',
      groundFill: '#121514',
      groundTop: '#313a34',
      accent: '#90a69c',
      ambientTint: 'rgba(12, 16, 18, 0.16)',
      lightColor: '#d9d4c2',
    },
    weather: 'mist',
    backdropImage: BACKDROP_PATHS.woods,
    musicTheme: 'woods',
    pitKillY: 840,
    platforms: [
      // Section A: Whispering Entry
      { x: 0, y: GROUND_Y, w: 760, h: 280, kind: 'ground' },
      { x: 880, y: GROUND_Y, w: 580, h: 280, kind: 'ground' },
      { x: 520, y: 416, w: 180, h: 18, kind: 'wood', oneWay: true },
      { x: 720, y: 330, w: 160, h: 18, kind: 'wood', oneWay: true },
      { x: 1100, y: 410, w: 170, h: 18, kind: 'stone', oneWay: true },
      // Section B: Mirror Hollow (Puzzle Brazier #1 & #2)
      { x: 1580, y: 486, w: 260, h: 290, kind: 'ruin' },
      { x: 1960, y: GROUND_Y, w: 1140, h: 280, kind: 'ground' },
      { x: 2040, y: 400, w: 180, h: 18, kind: 'wood', oneWay: true },
      { x: 2280, y: 300, w: 180, h: 18, kind: 'stone', oneWay: true },
      { x: 2560, y: 230, w: 190, h: 18, kind: 'stone', oneWay: true }, // Secret upper weapon shrine!
      { x: 2740, y: 390, w: 170, h: 18, kind: 'wood', oneWay: true },
      // Section C: Sunken Graveyard (Puzzle Brazier #3)
      { x: 3220, y: GROUND_Y, w: 1120, h: 280, kind: 'ground' },
      { x: 3360, y: 405, w: 170, h: 18, kind: 'stone', oneWay: true },
      { x: 3600, y: 318, w: 180, h: 18, kind: 'stone', oneWay: true },
      { x: 3860, y: 405, w: 170, h: 18, kind: 'stone', oneWay: true },
      // Puzzle Seal Gate blocking approach to Denial's Mirror Clearing
      { x: 4290, y: 120, w: 32, h: 400, kind: 'gate', puzzleGateId: 'woods_seal' },
      // Bridge to Boss Arena
      { x: 4460, y: GROUND_Y, w: 360, h: 280, kind: 'bridge' },
      // Boss Arena (expanded clearing)
      { x: 4860, y: GROUND_Y, w: 1820, h: 280, kind: 'ground' },
      { x: 5140, y: 392, w: 150, h: 16, kind: 'stone', oneWay: true },
      { x: 5560, y: 392, w: 150, h: 16, kind: 'stone', oneWay: true },
      { x: 5980, y: 364, w: 160, h: 16, kind: 'stone', oneWay: true },
      { x: 4850, y: 120, w: 26, h: 400, kind: 'gate', bossGate: true },
    ],
    props: [
      { id: 'w_tree1', kind: 'tree', x: 190, y: GROUND_Y - 190, w: 90, h: 190, layer: 'back' },
      { id: 'w_torch0', kind: 'torch', x: 310, y: GROUND_Y - 64, w: 20, h: 64, layer: 'back' },
      { id: 'w_grave1', kind: 'grave', x: 420, y: GROUND_Y - 46, w: 34, h: 46, layer: 'back' },
      { id: 'w_arch1', kind: 'ruinArch', x: 960, y: GROUND_Y - 150, w: 120, h: 150, layer: 'back' },
      { id: 'w_torch1', kind: 'torch', x: 1090, y: GROUND_Y - 64, w: 20, h: 64, layer: 'back' },
      { id: 'w_well1', kind: 'well', x: 1680, y: 486 - 58, w: 68, h: 58, layer: 'back' },
      { id: 'w_tree2', kind: 'tree', x: 2050, y: GROUND_Y - 190, w: 90, h: 190, layer: 'back' },
      { id: 'w_torch2', kind: 'torch', x: 2420, y: GROUND_Y - 64, w: 20, h: 64, layer: 'back' },
      { id: 'w_shrine1', kind: 'shrine', x: 2620, y: 230 - 68, w: 54, h: 68, layer: 'back' },
      { id: 'w_grave2', kind: 'grave', x: 3320, y: GROUND_Y - 46, w: 34, h: 46, layer: 'back' },
      { id: 'w_grave3', kind: 'grave', x: 3500, y: GROUND_Y - 42, w: 32, h: 42, layer: 'back' },
      { id: 'w_arch2', kind: 'ruinArch', x: 3740, y: GROUND_Y - 150, w: 120, h: 150, layer: 'back' },
      { id: 'w_torch3', kind: 'torch', x: 4240, y: GROUND_Y - 64, w: 20, h: 64, layer: 'back' },
      { id: 'w_tree3', kind: 'tree', x: 4540, y: GROUND_Y - 190, w: 90, h: 190, layer: 'back' },
      { id: 'w_mir1', kind: 'mirror', x: 5160, y: GROUND_Y - 78, w: 36, h: 78, layer: 'back' },
      { id: 'w_mir2', kind: 'mirror', x: 5680, y: GROUND_Y - 92, w: 42, h: 92, layer: 'back' },
      { id: 'w_torch4', kind: 'torch', x: 6320, y: GROUND_Y - 64, w: 20, h: 64, layer: 'back' },
      { id: 'w_exit', kind: 'exitDoor', x: 6460, y: GROUND_Y - 118, w: 66, h: 118, layer: 'back', locked: true, opensToArea: 'city' },
    ],
    puzzleNodes: [
      { id: 'wz_b1', kind: 'brazier', x: 1185, y: 410, gateId: 'woods_seal', hintEn: 'Light Soul Brazier', hintAr: 'أشعل مجمرة الروح', hitToActivate: true },
      { id: 'wz_b2', kind: 'brazier', x: 2820, y: 390, gateId: 'woods_seal', hintEn: 'Light Soul Brazier', hintAr: 'أشعل مجمرة الروح', hitToActivate: true },
      { id: 'wz_b3', kind: 'brazier', x: 3690, y: 318, gateId: 'woods_seal', hintEn: 'Light Soul Brazier', hintAr: 'أشعل مجمرة الروح', hitToActivate: true },
    ],
    weaponPickups: [
      { id: 'wp_mirror_shard', weaponId: 'mirror_shard', x: 2655, y: 230, dialogueId: 'pickup_mirror_shard' },
    ],
    checkpoints: [
      { id: 'cp_woods_1', x: 2010, y: GROUND_Y },
      { id: 'cp_woods_2', x: 3290, y: GROUND_Y },
      { id: 'cp_woods_3', x: 4680, y: GROUND_Y },
    ],
    memories: [
      {
        id: 'mem_woods_1',
        areaId: 'woods',
        x: 795,
        y: 282,
        kind: 'letter',
        titleEn: 'Old Movie Stub',
        titleAr: 'تذكرة سينما قديمة',
        textEn: 'Two tickets stapled together. On the back in her handwriting: "Next time, do not check your phone."',
        textAr: 'تذكرتان معًا، وعلى الظهر بخطها: «في المرة القادمة، لا تراقب هاتفك».',
      },
      {
        id: 'mem_woods_2',
        areaId: 'woods',
        x: 2370,
        y: 252,
        kind: 'echo',
        titleEn: 'Muted Laughter',
        titleAr: 'ضحكة مكتومة',
        textEn: 'For a second you hear a girl teasing someone for always arriving ten minutes late.',
        textAr: 'لثانية واحدة، سمعت ضحكة فتاة تمازح شخصًا لأنه يتأخر دائمًا عشر دقائق.',
      },
      {
        id: 'mem_woods_3',
        areaId: 'woods',
        x: 3945,
        y: 355,
        kind: 'object',
        titleEn: 'Cracked Pocket Mirror',
        titleAr: 'مرآة جيب متشقّقة',
        textEn: 'A hairline crack runs down the middle. Still, it looks like someone carried it for years.',
        textAr: 'شق رفيع يعبر منتصفها. ومع ذلك، يبدو أن أحدهم احتفظ بها سنوات.',
      },
      {
        id: 'mem_woods_4',
        areaId: 'woods',
        x: 2880,
        y: 256,
        kind: 'letter',
        titleEn: 'Coffee Shop Napkin',
        titleAr: 'منديل مقهى',
        textEn: 'Scribbled hastily: "You promised to take Sunday off." The paper is stained with dry rain.',
        textAr: 'مكتوب بعجلة: «وعدت أن تأخذ يوم الأحد إجازة». والورقة مبتلة بأثر مطر قديم.',
      },
    ],
    enemies: [
      { id: 'we_1', kind: 'watcher', x: 560, y: GROUND_Y - 56, patrolMinX: 430, patrolMaxX: 690 },
      { id: 'we_2', kind: 'fleer', x: 1120, y: GROUND_Y - 40, patrolMinX: 900, patrolMaxX: 1380 },
      { id: 'we_3', kind: 'charger', x: 2240, y: GROUND_Y - 36, patrolMinX: 2040, patrolMaxX: 2540 },
      { id: 'we_4', kind: 'watcher', x: 2820, y: GROUND_Y - 56, patrolMinX: 2660, patrolMaxX: 3020 },
      { id: 'we_5', kind: 'spitter', x: 3560, y: GROUND_Y - 56, patrolMinX: 3340, patrolMaxX: 3780 },
      { id: 'we_6', kind: 'charger', x: 4040, y: GROUND_Y - 36, patrolMinX: 3820, patrolMaxX: 4240 },
    ],
    ghosts: [
      {
        id: 'ghost_love_woods',
        character: 'love',
        x: 4580,
        y: GROUND_Y,
        triggerX: 4440,
        dialogueId: 'love_woods',
        disappearAfter: true,
        pose: 'idle',
      },
    ],
    cutscenes: [
      {
        id: 'trig_scene_woods_echo',
        cutsceneId: 'scene_woods_echo',
        triggerX: 2520,
      },
    ],
    obstacles: [
      { id: 'w_ob_plat1', kind: 'movingPlatform', x: 1460, y: 452, w: 112, h: 20, range: 110, axis: 'y', period: 3.4, phase: 0 },
      { id: 'w_ob_spike1', kind: 'spikes', x: 1240, y: GROUND_Y - 26, w: 96, h: 28, period: 3.2, phase: 0.2, damage: 14 },
      { id: 'w_ob_crumb1', kind: 'crumbleBridge', x: 3090, y: GROUND_Y, w: 126, h: 22 },
      { id: 'w_ob_pend1', kind: 'pendulum', x: 3560, y: 240, w: 72, h: 248, range: 0.72, period: 2.8, phase: 0, damage: 16 },
      { id: 'w_ob_spike2', kind: 'spikes', x: 3980, y: GROUND_Y - 26, w: 96, h: 28, period: 2.9, phase: 0.5, damage: 14 },
    ],
    boss: {
      id: 'denial',
      spawnX: 5620,
      spawnY: GROUND_Y - 138,
      arenaMinX: 4890,
      arenaMaxX: 6420,
      triggerX: 5000,
      maxHp: 340,
      preDialogueId: 'boss_denial_pre',
      midDialogueId: 'boss_denial_mid',
      postDialogueId: 'boss_denial_post',
    },
  },

  // ==================== 2. THE HOLLOW CITY (GREED) ====================
  city: {
    id: 'city',
    index: 2,
    width: 6000,
    height: 760,
    spawnX: 110,
    spawnY: GROUND_Y - 44,
    nextArea: 'station',
    palette: {
      skyTop: '#0e0e13',
      skyBottom: '#1c1d26',
      fogColor: 'rgba(155, 160, 175, 0.14)',
      groundFill: '#17171c',
      groundTop: '#3e3d47',
      accent: '#b8a57e',
      ambientTint: 'rgba(14, 14, 20, 0.16)',
      lightColor: '#d9c6a0',
    },
    weather: 'heavyRain',
    backdropImage: BACKDROP_PATHS.city,
    musicTheme: 'city',
    pitKillY: 840,
    platforms: [
      { x: 0, y: GROUND_Y, w: 980, h: 280, kind: 'stone' },
      { x: 460, y: 396, w: 190, h: 18, kind: 'wood', oneWay: true },
      { x: 700, y: 298, w: 180, h: 18, kind: 'stone', oneWay: true },
      { x: 1120, y: GROUND_Y, w: 1180, h: 280, kind: 'stone' },
      { x: 1300, y: 392, w: 180, h: 18, kind: 'wood', oneWay: true },
      { x: 1580, y: 292, w: 190, h: 18, kind: 'stone', oneWay: true },
      { x: 1880, y: 392, w: 180, h: 18, kind: 'wood', oneWay: true },
      // Vault & Bell Tower
      { x: 2440, y: 472, w: 320, h: 300, kind: 'ruin' },
      { x: 2900, y: GROUND_Y, w: 1220, h: 280, kind: 'stone' },
      { x: 3080, y: 382, w: 180, h: 18, kind: 'wood', oneWay: true },
      { x: 3340, y: 274, w: 200, h: 18, kind: 'stone', oneWay: true }, // Secret Bell Hammer vault!
      { x: 3640, y: 382, w: 180, h: 18, kind: 'wood', oneWay: true },
      { x: 4070, y: 120, w: 32, h: 400, kind: 'gate', puzzleGateId: 'city_gate' },
      // Market Bridge to Boss Arena
      { x: 4240, y: GROUND_Y, w: 340, h: 280, kind: 'bridge' },
      { x: 4620, y: GROUND_Y, w: 1380, h: 280, kind: 'stone' },
      { x: 4920, y: 386, w: 160, h: 16, kind: 'stone', oneWay: true },
      { x: 5380, y: 386, w: 160, h: 16, kind: 'stone', oneWay: true },
      { x: 4610, y: 120, w: 26, h: 400, kind: 'gate', bossGate: true },
    ],
    props: [
      { id: 'c_cart1', kind: 'cart', x: 290, y: GROUND_Y - 58, w: 108, h: 58, layer: 'back' },
      { id: 'c_well1', kind: 'well', x: 1180, y: GROUND_Y - 58, w: 68, h: 58, layer: 'back' },
      { id: 'c_cage1', kind: 'cage', x: 1520, y: 180, w: 42, h: 66, layer: 'back' },
      { id: 'c_arch1', kind: 'ruinArch', x: 1960, y: GROUND_Y - 150, w: 120, h: 150, layer: 'back' },
      { id: 'c_cart2', kind: 'cart', x: 2540, y: 472 - 58, w: 108, h: 58, layer: 'back' },
      { id: 'c_shrine1', kind: 'shrine', x: 3410, y: 274 - 68, w: 54, h: 68, layer: 'back' },
      { id: 'c_cage2', kind: 'cage', x: 3820, y: 160, w: 42, h: 66, layer: 'back' },
      { id: 'c_pill1', kind: 'pillar', x: 4900, y: GROUND_Y - 180, w: 30, h: 180, layer: 'back' },
      { id: 'c_pill2', kind: 'pillar', x: 5620, y: GROUND_Y - 180, w: 30, h: 180, layer: 'back' },
      { id: 'c_exit', kind: 'exitDoor', x: 5820, y: GROUND_Y - 118, w: 66, h: 118, layer: 'back', locked: true, opensToArea: 'station' },
    ],
    puzzleNodes: [
      { id: 'ct_l1', kind: 'lever', x: 1670, y: 292, gateId: 'city_gate', hintEn: 'Pull Iron Lever', hintAr: 'اسحب الرافعة الحديدية' },
      { id: 'ct_l2', kind: 'lever', x: 3730, y: 382, gateId: 'city_gate', hintEn: 'Pull Iron Lever', hintAr: 'اسحب الرافعة الحديدية' },
    ],
    weaponPickups: [
      { id: 'wp_bell_hammer', weaponId: 'bell_hammer', x: 3440, y: 274, dialogueId: 'pickup_bell_hammer' },
    ],
    checkpoints: [
      { id: 'cp_city_1', x: 1180, y: GROUND_Y },
      { id: 'cp_city_2', x: 2960, y: GROUND_Y },
      { id: 'cp_city_3', x: 4400, y: GROUND_Y },
    ],
    memories: [
      {
        id: 'mem_city_1',
        areaId: 'city',
        x: 790,
        y: 250,
        kind: 'object',
        titleEn: 'Mother’s Handwritten Note',
        titleAr: 'ملاحظة بخط الأم',
        textEn: 'Left under a teacup: "Eat something warm when you get back. I left the lamp on."',
        textAr: 'تُركت تحت كوب الشاي: «تناول شيئًا دافئًا حين تعود. تركت لك المصباح مضاءً».',
      },
      {
        id: 'mem_city_2',
        areaId: 'city',
        x: 1970,
        y: 342,
        kind: 'photo',
        titleEn: 'Overtime Timecard',
        titleAr: 'بطاقة عمل إضافي',
        textEn: 'Fourteen straight nights punched past midnight. Name printed in the corner: Karim.',
        textAr: 'أربع عشرة ليلة متتالية بعد منتصف الليل. والاسم المكتوب في الزاوية: كريم.',
      },
      {
        id: 'mem_city_3',
        areaId: 'city',
        x: 3170,
        y: 332,
        kind: 'letter',
        titleEn: 'Stacked Rent Receipts',
        titleAr: 'إيصالات إيجار متراكمة',
        textEn: 'Paid one month at a time, stamped PAID beside red debt reminders.',
        textAr: 'مدفوعة شهرًا بعد شهر، ومختومة بعبارة «مدفوع» بجانب تذكيرات الديون الحمراء.',
      },
    ],
    enemies: [
      { id: 'ce_1', kind: 'charger', x: 640, y: GROUND_Y - 36, patrolMinX: 460, patrolMaxX: 900 },
      { id: 'ce_2', kind: 'sentinel', x: 1460, y: GROUND_Y - 62, patrolMinX: 1280, patrolMaxX: 1700 },
      { id: 'ce_3', kind: 'spitter', x: 1980, y: GROUND_Y - 56, patrolMinX: 1760, patrolMaxX: 2220 },
      { id: 'ce_4', kind: 'watcher', x: 3180, y: GROUND_Y - 56, patrolMinX: 2980, patrolMaxX: 3420 },
      { id: 'ce_5', kind: 'sentinel', x: 3760, y: GROUND_Y - 62, patrolMinX: 3560, patrolMaxX: 3980 },
      { id: 'ce_6', kind: 'fleer', x: 4320, y: GROUND_Y - 40, patrolMinX: 4250, patrolMaxX: 4520 },
    ],
    ghosts: [
      {
        id: 'ghost_mother_city',
        character: 'mother',
        x: 2660,
        y: 472,
        triggerX: 2490,
        dialogueId: 'mother_city',
        disappearAfter: true,
        pose: 'idle',
      },
    ],
    cutscenes: [
      {
        id: 'trig_scene_mother_letter',
        cutsceneId: 'scene_mother_letter',
        triggerX: 3020,
      },
    ],
    obstacles: [
      { id: 'c_ob_crumb1', kind: 'crumbleBridge', x: 980, y: GROUND_Y, w: 136, h: 22 },
      { id: 'c_ob_spike1', kind: 'spikes', x: 1500, y: GROUND_Y - 26, w: 96, h: 28, period: 2.8, phase: 0, damage: 16 },
      { id: 'c_ob_pend1', kind: 'pendulum', x: 1840, y: 230, w: 74, h: 258, range: 0.78, period: 2.5, phase: 0.25, damage: 18 },
      { id: 'c_ob_plat1', kind: 'movingPlatform', x: 2290, y: 454, w: 120, h: 20, range: 110, axis: 'x', period: 3.6, phase: 0 },
      { id: 'c_ob_crush1', kind: 'crusher', x: 3420, y: 318, w: 84, h: 68, range: 134, period: 3.4, phase: 0.1, damage: 22 },
      { id: 'c_ob_spike2', kind: 'spikes', x: 3880, y: GROUND_Y - 26, w: 96, h: 28, period: 2.6, phase: 0.6, damage: 16 },
    ],
    boss: {
      id: 'greed',
      spawnX: 5400,
      spawnY: GROUND_Y - 120,
      arenaMinX: 4650,
      arenaMaxX: 5760,
      triggerX: 4760,
      maxHp: 420,
      preDialogueId: 'boss_greed_pre',
      midDialogueId: 'boss_greed_mid',
      postDialogueId: 'boss_greed_post',
    },
  },

  // ==================== 3. THE LAST STATION (MISSED CALL — STORY STAGE) ====================
  station: {
    id: 'station',
    index: 3,
    width: 3800,
    height: 760,
    spawnX: 110,
    spawnY: GROUND_Y - 44,
    nextArea: 'valley',
    palette: {
      skyTop: '#0b0e15',
      skyBottom: '#1c2432',
      fogColor: 'rgba(138, 160, 192, 0.14)',
      groundFill: '#151821',
      groundTop: '#3e4454',
      accent: '#d8aa6a',
      ambientTint: 'rgba(10, 14, 24, 0.16)',
      lightColor: '#f2cb8a',
    },
    weather: 'rain',
    backdropImage: BACKDROP_PATHS.station,
    musicTheme: 'station',
    pitKillY: 840,
    platforms: [
      { x: 0, y: GROUND_Y, w: 1020, h: 280, kind: 'stone' },
      { x: 420, y: 400, w: 190, h: 18, kind: 'wood', oneWay: true },
      { x: 700, y: 312, w: 180, h: 18, kind: 'stone', oneWay: true },
      { x: 1150, y: GROUND_Y, w: 1240, h: 280, kind: 'stone' },
      { x: 1420, y: 392, w: 200, h: 18, kind: 'wood', oneWay: true },
      { x: 1740, y: 298, w: 190, h: 18, kind: 'stone', oneWay: true },
      { x: 2040, y: 392, w: 180, h: 18, kind: 'wood', oneWay: true },
      { x: 2520, y: GROUND_Y, w: 1280, h: 280, kind: 'stone' },
      { x: 2860, y: 388, w: 200, h: 18, kind: 'stone', oneWay: true },
      { x: 3200, y: 300, w: 190, h: 18, kind: 'wood', oneWay: true },
    ],
    props: [
      { id: 'st_lamp1', kind: 'lantern', x: 260, y: GROUND_Y - 120, w: 24, h: 120, layer: 'back' },
      { id: 'st_clock1', kind: 'clock', x: 640, y: GROUND_Y - 188, w: 72, h: 188, layer: 'back', dialogueId: 'inspect_station_clock' },
      { id: 'st_arch1', kind: 'ruinArch', x: 1320, y: GROUND_Y - 150, w: 120, h: 150, layer: 'back' },
      { id: 'st_lamp2', kind: 'lantern', x: 1890, y: GROUND_Y - 120, w: 24, h: 120, layer: 'back' },
      { id: 'st_bench', kind: 'cart', x: 2620, y: GROUND_Y - 58, w: 108, h: 58, layer: 'back' },
      { id: 'st_lamp3', kind: 'lantern', x: 3120, y: GROUND_Y - 120, w: 24, h: 120, layer: 'back' },
      { id: 'st_exit', kind: 'exitDoor', x: 3620, y: GROUND_Y - 118, w: 66, h: 118, layer: 'back', locked: false, opensToArea: 'valley' },
    ],
    checkpoints: [
      { id: 'cp_station_1', x: 1240, y: GROUND_Y },
      { id: 'cp_station_2', x: 2620, y: GROUND_Y },
    ],
    memories: [
      {
        id: 'mem_station_1',
        areaId: 'station',
        x: 790,
        y: 262,
        kind: 'object',
        titleEn: 'Punched 10:15 Ticket',
        titleAr: 'تذكرة الساعة 10:15',
        textEn: 'Bought for the evening train home. Never used because you stayed behind to finish one report.',
        textAr: 'اشتُريت لقطار العودة مساءً، لكنها لم تُستخدم لأنك بقيت تنهي آخر تقرير.',
      },
      {
        id: 'mem_station_2',
        areaId: 'station',
        x: 3295,
        y: 250,
        kind: 'letter',
        titleEn: 'Missed Call Log',
        titleAr: 'سجل مكالمة فائتة',
        textEn: 'Incoming — 10:15 PM. Right beneath it, a text: "We are outside in the car. Call when you finish."',
        textAr: 'مكالمة واردة — 10:15 مساءً. وأسفلها رسالة: «نحن في الخارج بالسيارة. اتصل حين تنتهي».',
      },
    ],
    enemies: [
      { id: 'ste_1', kind: 'watcher', x: 540, y: GROUND_Y - 56, patrolMinX: 380, patrolMaxX: 740 },
      { id: 'ste_2', kind: 'charger', x: 1580, y: GROUND_Y - 36, patrolMinX: 1320, patrolMaxX: 1860 },
      { id: 'ste_3', kind: 'spitter', x: 2080, y: GROUND_Y - 56, patrolMinX: 1880, patrolMaxX: 2300 },
      { id: 'ste_4', kind: 'watcher', x: 2940, y: GROUND_Y - 56, patrolMinX: 2740, patrolMaxX: 3180 },
    ],
    ghosts: [
      {
        id: 'ghost_love_station',
        character: 'love',
        x: 2260,
        y: GROUND_Y,
        triggerX: 2110,
        dialogueId: 'love_station',
        disappearAfter: true,
        pose: 'idle',
      },
    ],
    cutscenes: [
      {
        id: 'trig_scene_call',
        cutsceneId: 'scene_call',
        triggerX: 1340,
      },
    ],
    obstacles: [
      { id: 'st_ob_crumb1', kind: 'crumbleBridge', x: 1020, y: GROUND_Y, w: 128, h: 22 },
      { id: 'st_ob_spike1', kind: 'spikes', x: 1680, y: GROUND_Y - 26, w: 96, h: 28, period: 3.0, phase: 0.2, damage: 14 },
      { id: 'st_ob_pend1', kind: 'pendulum', x: 1960, y: 235, w: 72, h: 252, range: 0.72, period: 2.7, phase: 0.5, damage: 18 },
      { id: 'st_ob_plat1', kind: 'movingPlatform', x: 2390, y: 458, w: 118, h: 20, range: 104, axis: 'y', period: 3.1, phase: 0 },
      { id: 'st_ob_crush1', kind: 'crusher', x: 2980, y: 318, w: 80, h: 66, range: 136, period: 3.3, phase: 0.35, damage: 20 },
    ],
  },

  // ==================== 4. THE PALE VALLEY (ENVY) ====================
  valley: {
    id: 'valley',
    index: 4,
    width: 6000,
    height: 760,
    spawnX: 110,
    spawnY: GROUND_Y - 44,
    nextArea: 'swamp',
    palette: {
      skyTop: '#16141f',
      skyBottom: '#2d2838',
      fogColor: 'rgba(182, 168, 198, 0.16)',
      groundFill: '#1d1a24',
      groundTop: '#4e4859',
      accent: '#b0a2c7',
      ambientTint: 'rgba(22, 18, 28, 0.16)',
      lightColor: '#dfd8f0',
    },
    weather: 'mist',
    backdropImage: BACKDROP_PATHS.valley,
    musicTheme: 'valley',
    pitKillY: 840,
    platforms: [
      { x: 0, y: GROUND_Y, w: 860, h: 280, kind: 'stone' },
      { x: 990, y: 476, w: 280, h: 300, kind: 'ruin' },
      { x: 1410, y: GROUND_Y, w: 1180, h: 280, kind: 'stone' },
      { x: 1620, y: 382, w: 180, h: 18, kind: 'stone', oneWay: true },
      { x: 1880, y: 282, w: 180, h: 18, kind: 'stone', oneWay: true },
      { x: 2140, y: 382, w: 180, h: 18, kind: 'stone', oneWay: true },
      { x: 2740, y: 448, w: 260, h: 320, kind: 'ruin' },
      { x: 3140, y: GROUND_Y, w: 1080, h: 280, kind: 'stone' },
      { x: 3380, y: 382, w: 180, h: 18, kind: 'stone', oneWay: true },
      { x: 3680, y: 292, w: 190, h: 18, kind: 'stone', oneWay: true },
      { x: 4160, y: 120, w: 32, h: 400, kind: 'gate', puzzleGateId: 'valley_rune_gate' },
      { x: 4320, y: GROUND_Y, w: 300, h: 280, kind: 'bridge' },
      { x: 4680, y: GROUND_Y, w: 1320, h: 280, kind: 'stone' },
      { x: 4960, y: 380, w: 160, h: 16, kind: 'stone', oneWay: true },
      { x: 5400, y: 380, w: 160, h: 16, kind: 'stone', oneWay: true },
      { x: 4670, y: 120, w: 26, h: 400, kind: 'gate', bossGate: true },
    ],
    props: [
      { id: 'v_stat1', kind: 'statue', x: 560, y: GROUND_Y - 120, w: 56, h: 120, layer: 'back' },
      { id: 'v_grave1', kind: 'grave', x: 1080, y: 476 - 46, w: 34, h: 46, layer: 'back' },
      { id: 'v_stat2', kind: 'statue', x: 1700, y: GROUND_Y - 120, w: 56, h: 120, layer: 'back' },
      { id: 'v_mir1', kind: 'mirror', x: 2220, y: GROUND_Y - 96, w: 40, h: 96, layer: 'back' },
      { id: 'v_stat3', kind: 'statue', x: 2840, y: 448 - 120, w: 56, h: 120, layer: 'back' },
      { id: 'v_arch1', kind: 'ruinArch', x: 3560, y: GROUND_Y - 150, w: 120, h: 150, layer: 'back' },
      { id: 'v_stat4', kind: 'statue', x: 4920, y: GROUND_Y - 120, w: 56, h: 120, layer: 'back' },
      { id: 'v_exit', kind: 'exitDoor', x: 5820, y: GROUND_Y - 118, w: 66, h: 118, layer: 'back', locked: true, opensToArea: 'swamp' },
    ],
    puzzleNodes: [
      { id: 'vl_r1', kind: 'rune', x: 1970, y: 282, gateId: 'valley_rune_gate', hintEn: 'Awaken Moon Rune', hintAr: 'أيقِظ رونة القمر', hitToActivate: true },
      { id: 'vl_r2', kind: 'rune', x: 3775, y: 292, gateId: 'valley_rune_gate', hintEn: 'Awaken Moon Rune', hintAr: 'أيقِظ رونة القمر', hitToActivate: true },
    ],
    checkpoints: [
      { id: 'cp_valley_1', x: 1480, y: GROUND_Y },
      { id: 'cp_valley_2', x: 3200, y: GROUND_Y },
      { id: 'cp_valley_3', x: 4460, y: GROUND_Y },
    ],
    memories: [
      {
        id: 'mem_valley_1',
        areaId: 'valley',
        x: 1130,
        y: 424,
        kind: 'echo',
        titleEn: 'Deleted Draft Photo',
        titleAr: 'صورة محذوفة',
        textEn: 'A selfie beside friends that you deleted because you thought you looked too tired.',
        textAr: 'صورة مع الأصدقاء حذفتها لأنك شعرت أنك تبدو متعبًا أكثر منهم.',
      },
      {
        id: 'mem_valley_2',
        areaId: 'valley',
        x: 2230,
        y: 332,
        kind: 'photo',
        titleEn: 'Half-Cut Portrait',
        titleAr: 'صورة مقصوصة النصف',
        textEn: 'You cropped yourself out of a family picture, keeping only the faces of the two people you loved.',
        textAr: 'قصصت نفسك من صورة العائلة، ولم تحتفظ إلا بوجهي من تحب.',
      },
      {
        id: 'mem_valley_3',
        areaId: 'valley',
        x: 3470,
        y: 332,
        kind: 'object',
        titleEn: 'Karim’s Old Notebook',
        titleAr: 'دفتر كريم القديم',
        textEn: 'One line crossed out twice: "Everyone else has it figured out. Why am I still stuck?"',
        textAr: 'سطر مشطوب مرتين: «الجميع يعرف طريقه. لماذا أشعر أنني ما زلت عالقًا؟»',
      },
    ],
    enemies: [
      { id: 've_1', kind: 'spitter', x: 640, y: GROUND_Y - 56, patrolMinX: 420, patrolMaxX: 810 },
      { id: 've_2', kind: 'watcher', x: 1760, y: GROUND_Y - 56, patrolMinX: 1520, patrolMaxX: 2040 },
      { id: 've_3', kind: 'fleer', x: 2260, y: GROUND_Y - 40, patrolMinX: 2040, patrolMaxX: 2520 },
      { id: 've_4', kind: 'charger', x: 3380, y: GROUND_Y - 36, patrolMinX: 3180, patrolMaxX: 3680 },
      { id: 've_5', kind: 'spitter', x: 3820, y: GROUND_Y - 56, patrolMinX: 3620, patrolMaxX: 4080 },
      { id: 've_6', kind: 'watcher', x: 4380, y: GROUND_Y - 56, patrolMinX: 4330, patrolMaxX: 4580 },
    ],
    ghosts: [
      {
        id: 'ghost_love_valley',
        character: 'love',
        x: 2860,
        y: 448,
        triggerX: 2700,
        dialogueId: 'love_valley',
        disappearAfter: true,
        pose: 'sit',
      },
    ],
    cutscenes: [
      {
        id: 'trig_scene_comparison',
        cutsceneId: 'scene_comparison',
        triggerX: 3920,
      },
    ],
    obstacles: [
      { id: 'v_ob_plat1', kind: 'movingPlatform', x: 865, y: 468, w: 118, h: 20, range: 86, axis: 'y', period: 3.2, phase: 0.1 },
      { id: 'v_ob_pend1', kind: 'pendulum', x: 1740, y: 230, w: 74, h: 256, range: 0.8, period: 2.4, phase: 0, damage: 20 },
      { id: 'v_ob_spike1', kind: 'spikes', x: 2080, y: GROUND_Y - 26, w: 128, h: 28, period: 2.6, phase: 0.4, damage: 18 },
      { id: 'v_ob_crumb1', kind: 'crumbleBridge', x: 2595, y: 468, w: 140, h: 22 },
      { id: 'v_ob_crush1', kind: 'crusher', x: 3510, y: 316, w: 86, h: 68, range: 136, period: 3.0, phase: 0.2, damage: 24 },
      { id: 'v_ob_pend2', kind: 'pendulum', x: 4440, y: 235, w: 72, h: 252, range: 0.74, period: 2.5, phase: 0.6, damage: 20 },
    ],
    boss: {
      id: 'envy',
      spawnX: 5440,
      spawnY: GROUND_Y - 138,
      arenaMinX: 4710,
      arenaMaxX: 5760,
      triggerX: 4820,
      maxHp: 460,
      preDialogueId: 'boss_envy_pre',
      midDialogueId: 'boss_envy_mid',
      postDialogueId: 'boss_envy_post',
    },
  },

  // ==================== 5. THE SILENT SWAMP (APATHY) ====================
  swamp: {
    id: 'swamp',
    index: 5,
    width: 6100,
    height: 760,
    spawnX: 110,
    spawnY: GROUND_Y - 44,
    nextArea: 'fortress',
    waterLevelY: 562,
    palette: {
      skyTop: '#0d1310',
      skyBottom: '#1c241e',
      fogColor: 'rgba(128, 148, 126, 0.16)',
      groundFill: '#141a15',
      groundTop: '#333d33',
      accent: '#7f967b',
      ambientTint: 'rgba(12, 18, 13, 0.18)',
      lightColor: '#c2d4bd',
    },
    weather: 'spores',
    backdropImage: BACKDROP_PATHS.swamp,
    musicTheme: 'swamp',
    pitKillY: 840,
    platforms: [
      { x: 0, y: GROUND_Y, w: 780, h: 280, kind: 'ground' },
      { x: 920, y: GROUND_Y + 12, w: 420, h: 280, kind: 'wood' },
      { x: 1480, y: GROUND_Y, w: 1160, h: 280, kind: 'ground' },
      { x: 1680, y: 392, w: 180, h: 18, kind: 'wood', oneWay: true },
      { x: 1960, y: 298, w: 190, h: 18, kind: 'wood', oneWay: true },
      { x: 2240, y: 392, w: 180, h: 18, kind: 'wood', oneWay: true },
      { x: 2780, y: GROUND_Y + 8, w: 420, h: 280, kind: 'wood' },
      { x: 3340, y: GROUND_Y, w: 1020, h: 280, kind: 'ground' },
      { x: 3560, y: 392, w: 180, h: 18, kind: 'wood', oneWay: true },
      { x: 3860, y: 300, w: 190, h: 18, kind: 'wood', oneWay: true },
      { x: 4300, y: 120, w: 32, h: 400, kind: 'gate', puzzleGateId: 'swamp_totems' },
      { x: 4460, y: GROUND_Y, w: 300, h: 280, kind: 'bridge' },
      { x: 4800, y: GROUND_Y, w: 1300, h: 280, kind: 'ground' },
      { x: 5100, y: 390, w: 160, h: 16, kind: 'wood', oneWay: true },
      { x: 5520, y: 390, w: 160, h: 16, kind: 'wood', oneWay: true },
      { x: 4790, y: 120, w: 26, h: 400, kind: 'gate', bossGate: true },
    ],
    props: [
      { id: 's_reed1', kind: 'reeds', x: 560, y: GROUND_Y - 30, w: 36, h: 30, layer: 'front' },
      { id: 's_tree1', kind: 'tree', x: 1020, y: GROUND_Y - 170, w: 80, h: 170, layer: 'back' },
      { id: 's_reed2', kind: 'reeds', x: 1580, y: GROUND_Y - 30, w: 36, h: 30, layer: 'front' },
      { id: 's_grave1', kind: 'grave', x: 2040, y: GROUND_Y - 46, w: 34, h: 46, layer: 'back' },
      { id: 's_tree2', kind: 'tree', x: 2860, y: GROUND_Y - 170, w: 80, h: 170, layer: 'back' },
      { id: 's_well1', kind: 'well', x: 3460, y: GROUND_Y - 58, w: 68, h: 58, layer: 'back' },
      { id: 's_reed3', kind: 'reeds', x: 4540, y: GROUND_Y - 30, w: 36, h: 30, layer: 'front' },
      { id: 's_exit', kind: 'exitDoor', x: 5920, y: GROUND_Y - 118, w: 66, h: 118, layer: 'back', locked: true, opensToArea: 'fortress' },
    ],
    puzzleNodes: [
      { id: 'sw_t1', kind: 'totem', x: 1130, y: GROUND_Y + 12, gateId: 'swamp_totems', hintEn: 'Cleanse Corruption Totem', hintAr: 'طهّر طوطم الفساد', hitToActivate: true },
      { id: 'sw_t2', kind: 'totem', x: 2055, y: 298, gateId: 'swamp_totems', hintEn: 'Cleanse Corruption Totem', hintAr: 'طهّر طوطم الفساد', hitToActivate: true },
      { id: 'sw_t3', kind: 'totem', x: 3955, y: 300, gateId: 'swamp_totems', hintEn: 'Cleanse Corruption Totem', hintAr: 'طهّر طوطم الفساد', hitToActivate: true },
    ],
    checkpoints: [
      { id: 'cp_swamp_1', x: 1560, y: GROUND_Y },
      { id: 'cp_swamp_2', x: 3410, y: GROUND_Y },
      { id: 'cp_swamp_3', x: 4600, y: GROUND_Y },
    ],
    memories: [
      {
        id: 'mem_swamp_1',
        areaId: 'swamp',
        x: 1770,
        y: 342,
        kind: 'letter',
        titleEn: 'Hospital Wristband',
        titleAr: 'سوار المستشفى',
        textEn: 'Plastic edges worn soft. Kept folded inside a jacket pocket instead of thrown away.',
        textAr: 'سوار بلاستيكي باهت، ظل مطويًا داخل جيب السترة بدل أن يُرمى.',
      },
      {
        id: 'mem_swamp_2',
        areaId: 'swamp',
        x: 2990,
        y: GROUND_Y - 56,
        kind: 'echo',
        titleEn: 'Saved Voicemail (0:14)',
        titleAr: 'رسالة صوتية محفوظة (0:14)',
        textEn: '"Hey, I bought the tea you like. Just drive safe when you leave, okay?"',
        textAr: '«مرحبًا، اشتريت الشاي الذي تحبه. انتبه في الطريق حين تغادر، حسنًا؟»',
      },
      {
        id: 'mem_swamp_3',
        areaId: 'swamp',
        x: 3650,
        y: 342,
        kind: 'object',
        titleEn: 'Unanswered Messages',
        titleAr: 'رسائل بلا رد',
        textEn: 'Twelve texts from old friends asking if you were home. Every single one left unread.',
        textAr: 'اثنتا عشرة رسالة من أصدقاء قدامى يسألون عنك. جميعها بقيت بلا رد.',
      },
    ],
    enemies: [
      { id: 'se_1', kind: 'charger', x: 560, y: GROUND_Y - 36, patrolMinX: 360, patrolMaxX: 740 },
      { id: 'se_2', kind: 'spitter', x: 1180, y: GROUND_Y - 50, patrolMinX: 980, patrolMaxX: 1300 },
      { id: 'se_3', kind: 'sentinel', x: 1860, y: GROUND_Y - 62, patrolMinX: 1620, patrolMaxX: 2140 },
      { id: 'se_4', kind: 'watcher', x: 2420, y: GROUND_Y - 56, patrolMinX: 2220, patrolMaxX: 2600 },
      { id: 'se_5', kind: 'spitter', x: 3680, y: GROUND_Y - 56, patrolMinX: 3460, patrolMaxX: 3920 },
      { id: 'se_6', kind: 'sentinel', x: 4060, y: GROUND_Y - 62, patrolMinX: 3880, patrolMaxX: 4260 },
    ],
    ghosts: [
      {
        id: 'ghost_love_swamp',
        character: 'love',
        x: 4620,
        y: GROUND_Y,
        triggerX: 4480,
        dialogueId: 'love_swamp',
        disappearAfter: true,
        pose: 'idle',
      },
    ],
    cutscenes: [
      {
        id: 'trig_scene_hospital_rain',
        cutsceneId: 'scene_hospital_rain',
        triggerX: 2920,
      },
    ],
    obstacles: [
      { id: 'sw_ob_crumb1', kind: 'crumbleBridge', x: 785, y: GROUND_Y + 6, w: 130, h: 22 },
      { id: 'sw_ob_spike1', kind: 'spikes', x: 1620, y: GROUND_Y - 26, w: 128, h: 28, period: 2.7, phase: 0.15, damage: 18 },
      { id: 'sw_ob_pend1', kind: 'pendulum', x: 2150, y: 235, w: 74, h: 254, range: 0.76, period: 2.6, phase: 0.3, damage: 20 },
      { id: 'sw_ob_plat1', kind: 'movingPlatform', x: 2645, y: 468, w: 120, h: 20, range: 94, axis: 'y', period: 3.0, phase: 0 },
      { id: 'sw_ob_crush1', kind: 'crusher', x: 3440, y: 316, w: 84, h: 68, range: 136, period: 2.9, phase: 0.5, damage: 24 },
      { id: 'sw_ob_spike2', kind: 'spikes', x: 4120, y: GROUND_Y - 26, w: 96, h: 28, period: 2.5, phase: 0.7, damage: 18 },
    ],
    boss: {
      id: 'apathy',
      spawnX: 5560,
      spawnY: GROUND_Y - 108,
      arenaMinX: 4830,
      arenaMaxX: 5860,
      triggerX: 4940,
      maxHp: 520,
      preDialogueId: 'boss_apathy_pre',
      midDialogueId: 'boss_apathy_mid',
      postDialogueId: 'boss_apathy_post',
    },
  },

  // ==================== 6. THE ASHEN FORTRESS (WRATH) ====================
  fortress: {
    id: 'fortress',
    index: 6,
    width: 6200,
    height: 760,
    spawnX: 110,
    spawnY: GROUND_Y - 44,
    nextArea: 'rooftop',
    palette: {
      skyTop: '#160d0e',
      skyBottom: '#2b1819',
      fogColor: 'rgba(182, 112, 102, 0.14)',
      groundFill: '#1a1516',
      groundTop: '#473638',
      accent: '#b86259',
      ambientTint: 'rgba(26, 12, 12, 0.18)',
      lightColor: '#ebb196',
    },
    weather: 'ash',
    backdropImage: BACKDROP_PATHS.fortress,
    musicTheme: 'fortress',
    pitKillY: 840,
    platforms: [
      { x: 0, y: GROUND_Y, w: 940, h: 280, kind: 'stone' },
      { x: 460, y: 392, w: 180, h: 18, kind: 'stone', oneWay: true },
      { x: 1080, y: GROUND_Y, w: 1200, h: 280, kind: 'stone' },
      { x: 1280, y: 392, w: 190, h: 18, kind: 'stone', oneWay: true },
      { x: 1580, y: 290, w: 190, h: 18, kind: 'stone', oneWay: true },
      { x: 1880, y: 392, w: 180, h: 18, kind: 'stone', oneWay: true },
      { x: 2440, y: 472, w: 320, h: 300, kind: 'stone' },
      { x: 2900, y: GROUND_Y, w: 1380, h: 280, kind: 'stone' },
      { x: 3120, y: 382, w: 190, h: 18, kind: 'stone', oneWay: true },
      { x: 3420, y: 268, w: 200, h: 18, kind: 'stone', oneWay: true }, // Secret Lantern Scythe chapel!
      { x: 3740, y: 382, w: 190, h: 18, kind: 'stone', oneWay: true },
      { x: 4220, y: 120, w: 32, h: 400, kind: 'gate', puzzleGateId: 'fortress_furnace' },
      { x: 4390, y: GROUND_Y, w: 320, h: 280, kind: 'bridge' },
      { x: 4760, y: GROUND_Y, w: 1440, h: 280, kind: 'stone' },
      { x: 5060, y: 380, w: 160, h: 16, kind: 'stone', oneWay: true },
      { x: 5520, y: 380, w: 160, h: 16, kind: 'stone', oneWay: true },
      { x: 4750, y: 120, w: 26, h: 400, kind: 'gate', bossGate: true },
    ],
    props: [
      { id: 'f_torch1', kind: 'torch', x: 320, y: GROUND_Y - 78, w: 16, h: 78, layer: 'back' },
      { id: 'f_banner1', kind: 'banner', x: 580, y: 160, w: 34, h: 110, layer: 'back' },
      { id: 'f_chain1', kind: 'chain', x: 1140, y: 0, w: 8, h: 310, layer: 'back' },
      { id: 'f_cage1', kind: 'cage', x: 1480, y: 170, w: 42, h: 66, layer: 'back' },
      { id: 'f_banner2', kind: 'banner', x: 1960, y: 150, w: 34, h: 110, layer: 'back' },
      { id: 'f_torch2', kind: 'torch', x: 2560, y: 472 - 78, w: 16, h: 78, layer: 'back' },
      { id: 'f_shrine1', kind: 'shrine', x: 3490, y: 268 - 68, w: 54, h: 68, layer: 'back' },
      { id: 'f_banner3', kind: 'banner', x: 3920, y: 160, w: 34, h: 110, layer: 'back' },
      { id: 'f_torch3', kind: 'torch', x: 4920, y: GROUND_Y - 78, w: 16, h: 78, layer: 'back' },
      { id: 'f_torch4', kind: 'torch', x: 5760, y: GROUND_Y - 78, w: 16, h: 78, layer: 'back' },
      { id: 'f_exit', kind: 'exitDoor', x: 6020, y: GROUND_Y - 118, w: 66, h: 118, layer: 'back', locked: true, opensToArea: 'rooftop' },
    ],
    puzzleNodes: [
      { id: 'ft_b1', kind: 'brazier', x: 550, y: 392, gateId: 'fortress_furnace', hintEn: 'Ignite Furnace Seal', hintAr: 'أوقد ختم الموقد', hitToActivate: true },
      { id: 'ft_b2', kind: 'brazier', x: 1675, y: 290, gateId: 'fortress_furnace', hintEn: 'Ignite Furnace Seal', hintAr: 'أوقد ختم الموقد', hitToActivate: true },
      { id: 'ft_b3', kind: 'brazier', x: 3835, y: 382, gateId: 'fortress_furnace', hintEn: 'Ignite Furnace Seal', hintAr: 'أوقد ختم الموقد', hitToActivate: true },
    ],
    weaponPickups: [
      { id: 'wp_lantern_scythe', weaponId: 'lantern_scythe', x: 3520, y: 268, dialogueId: 'pickup_lantern_scythe' },
    ],
    checkpoints: [
      { id: 'cp_fort_1', x: 1140, y: GROUND_Y },
      { id: 'cp_fort_2', x: 2960, y: GROUND_Y },
      { id: 'cp_fort_3', x: 4540, y: GROUND_Y },
    ],
    memories: [
      {
        id: 'mem_fort_1',
        areaId: 'fortress',
        x: 1970,
        y: 342,
        kind: 'object',
        titleEn: 'Shattered Keychain',
        titleAr: 'ميدالية مفاتيح مكسورة',
        textEn: 'Bent steel keys from the family car. Clenched so hard it left marks on your palms.',
        textAr: 'مفاتيح السيارة المعدنية مثنية، كأن يدًا قبضت عليها بقوة شديدة.',
      },
      {
        id: 'mem_fort_2',
        areaId: 'fortress',
        x: 3215,
        y: 332,
        kind: 'letter',
        titleEn: 'Police Weather Note',
        titleAr: 'ملاحظة عن حالة الطقس',
        textEn: 'Heavy storm reported on the coastal bend at 10:25 PM. Zero visibility across both lanes.',
        textAr: 'عاصفة مطرية كثيفة عند المنعطف الساعة 10:25 مساءً. الرؤية شبه معدومة في المسارين.',
      },
      {
        id: 'mem_fort_3',
        areaId: 'fortress',
        x: 3920,
        y: 344,
        kind: 'object',
        titleEn: 'Silver Locket',
        titleAr: 'قلادة فضية دافئة',
        textEn: 'Opens gently at last. Inside: a tiny photo of your mother smiling in the kitchen.',
        textAr: 'انفتحت أخيرًا. بداخلها صورة صغيرة لوالدتك وهي تبتسم في المطبخ.',
      },
    ],
    enemies: [
      { id: 'fe_1', kind: 'sentinel', x: 680, y: GROUND_Y - 62, patrolMinX: 500, patrolMaxX: 880 },
      { id: 'fe_2', kind: 'charger', x: 1380, y: GROUND_Y - 36, patrolMinX: 1180, patrolMaxX: 1640 },
      { id: 'fe_3', kind: 'spitter', x: 1920, y: GROUND_Y - 56, patrolMinX: 1700, patrolMaxX: 2180 },
      { id: 'fe_4', kind: 'sentinel', x: 3160, y: GROUND_Y - 62, patrolMinX: 2980, patrolMaxX: 3420 },
      { id: 'fe_5', kind: 'watcher', x: 3680, y: GROUND_Y - 56, patrolMinX: 3500, patrolMaxX: 3920 },
      { id: 'fe_6', kind: 'sentinel', x: 4040, y: GROUND_Y - 62, patrolMinX: 3860, patrolMaxX: 4180 },
    ],
    ghosts: [
      {
        id: 'ghost_mother_fortress',
        character: 'mother',
        x: 2660,
        y: 472,
        triggerX: 2490,
        dialogueId: 'mother_fortress',
        disappearAfter: true,
        pose: 'reach',
      },
    ],
    cutscenes: [
      {
        id: 'trig_scene_truth',
        cutsceneId: 'scene_truth',
        triggerX: 4540,
      },
    ],
    obstacles: [
      { id: 'ft_ob_crumb1', kind: 'crumbleBridge', x: 945, y: GROUND_Y, w: 132, h: 22 },
      { id: 'ft_ob_pend1', kind: 'pendulum', x: 1480, y: 230, w: 76, h: 258, range: 0.82, period: 2.3, phase: 0, damage: 22 },
      { id: 'ft_ob_crush1', kind: 'crusher', x: 1790, y: 316, w: 86, h: 68, range: 136, period: 2.7, phase: 0.4, damage: 26 },
      { id: 'ft_ob_plat1', kind: 'movingPlatform', x: 2285, y: 468, w: 130, h: 20, range: 100, axis: 'x', period: 3.1, phase: 0 },
      { id: 'ft_ob_spike1', kind: 'spikes', x: 3240, y: GROUND_Y - 26, w: 128, h: 28, period: 2.4, phase: 0.25, damage: 20 },
      { id: 'ft_ob_pend2', kind: 'pendulum', x: 3640, y: 230, w: 76, h: 258, range: 0.8, period: 2.2, phase: 0.55, damage: 22 },
      { id: 'ft_ob_crush2', kind: 'crusher', x: 3980, y: 316, w: 86, h: 68, range: 136, period: 2.6, phase: 0.15, damage: 26 },
    ],
    boss: {
      id: 'wrath',
      spawnX: 5540,
      spawnY: GROUND_Y - 142,
      arenaMinX: 4790,
      arenaMaxX: 5940,
      triggerX: 4920,
      maxHp: 600,
      preDialogueId: 'boss_wrath_pre',
      midDialogueId: 'boss_wrath_mid',
      postDialogueId: 'boss_wrath_post',
    },
  },

  // ==================== 7. ABOVE THE NOISE — DAWN ROOFTOP (STORY STAGE) ====================
  rooftop: {
    id: 'rooftop',
    index: 7,
    width: 3400,
    height: 760,
    spawnX: 110,
    spawnY: GROUND_Y - 44,
    nextArea: 'void',
    palette: {
      skyTop: '#242b42',
      skyBottom: '#6a5968',
      fogColor: 'rgba(235, 198, 174, 0.14)',
      groundFill: '#1a1a24',
      groundTop: '#564c5a',
      accent: '#f0bc88',
      ambientTint: 'rgba(28, 20, 32, 0.08)',
      lightColor: '#ffd6a4',
    },
    weather: 'mist',
    backdropImage: BACKDROP_PATHS.rooftop,
    musicTheme: 'rooftop',
    pitKillY: 840,
    platforms: [
      { x: 0, y: GROUND_Y, w: 940, h: 280, kind: 'stone' },
      { x: 520, y: 400, w: 200, h: 18, kind: 'stone', oneWay: true },
      { x: 1080, y: GROUND_Y - 14, w: 720, h: 294, kind: 'stone' },
      { x: 1280, y: 382, w: 190, h: 18, kind: 'wood', oneWay: true },
      { x: 1580, y: 286, w: 200, h: 18, kind: 'stone', oneWay: true },
      { x: 1940, y: GROUND_Y, w: 620, h: 280, kind: 'stone' },
      { x: 2140, y: 392, w: 190, h: 18, kind: 'wood', oneWay: true },
      { x: 2680, y: GROUND_Y, w: 720, h: 280, kind: 'stone' },
    ],
    props: [
      { id: 'rt_lamp1', kind: 'lantern', x: 280, y: GROUND_Y - 120, w: 24, h: 120, layer: 'back' },
      { id: 'rt_shrine', kind: 'shrine', x: 1650, y: 286 - 68, w: 54, h: 68, layer: 'back' },
      { id: 'rt_mir', kind: 'mirror', x: 2240, y: GROUND_Y - 96, w: 40, h: 96, layer: 'back' },
      { id: 'rt_lamp2', kind: 'lantern', x: 2940, y: GROUND_Y - 120, w: 24, h: 120, layer: 'back' },
      { id: 'rt_exit', kind: 'whiteDoor', x: 3220, y: GROUND_Y - 150, w: 86, h: 150, layer: 'back', locked: false, opensToArea: 'void' },
    ],
    checkpoints: [
      { id: 'cp_rooftop_1', x: 1160, y: GROUND_Y - 14 },
      { id: 'cp_rooftop_2', x: 2740, y: GROUND_Y },
    ],
    memories: [
      {
        id: 'mem_rooftop_1',
        areaId: 'rooftop',
        x: 1680,
        y: 236,
        kind: 'photo',
        titleEn: 'Early Bakery Scent',
        titleAr: 'رائحة الصباح المبكر',
        textEn: '5:00 AM above the rooftops. The city sounds gentler before the rush starts.',
        textAr: 'الخامسة فجرًا فوق السطوح. تبدو المدينة أهدأ كثيرًا قبل أن يبدأ الضجيج.',
      },
      {
        id: 'mem_rooftop_2',
        areaId: 'rooftop',
        x: 2235,
        y: 342,
        kind: 'echo',
        titleEn: 'Friend’s Voice Note',
        titleAr: 'رسالة صوتية من صديق',
        textEn: '"You do not have to explain a thing, Karim. Just come sit with us for an hour."',
        textAr: '«لا حاجة لأن تشرح شيئًا يا كريم. تعال واجلس معنا ساعة واحدة فقط».',
      },
    ],
    enemies: [],
    ghosts: [
      {
        id: 'ghost_mother_rooftop',
        character: 'mother',
        x: 2060,
        y: GROUND_Y,
        triggerX: 1920,
        dialogueId: 'rooftop_moment',
        disappearAfter: false,
        pose: 'idle',
      },
    ],
    cutscenes: [
      {
        id: 'trig_scene_rooftop',
        cutsceneId: 'scene_rooftop',
        triggerX: 2280,
      },
    ],
    obstacles: [
      { id: 'rt_ob_plat1', kind: 'movingPlatform', x: 945, y: 462, w: 124, h: 20, range: 84, axis: 'y', period: 3.8, phase: 0 },
      { id: 'rt_ob_plat2', kind: 'movingPlatform', x: 1805, y: 454, w: 124, h: 20, range: 76, axis: 'y', period: 3.6, phase: 0.5 },
    ],
  },

  // ==================== 8. THE LAST VOID (DESPAIR) ====================
  void: {
    id: 'void',
    index: 8,
    width: 4400,
    height: 760,
    spawnX: 110,
    spawnY: GROUND_Y - 44,
    nextArea: 'ending',
    palette: {
      skyTop: '#030305',
      skyBottom: '#0a0b10',
      fogColor: 'rgba(200, 210, 228, 0.08)',
      groundFill: '#0e1017',
      groundTop: '#3e4454',
      accent: '#e2e6ed',
      ambientTint: 'rgba(0, 0, 0, 0.08)',
      lightColor: '#f2f5fa',
    },
    weather: 'void',
    backdropImage: BACKDROP_PATHS.void,
    musicTheme: 'void',
    pitKillY: 840,
    platforms: [
      { x: 0, y: GROUND_Y, w: 680, h: 280, kind: 'void' },
      { x: 800, y: GROUND_Y, w: 460, h: 280, kind: 'void' },
      { x: 940, y: 392, w: 180, h: 16, kind: 'stone', oneWay: true },
      { x: 1380, y: GROUND_Y, w: 480, h: 280, kind: 'void' },
      { x: 1520, y: 372, w: 180, h: 16, kind: 'stone', oneWay: true },
      { x: 1980, y: GROUND_Y, w: 480, h: 280, kind: 'void' },
      { x: 2120, y: 392, w: 180, h: 16, kind: 'stone', oneWay: true },
      { x: 2410, y: 120, w: 32, h: 400, kind: 'gate', puzzleGateId: 'void_echoes' },
      // Final Arena of Acceptance
      { x: 2560, y: GROUND_Y, w: 1840, h: 280, kind: 'void' },
      { x: 2940, y: 376, w: 160, h: 16, kind: 'stone', oneWay: true },
      { x: 3440, y: 376, w: 160, h: 16, kind: 'stone', oneWay: true },
      { x: 2550, y: 120, w: 26, h: 400, kind: 'gate', bossGate: true },
    ],
    props: [
      { id: 'vd_door1', kind: 'hangingDoor', x: 380, y: 200, w: 54, h: 98, layer: 'back' },
      { id: 'vd_mir1', kind: 'mirror', x: 1120, y: GROUND_Y - 110, w: 42, h: 110, layer: 'back' },
      { id: 'vd_door2', kind: 'hangingDoor', x: 1700, y: 150, w: 54, h: 98, layer: 'back' },
      { id: 'vd_mir2', kind: 'mirror', x: 2240, y: GROUND_Y - 110, w: 42, h: 110, layer: 'back' },
      { id: 'vd_white', kind: 'whiteDoor', x: 4220, y: GROUND_Y - 150, w: 86, h: 150, layer: 'back', locked: true, opensToArea: 'ending' },
    ],
    puzzleNodes: [
      { id: 'vd_m1', kind: 'mirror_pillar', x: 1030, y: 392, gateId: 'void_echoes', hintEn: 'Accept: Denial', hintAr: 'اقبَل: الإنكار' },
      { id: 'vd_m2', kind: 'mirror_pillar', x: 1610, y: 372, gateId: 'void_echoes', hintEn: 'Forgive: Regret', hintAr: 'سامِح: الندم' },
      { id: 'vd_m3', kind: 'mirror_pillar', x: 2210, y: 392, gateId: 'void_echoes', hintEn: 'Release: Grief', hintAr: 'حرّر: الحزن' },
    ],
    checkpoints: [
      { id: 'cp_void_1', x: 2490, y: GROUND_Y },
    ],
    memories: [
      {
        id: 'mem_void_1',
        areaId: 'void',
        x: 560,
        y: GROUND_Y - 56,
        kind: 'echo',
        titleEn: 'Warm Jacket Sleeve',
        titleAr: 'كمّ معطف دافئ',
        textEn: 'Still carries the faint scent of home tea and dry morning air.',
        textAr: 'لا يزال يحمل رائحة الشاي الخفيفة وهواء الصباح الجاف.',
      },
      {
        id: 'mem_void_2',
        areaId: 'void',
        x: 1610,
        y: 312,
        kind: 'echo',
        titleEn: 'Keys on the Table',
        titleAr: 'المفاتيح فوق الطاولة',
        textEn: 'The front door lock works from the inside. You were allowed to step out all along.',
        textAr: 'قفل الباب يفتح من الداخل. كان مسموحًا لك بالخروج طوال الوقت.',
      },
      {
        id: 'mem_void_3',
        areaId: 'void',
        x: 2210,
        y: 332,
        kind: 'photo',
        titleEn: 'The Whole Family Photo',
        titleAr: 'الصورة العائلية كاملة',
        textEn: 'Taped back together carefully. Both women smiling beside a young man named Karim.',
        textAr: 'أُعيد لصق حوافها بعناية. امرأتان تبتسمان بجانب شاب اسمه كريم.',
      },
    ],
    enemies: [],
    ghosts: [],
    obstacles: [
      { id: 'vd_ob_plat1', kind: 'movingPlatform', x: 680, y: 472, w: 112, h: 20, range: 74, axis: 'y', period: 3.2, phase: 0 },
      { id: 'vd_ob_crumb1', kind: 'crumbleBridge', x: 1260, y: GROUND_Y, w: 118, h: 22 },
      { id: 'vd_ob_pend1', kind: 'pendulum', x: 1610, y: 230, w: 74, h: 258, range: 0.78, period: 2.3, phase: 0.2, damage: 22 },
      { id: 'vd_ob_crumb2', kind: 'crumbleBridge', x: 1860, y: GROUND_Y, w: 118, h: 22 },
      { id: 'vd_ob_spike1', kind: 'spikes', x: 2040, y: GROUND_Y - 26, w: 96, h: 28, period: 2.4, phase: 0.6, damage: 20 },
    ],
    boss: {
      id: 'despair',
      spawnX: 3560,
      spawnY: GROUND_Y - 164,
      arenaMinX: 2600,
      arenaMaxX: 4100,
      triggerX: 2740,
      maxHp: 720,
      preDialogueId: 'boss_despair_pre',
      midDialogueId: 'boss_despair_mid',
      postDialogueId: 'boss_despair_post',
    },
  },

  // ==================== ENDING: WHITE ROOM ====================
  ending: {
    id: 'ending',
    index: 9,
    width: 1400,
    height: 720,
    spawnX: 260,
    spawnY: GROUND_Y - 44,
    palette: {
      skyTop: '#d7dce3',
      skyBottom: '#f2f4f7',
      fogColor: 'rgba(255,255,255,0.28)',
      groundFill: '#cfd6de',
      groundTop: '#edf0f5',
      accent: '#ffffff',
      ambientTint: 'rgba(255,255,255,0.1)',
      lightColor: '#ffffff',
    },
    weather: 'none',
    musicTheme: 'ending',
    pitKillY: 900,
    platforms: [{ x: 0, y: GROUND_Y, w: 1400, h: 240, kind: 'stone' }],
    props: [{ id: 'end_door', kind: 'whiteDoor', x: 1120, y: GROUND_Y - 150, w: 96, h: 150, layer: 'back', locked: false }],
    checkpoints: [],
    memories: [],
    enemies: [],
    ghosts: [],
  },
};

interface TrapCorridorSpec {
  atX: number;
  delta: number;
  obstacle: Omit<import('./types').ObstacleDef, 'x'>;
}

const REPLACED_TRAP_IDS = new Set([
  'w_ob_spike1', 'w_ob_pend1', 'w_ob_spike2',
  'c_ob_spike1', 'c_ob_pend1', 'c_ob_crush1', 'c_ob_spike2',
  'st_ob_spike1', 'st_ob_pend1', 'st_ob_crush1',
  'v_ob_pend1', 'v_ob_spike1', 'v_ob_crush1', 'v_ob_pend2',
  'sw_ob_spike1', 'sw_ob_pend1', 'sw_ob_crush1', 'sw_ob_spike2',
  'ft_ob_pend1', 'ft_ob_crush1', 'ft_ob_spike1', 'ft_ob_pend2', 'ft_ob_crush2',
  'vd_ob_pend1', 'vd_ob_spike1',
]);

const STAGE_CORRIDORS: Partial<Record<AreaId, TrapCorridorSpec[]>> = {
  woods: [
    // After wz_b1 (1100..1270) solo platform
    { atX: 1350, delta: 260, obstacle: { id: 'w_ob_spike1', kind: 'spikes', y: GROUND_Y - 26, w: 96, h: 28, period: 3.2, phase: 0.2, damage: 14 } },
    // After Section B climb (2040..2910) completes, before gap bridge
    { atX: 2990, delta: 280, obstacle: { id: 'w_ob_pend1', kind: 'pendulum', y: 232, w: 72, h: 254, range: 0.72, period: 2.8, phase: 0, damage: 16 } },
    // After Section C climb (3360..4030) completes, before woods_seal gate
    { atX: 4160, delta: 260, obstacle: { id: 'w_ob_spike2', kind: 'spikes', y: GROUND_Y - 26, w: 96, h: 28, period: 2.9, phase: 0.5, damage: 14 } },
  ],
  city: [
    // Before 1300..2060 vault climb (clear of cp_city_1)
    { atX: 1275, delta: 250, obstacle: { id: 'c_ob_spike1', kind: 'spikes', y: GROUND_Y - 26, w: 96, h: 28, period: 2.8, phase: 0, damage: 16 } },
    // After 1300..2060 vault climb completes, before movingPlatform gap
    { atX: 2150, delta: 280, obstacle: { id: 'c_ob_pend1', kind: 'pendulum', y: 230, w: 74, h: 256, range: 0.76, period: 2.5, phase: 0.25, damage: 18 } },
    // Two-trap gauntlet AFTER 3080..3820 Bell Hammer climb completes, before city_gate
    { atX: 3870, delta: 260, obstacle: { id: 'c_ob_crush1', kind: 'crusher', y: 316, w: 84, h: 68, range: 136, period: 3.4, phase: 0.1, damage: 22 } },
    { atX: 3980, delta: 240, obstacle: { id: 'c_ob_spike2', kind: 'spikes', y: GROUND_Y - 26, w: 96, h: 28, period: 2.6, phase: 0.6, damage: 16 } },
  ],
  station: [
    // Before 1420..2220 climb (clear of cp_station_1)
    { atX: 1380, delta: 250, obstacle: { id: 'st_ob_spike1', kind: 'spikes', y: GROUND_Y - 26, w: 96, h: 28, period: 3.0, phase: 0.2, damage: 14 } },
    // After 1420..2220 climb and ghost_love_station (2260)
    { atX: 2305, delta: 280, obstacle: { id: 'st_ob_pend1', kind: 'pendulum', y: 232, w: 72, h: 254, range: 0.72, period: 2.7, phase: 0.5, damage: 18 } },
    // After 2860..3390 climb finishes, on clean flat approach to exit
    { atX: 3460, delta: 260, obstacle: { id: 'st_ob_crush1', kind: 'crusher', y: 316, w: 80, h: 68, range: 136, period: 3.3, phase: 0.35, damage: 20 } },
  ],
  valley: [
    // Before 1620..2320 climb (keeps all 3 platforms intact & contiguous)
    { atX: 1585, delta: 280, obstacle: { id: 'v_ob_pend1', kind: 'pendulum', y: 230, w: 74, h: 256, range: 0.78, period: 2.4, phase: 0, damage: 20 } },
    // After 1620..2320 climb finishes
    { atX: 2420, delta: 260, obstacle: { id: 'v_ob_spike1', kind: 'spikes', y: GROUND_Y - 26, w: 112, h: 28, period: 2.6, phase: 0.4, damage: 18 } },
    // Before 3380..3870 rune climb (keeps mem_valley_3 -> vl_r2 completely clean!)
    { atX: 3320, delta: 260, obstacle: { id: 'v_ob_crush1', kind: 'crusher', y: 316, w: 86, h: 68, range: 136, period: 3.0, phase: 0.2, damage: 24 } },
    // After 3380..3870 rune climb & comparison cutscene, before valley_rune_gate
    { atX: 4000, delta: 280, obstacle: { id: 'v_ob_pend2', kind: 'pendulum', y: 232, w: 72, h: 254, range: 0.74, period: 2.5, phase: 0.6, damage: 20 } },
  ],
  swamp: [
    // Before 1680..2420 climb (clear of cp_swamp_1)
    { atX: 1650, delta: 250, obstacle: { id: 'sw_ob_spike1', kind: 'spikes', y: GROUND_Y - 26, w: 112, h: 28, period: 2.7, phase: 0.15, damage: 18 } },
    // After 1680..2420 climb completes
    { atX: 2510, delta: 280, obstacle: { id: 'sw_ob_pend1', kind: 'pendulum', y: 232, w: 74, h: 254, range: 0.76, period: 2.6, phase: 0.3, damage: 20 } },
    // Two-trap gauntlet AFTER 3560..4050 totem climb completes, before swamp_totems gate
    { atX: 4120, delta: 260, obstacle: { id: 'sw_ob_crush1', kind: 'crusher', y: 316, w: 84, h: 68, range: 136, period: 2.9, phase: 0.5, damage: 24 } },
    { atX: 4210, delta: 240, obstacle: { id: 'sw_ob_spike2', kind: 'spikes', y: GROUND_Y - 26, w: 96, h: 28, period: 2.5, phase: 0.7, damage: 18 } },
  ],
  fortress: [
    // Before 1280..2060 climb (clear of cp_fort_1)
    { atX: 1270, delta: 280, obstacle: { id: 'ft_ob_pend1', kind: 'pendulum', y: 230, w: 76, h: 256, range: 0.8, period: 2.3, phase: 0, damage: 22 } },
    // After 1280..2060 climb completes
    { atX: 2140, delta: 260, obstacle: { id: 'ft_ob_crush1', kind: 'crusher', y: 316, w: 86, h: 68, range: 136, period: 2.7, phase: 0.4, damage: 26 } },
    // Before 3120..3930 Lantern Scythe chapel climb (clear of cp_fort_2)
    { atX: 3080, delta: 260, obstacle: { id: 'ft_ob_spike1', kind: 'spikes', y: GROUND_Y - 26, w: 112, h: 28, period: 2.4, phase: 0.25, damage: 20 } },
    // After 3120..3930 climb completes, leading up to fortress_furnace gate
    { atX: 4000, delta: 280, obstacle: { id: 'ft_ob_pend2', kind: 'pendulum', y: 230, w: 76, h: 256, range: 0.78, period: 2.2, phase: 0.55, damage: 22 } },
    { atX: 4120, delta: 260, obstacle: { id: 'ft_ob_crush2', kind: 'crusher', y: 316, w: 86, h: 68, range: 136, period: 2.6, phase: 0.15, damage: 26 } },
  ],
  void: [
    // After standalone mirror platform 1520..1700 completes
    { atX: 1740, delta: 280, obstacle: { id: 'vd_ob_pend1', kind: 'pendulum', y: 230, w: 74, h: 256, range: 0.76, period: 2.3, phase: 0.2, damage: 22 } },
    // After standalone mirror platform 2120..2300 completes
    { atX: 2340, delta: 240, obstacle: { id: 'vd_ob_spike1', kind: 'spikes', y: GROUND_Y - 26, w: 96, h: 28, period: 2.4, phase: 0.6, damage: 20 } },
  ],
};

function applyStageWideningAndCorridors() {
  for (const [id, area] of Object.entries(AREAS) as [AreaId, AreaDef][]) {
    // 1. Give narrow one-way platforms a touch more landing width for smoother flow.
    for (const p of area.platforms) {
      if (p.oneWay && p.w >= 140 && p.w <= 190) {
        p.x -= 10;
        p.w += 20;
      }
    }

    // 2. Give gap-adjacent checkpoints a generous solid landing margin.
    const cpAdjust: Record<string, number> = {
      cp_woods_2: 3340,
      cp_city_1: 1240,
      cp_station_1: 1270,
      cp_swamp_1: 1600,
      cp_swamp_2: 3460,
      cp_fort_1: 1170,
      cp_rooftop_1: 1200,
    };
    for (const cp of area.checkpoints) {
      if (cpAdjust[cp.id] !== undefined) cp.x = cpAdjust[cp.id];
    }

    const corridors = STAGE_CORRIDORS[id];
    if (!corridors || !corridors.length) continue;

    // 3. Remove old misplaced traps before inserting clean widened trap corridors.
    area.obstacles = (area.obstacles ?? []).filter((o) => !REPLACED_TRAP_IDS.has(o.id));

    // Process from largest X to smallest X so earlier cuts never invalidate remaining cut coordinates.
    const sorted = [...corridors].sort((a, b) => b.atX - a.atX);
    for (const { atX, delta, obstacle } of sorted) {
      area.width += delta;

      for (const p of area.platforms) {
        if (!p.oneWay && !p.bossGate && p.x < atX && p.x + p.w > atX) {
          p.w += delta;
        } else if (p.x >= atX) {
          p.x += delta;
        }
      }
      for (const prop of area.props) {
        if (prop.x >= atX) prop.x += delta;
      }
      for (const cp of area.checkpoints) {
        if (cp.x >= atX) cp.x += delta;
      }
      for (const mem of area.memories) {
        if (mem.x >= atX) mem.x += delta;
      }
      for (const node of area.puzzleNodes ?? []) {
        if (node.x >= atX) node.x += delta;
      }
      for (const wp of area.weaponPickups ?? []) {
        if (wp.x >= atX) wp.x += delta;
      }
      for (const en of area.enemies) {
        if (en.x >= atX) {
          en.x += delta;
          // Keep enemies patrolling right of the cut outside the dedicated trap corridor.
          en.patrolMinX = Math.max(en.patrolMinX + delta, atX + delta + 24);
          en.patrolMaxX += delta;
          if (en.x < en.patrolMinX) en.x = en.patrolMinX;
        } else {
          // Keep enemies patrolling left of the cut outside the dedicated trap corridor.
          en.patrolMaxX = Math.min(en.patrolMaxX, atX - 24);
          if (en.x > en.patrolMaxX) en.x = en.patrolMaxX;
        }
      }
      for (const g of area.ghosts) {
        if (g.x >= atX) g.x += delta;
        if (g.triggerX >= atX) g.triggerX += delta;
      }
      for (const c of area.cutscenes ?? []) {
        if (c.triggerX >= atX) c.triggerX += delta;
      }
      for (const ob of area.obstacles) {
        if (ob.x >= atX) ob.x += delta;
      }
      if (area.boss) {
        if (area.boss.spawnX >= atX) area.boss.spawnX += delta;
        if (area.boss.arenaMinX >= atX) area.boss.arenaMinX += delta;
        if (area.boss.arenaMaxX >= atX) area.boss.arenaMaxX += delta;
        if (area.boss.triggerX >= atX) area.boss.triggerX += delta;
      }
      if (area.hasExitDoor && area.hasExitDoor.x >= atX) {
        area.hasExitDoor.x += delta;
      }

      // Drop the trap squarely in the center of its newly widened open corridor.
      const centerX = atX + Math.round(delta / 2);
      const placedX = obstacle.kind === 'pendulum' ? centerX : centerX - Math.round(obstacle.w / 2);
      area.obstacles.push({ ...obstacle, x: placedX });

      // Add a subtle wall/floor torch on the entry lip for clear visual signposting (not in void).
      if (id !== 'void') {
        area.props.push({
          id: `${obstacle.id}_marker`,
          kind: id === 'station' ? 'lantern' : 'torch',
          x: atX + 18,
          y: GROUND_Y - (id === 'station' ? 120 : 64),
          w: id === 'station' ? 24 : 20,
          h: id === 'station' ? 120 : 64,
          layer: 'back',
        });
      }
    }
  }
}

applyStageWideningAndCorridors();

export const ALL_MEMORIES = Object.values(AREAS).flatMap((area) =>
  area.memories.map((m) => ({ ...m, areaId: area.id }))
);

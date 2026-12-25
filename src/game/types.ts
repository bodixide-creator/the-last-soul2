export type Language = 'en' | 'ar';

export type GameMode =
  | 'title'
  | 'intro'
  | 'playing'
  | 'paused'
  | 'dialogue'
  | 'cutscene'
  | 'gameover'
  | 'ending'
  | 'credits';

export type AreaId =
  | 'prologue'
  | 'woods'
  | 'city'
  | 'station'
  | 'valley'
  | 'swamp'
  | 'fortress'
  | 'rooftop'
  | 'void'
  | 'ending';

export type BossId = 'denial' | 'greed' | 'envy' | 'apathy' | 'wrath' | 'despair';

export type EnemyKind = 'watcher' | 'fleer' | 'charger' | 'spitter' | 'sentinel';

export type WeaponId = 'ashen_blade' | 'mirror_shard' | 'bell_hammer' | 'lantern_scythe';

export interface WeaponDef {
  id: WeaponId;
  nameEn: string;
  nameAr: string;
  loreEn: string;
  loreAr: string;
  perkEn: string;
  perkAr: string;
  lightDamage: number;
  heavyDamage: number;
  reach: number;
  heavyReach: number;
  lightDuration: number;
  heavyDuration: number;
  soulGain: number;
  lifesteal: number;
  breaksShieldOnLight: boolean;
  knockbackMult: number;
  slashColor: string;
  heavyColor: string;
  accentColor: string;
}

export type PuzzleNodeKind = 'brazier' | 'lever' | 'rune' | 'totem' | 'mirror_pillar';

export interface PuzzleNodeDef {
  id: string;
  kind: PuzzleNodeKind;
  x: number;
  y: number;
  gateId: string;
  hintEn: string;
  hintAr: string;
  /** If true, attacking this node can also activate it */
  hitToActivate?: boolean;
}

export interface WeaponPickupDef {
  id: string;
  weaponId: WeaponId;
  x: number;
  y: number;
  dialogueId?: string;
}

export type SpeakerId =
  | 'hero'
  | 'mother'
  | 'love'
  | 'denial'
  | 'greed'
  | 'envy'
  | 'apathy'
  | 'wrath'
  | 'despair'
  | 'narrator';

export type DialogueMood = 'neutral' | 'sad' | 'gentle' | 'angry' | 'whisper' | 'smile';

export interface DialogueLine {
  speaker: SpeakerId;
  mood?: DialogueMood;
  en: string;
  ar: string;
  pauseAfter?: number;
}

export type DialogueSpeed = 'slow' | 'normal' | 'fast';

export interface KeyBindings {
  left: string;
  right: string;
  jump: string;
  dash: string;
  attack: string;
  heavyAttack: string;
  interact: string;
  soulPulse: string;
  bag: string;
  pause: string;
}

export interface GamepadBindings {
  jump: number;
  interact: number;
  attack: number;
  heavyAttack: number;
  bag: number;
  switchWeapon: number;
  prevWeapon: number;
  nextWeapon: number;
  pause: number;
}

export type TouchControlId = 'joystick' | 'jump' | 'attack' | 'heavy' | 'interact' | 'mend';

export interface TouchControlSlot {
  x: number; // viewport % (0..100)
  y: number; // viewport % (0..100)
  scale: number; // 0.6..1.6
  opacity: number; // 0.2..1.0
}

export type TouchLayout = Record<TouchControlId, TouchControlSlot>;

export interface GameSettings {
  masterVolume: number; // 0..1
  musicVolume: number; // 0..1
  sfxVolume: number; // 0..1
  ambientVolume: number; // 0..1
  dialogueVolume: number; // 0..1
  language: Language;
  fullscreen: boolean;
  resolutionScale: 'auto' | 'crisp' | 'soft';
  vsync: boolean;
  screenShake: boolean;
  subtitles: boolean;
  dialogueSpeed: DialogueSpeed;
  bindings: KeyBindings;
  gamepadBindings: GamepadBindings;
  muted: boolean;
  showTouchControls?: 'auto' | 'on' | 'off';
  touchLayout?: TouchLayout;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface PlatformDef extends Rect {
  kind: 'ground' | 'stone' | 'wood' | 'bridge' | 'ruin' | 'void' | 'wall' | 'gate';
  oneWay?: boolean;
  crumble?: boolean;
  bossGate?: boolean; // closed during boss fight
  puzzleGateId?: string; // sealed until matching puzzle nodes are activated
  lockedUntilBossDead?: boolean;
}

export type PropKind =
  | 'bed'
  | 'clock'
  | 'photos'
  | 'window'
  | 'portrait'
  | 'nightstand'
  | 'rug'
  | 'bookshelf'
  | 'door'
  | 'ruinArch'
  | 'tree'
  | 'lantern'
  | 'cart'
  | 'statue'
  | 'chain'
  | 'mirror'
  | 'reeds'
  | 'pillar'
  | 'torch'
  | 'shrine'
  | 'cage'
  | 'well'
  | 'grave'
  | 'banner'
  | 'exitDoor'
  | 'whiteDoor'
  | 'hangingDoor';

export interface PropDef {
  id: string;
  kind: PropKind;
  x: number;
  y: number;
  w: number;
  h: number;
  layer?: 'back' | 'front';
  interactKey?: string; // dialogue/inspect key
  dialogueId?: string;
  flip?: boolean;
  locked?: boolean;
  opensToArea?: AreaId;
  hiddenVisual?: boolean;
}

export interface MemoryDef {
  id: string;
  areaId: AreaId;
  x: number;
  y: number;
  kind: 'photo' | 'letter' | 'object' | 'echo';
  titleEn: string;
  titleAr: string;
  textEn: string;
  textAr: string;
}

export interface CheckpointDef {
  id: string;
  x: number;
  y: number;
}

export interface EnemySpawn {
  id: string;
  kind: EnemyKind;
  x: number;
  y: number;
  patrolMinX: number;
  patrolMaxX: number;
}

export interface GhostEventDef {
  id: string;
  character: 'mother' | 'love';
  x: number;
  y: number;
  triggerX: number;
  dialogueId: string;
  optional?: boolean;
  disappearAfter?: boolean;
  pose?: 'idle' | 'sit' | 'reach';
}

export interface CutsceneTriggerDef {
  id: string;
  cutsceneId: string;
  triggerX: number;
}

export type CutsceneActorPose =
  | 'idle'
  | 'walk'
  | 'reach'
  | 'comfort'
  | 'kneel'
  | 'lookUp'
  | 'wave'
  | 'heart'
  | 'sit';

export interface CutsceneActorState {
  character: 'hero' | 'mother' | 'love';
  /** Offset relative to cutscene stage center X */
  offsetX: number;
  /** Offset relative to stage floor Y (0 = standing on floor) */
  offsetY?: number;
  facing: 1 | -1;
  pose: CutsceneActorPose;
  alpha?: number;
  /** If true, character smoothly walks from previous beat position to this offsetX */
  moveSpeed?: number;
}

export interface CutsceneBeat {
  /** Optional fallback image path (used in tests/metadata only, live scenes render directly in-world!) */
  image?: string;
  /** Optional cinematic memory image flashed gently behind live characters (road headlights, hospital room, first morning) */
  backdropFlash?: string;
  /** Opacity of backdropFlash layer (default 0.58) */
  backdropOpacity?: number;
  /** Optional full-screen white flash transition (e.g., road crash climax) */
  flashOverlay?: 'white' | 'none';
  /** Optional floating story flash icon index (0=phone, 1=car, 2=mirror, 3=teacup) */
  flashPropIndex?: 0 | 1 | 2 | 3;
  /** Optional 2x4 detailed pixel-art storyboard sheet URL & panel index (0..7) */
  panelSheet?: string;
  panelIndex?: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
  /** Intentional silence beat styling */
  isSilence?: boolean;
  /** Optional friend phone message card displayed on final scene beat */
  phoneMessage?: {
    fromEn: string;
    fromAr: string;
    msgEn: string;
    msgAr: string;
    replyEn: string;
    replyAr: string;
  };
  effect: 'rain' | 'embers' | 'dust' | 'dawn' | 'none';
  mood: 'melancholy' | 'hope' | 'dawn' | 'tension';
  /** Live camera zoom multiplier (1.0 normal, 1.15–1.35 cinematic close-up) */
  camZoom: number;
  /** Camera horizontal bias relative to cutscene anchor X */
  camOffsetX?: number;
  /** Optional past-memory warm/sepia/cool atmospheric wash */
  memoryTint?: 'none' | 'pastWarm' | 'pastRain' | 'hopeDawn';
  /** Live actors animated using real game sprite sheets */
  actors: CutsceneActorState[];
  speaker: SpeakerId;
  en: string;
  ar: string;
  soundCue?: 'phone' | 'train' | 'brake' | 'dawn' | 'ghost' | 'none';
}

export interface CutsceneDef {
  id: string;
  titleEn: string;
  titleAr: string;
  isMemoryFlashback?: boolean;
  beats: CutsceneBeat[];
}

export interface ActiveCutsceneState {
  cutsceneId: string;
  titleEn: string;
  titleAr: string;
  isMemoryFlashback?: boolean;
  beats: CutsceneBeat[];
  beatIndex: number;
  charIndex: number;
  complete: boolean;
  fullText: string;
  visibleText: string;
}

export type ObstacleKind = 'pendulum' | 'spikes' | 'crusher' | 'movingPlatform' | 'crumbleBridge';

export interface ObstacleDef {
  id: string;
  kind: ObstacleKind;
  x: number;
  y: number;
  w: number;
  h: number;
  /** Travel distance (px) for moving platforms/crushers or arc width for pendulum */
  range?: number;
  /** Movement axis for moving platforms */
  axis?: 'x' | 'y';
  /** Cycle period in seconds */
  period?: number;
  /** Starting phase offset 0..1 */
  phase?: number;
  /** Contact damage when active */
  damage?: number;
}

export interface LadderDef {
  id: string;
  x: number; // left edge of ladder
  w: number; // width (typically 34..40px)
  topY: number; // top rung / upper ledge Y
  bottomY: number; // ground floor Y
  style: 'wood' | 'iron' | 'brass';
}

export interface ElevatorDef {
  id: string;
  x: number; // start X (left edge)
  y: number; // start floor surface Y
  endX: number; // destination X
  endY: number; // destination floor surface Y
  w: number;
  h: number;
  speed: number; // px/s
  style: 'iron' | 'stone' | 'brass';
}

export interface ElevatorRuntime {
  def: ElevatorDef;
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  /** 0 = at start (x,y), 1 = at end (endX,endY) */
  t: number;
  targetT: 0 | 1;
  moving: boolean;
  /** 0 = doors closed, 1 = doors fully open */
  doorOpen: number;
}

export interface BossDef {
  id: BossId;
  spawnX: number;
  spawnY: number;
  arenaMinX: number;
  arenaMaxX: number;
  triggerX: number;
  maxHp: number;
  preDialogueId: string;
  midDialogueId?: string;
  postDialogueId: string;
}

export interface AreaDef {
  id: AreaId;
  index: number;
  width: number;
  height: number;
  spawnX: number;
  spawnY: number;
  nextArea?: AreaId;
  palette: {
    skyTop: string;
    skyBottom: string;
    fogColor: string;
    groundFill: string;
    groundTop: string;
    accent: string;
    ambientTint: string;
    lightColor: string;
  };
  weather: 'none' | 'rain' | 'heavyRain' | 'mist' | 'spores' | 'ash' | 'void';
  backdropImage?: string;
  musicTheme: string;
  platforms: PlatformDef[];
  props: PropDef[];
  checkpoints: CheckpointDef[];
  memories: MemoryDef[];
  puzzleNodes?: PuzzleNodeDef[];
  weaponPickups?: WeaponPickupDef[];
  enemies: EnemySpawn[];
  ghosts: GhostEventDef[];
  cutscenes?: CutsceneTriggerDef[];
  obstacles?: ObstacleDef[];
  boss?: BossDef;
  waterLevelY?: number;
  pitKillY: number;
  hasExitDoor?: { x: number; y: number; w: number; h: number };
}

export interface SaveSlotData {
  slot: number;
  areaId: AreaId;
  checkpointX: number;
  checkpointY: number;
  hp: number;
  maxHp: number;
  soul: number;
  maxSoul: number;
  playtimeSeconds: number;
  progressPercent: number;
  defeatedBosses: BossId[];
  collectedMemories: string[];
  triggeredEvents: string[];
  unlockedWeapons?: WeaponId[];
  activeWeaponId?: WeaponId;
  activatedPuzzleNodes?: string[];
  soulsCollected?: number;
  openedChests?: string[];
  encounteredEnemies?: string[];
  defeatedEnemyCounts?: Record<string, number>;
  savedAt: string;
  thumbnail: string; // data URL
  version: number;
}

export interface ActiveDialogueState {
  dialogueId: string;
  lines: DialogueLine[];
  lineIndex: number;
  charIndex: number;
  complete: boolean;
  speaker: SpeakerId;
  mood: DialogueMood;
  fullText: string;
  visibleText: string;
}

export interface HudSnapshot {
  mode: GameMode;
  areaId: AreaId;
  areaIndex: number;
  hp: number;
  maxHp: number;
  ghostHp: number;
  soul: number;
  maxSoul: number;
  objectiveKey: string;
  areaBannerText: string | null;
  areaBannerSub: string | null;
  areaBannerAlpha: number;
  promptHint: { text: string; key: string } | null;
  boss: {
    id: BossId;
    name: string;
    hp: number;
    maxHp: number;
    ghostHp: number;
    phase: number;
    maxPhases: number;
  } | null;
  dialogue: ActiveDialogueState | null;
  cutscene: ActiveCutsceneState | null;
  memoryPopup: {
    id: string;
    title: string;
    text: string;
    kind?: 'photo' | 'letter' | 'object' | 'echo';
  } | null;
  chestPopup: {
    id: string;
    style: 'wood' | 'iron' | 'gilded';
    title: string;
    text: string;
    souls: number;
    healHp: number;
  } | null;
  collectedMemories: string[];
  defeatedBosses: BossId[];
  playtimeSeconds: number;
  progressPercent: number;
  damageTaken: number;
  enemiesDefeated: number;
  introPhase: {
    active: boolean;
    textKey: string;
    opacity: number;
  } | null;
  endingPhase: {
    stage: 'room' | 'walk' | 'white' | 'eye' | 'quote' | 'title';
    alpha: number;
    eyeOpen: number;
    quoteIndex: number;
  } | null;
  canContinue: boolean;
  deathReasonKey: string;
  toastText: string | null;
  soulPulseCooldown: number; // 0..1 ready fraction
  dashCooldown: number; // 0..1 ready fraction
  unlockedWeapons: WeaponId[];
  activeWeaponId: WeaponId;
  activePuzzleStatus: { gateId: string; activated: number; total: number } | null;
  controllerConnected: boolean;
  isPlayStationController: boolean;
  soulsCollected: number;
  lanternBonusDamage: number;
  canMend: boolean;
  openedChests: string[];
  encounteredEnemies: string[];
  defeatedEnemyCounts: Record<string, number>;
  stageMap?: {
    areaWidth: number;
    playerX: number;
    exitX: number | null;
    bossX: number | null;
    chests: Array<{ x: number; opened: boolean }>;
    memories: Array<{ x: number; collected: boolean }>;
  } | null;
}

export interface PlayerAnimState {
  name:
    | 'idle'
    | 'walk'
    | 'run'
    | 'crouch'
    | 'jump'
    | 'fall'
    | 'land'
    | 'doubleJump'
    | 'dash'
    | 'attackLight'
    | 'attackLight2'
    | 'attackLight3'
    | 'attackDash'
    | 'attackPlunge'
    | 'attackHeavy'
    | 'hurt'
    | 'knockback'
    | 'death'
    | 'getUp'
    | 'interact'
    | 'pullLever'
    | 'reachMemory'
    | 'kindleBrazier'
    | 'lookUp'
    | 'soulPulse'
    | 'climb';
  frame: number;
  timer: number;
}

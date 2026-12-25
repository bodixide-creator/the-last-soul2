import { AudioSystem, type AmbientKind, type MusicThemeId } from './audio';
import { CUTSCENES } from './cutscenes';
import { AREAS, BACKDROP_PATHS, TOTAL_MEMORIES_COUNT } from './levels';
import { DIALOGUES, UI_STRINGS } from './localization';
import { ENEMY_PROFILES } from './enemyData';
import {
  PLAYER_PHYSICS,
  SOUL_REWARD_CONFIG,
  applyVariableJumpCut,
  approach,
  calculateCampaignProgress,
  canExecuteJump,
  canMendWithSouls,
  clampDt,
  clampPlayerToBossArena,
  computeAttackDamage,
  computeBossPhase,
  computeLanternBonusDamage,
  getAreaEnemyDamage,
  getBossDamage,
  getSoulDropCount,
  isBossArenaLocked,
  rectsOverlap,
  resolveAxisCollisions,
  type SolidSurface,
} from './physics';
import { getSpritePack } from './spriteImages';
import {
  SECRET_DIGITS,
  isNoForgivenessUnlocked,
  recordDiscoveredDigit,
} from './noForgiveness/secretCode';
import {
  drawBoss,
  drawCheckpointLantern,
  drawElevator,
  drawEnemy,
  drawGhost,
  drawHero,
  drawLadder,
  drawMemoryCollectible,
  drawObstacle,
  drawProjectileSprite,
  drawProp,
  drawPuzzleNode,
  drawSoulOrb,
  drawStoryProp,
  drawWeaponPickup,
  type ObstacleRenderState,
} from './sprites';
import {
  DOOR_THEMES,
  createDoorTransition,
  stepDoorTransition,
  type DoorTransitionState,
} from './doors';
import {
  STORY_EVENTS_BY_AREA,
  findStoryPropInteraction,
  isSafeZoneTrigger,
  isStoryPropUnlocked,
  type StoryPropDef,
} from './storyEvents';
import {
  renderBiomeDepthLayers,
  renderBiomeForeground,
} from './worldAtmosphere';
import {
  CHESTS_BY_AREA,
  drawChest,
  findNearbyChest,
  type ChestDef,
} from './systems/chests';
import { BESTIARY_ENTRIES } from './systems/bestiary';
import { markPart1Cleared } from './systems/achievements';
import { SharedGamepadPoller } from './systems/gamepad';
import {
  createElevatorRuntime,
  findElevatorInteraction,
  findLadderForPlayer,
  getAreaElevators,
  getAreaLadders,
  isPlayerStandingOnElevator,
  stepElevator,
  stepLadderClimb,
} from './traversal';
import { WEAPONS } from './weapons';
import {
  getMostRecentSave,
  hasAnySave,
  loadSaveSlot,
  writeSaveSlot,
} from './storage';
import type {
  ActiveCutsceneState,
  ActiveDialogueState,
  AreaDef,
  AreaId,
  BossDef,
  ElevatorRuntime,
  LadderDef,
  BossId,
  CutsceneActorPose,
  EnemyKind,
  GameMode,
  GameSettings,
  HudSnapshot,
  ObstacleDef,
  PlayerAnimState,
  Rect,
  SaveSlotData,
  WeaponId,
} from './types';

interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  gravity: number;
}

interface Projectile {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  damage: number;
  color: string;
  life: number;
  fromBoss: boolean;
  gravity: number;
}

interface Hazard {
  x: number;
  y: number;
  w: number;
  h: number;
  timer: number;
  duration: number;
  warnTime: number;
  damage: number;
  color: string;
}

interface SoulOrb {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  age: number;
}

interface EnemyRuntime {
  id: string;
  kind: EnemyKind;
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  hp: number;
  maxHp: number;
  patrolMinX: number;
  patrolMaxX: number;
  state: 'idle' | 'patrol' | 'watch' | 'flee' | 'windup' | 'attack' | 'hurt' | 'dead';
  stateTimer: number;
  attackCooldown: number;
  deadTimer: number;
  hitThisSwing: boolean;
  onGround: boolean;
  onWall: -1 | 0 | 1;
}

interface BossRuntime {
  def: BossDef;
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  hp: number;
  maxHp: number;
  ghostHp: number;
  phase: number;
  maxPhases: number;
  active: boolean;
  defeated: boolean;
  deadTimer: number;
  state: 'idle' | 'approach' | 'windup' | 'attack' | 'recover' | 'shield' | 'dead';
  moveName: string;
  stateTimer: number;
  hitFlashTimer: number;
  shieldActive: boolean;
  midDialogueFired: boolean;
  postDialogueQueued: boolean;
  silenceTimer: number;
  clones: { x: number; y: number; vx: number; life: number }[];
}

interface ObstacleRuntime extends ObstacleRenderState {
  def: ObstacleDef;
  prevX: number;
  prevY: number;
  crumbleState: 'solid' | 'shaking' | 'fallen';
  crumbleTimer: number;
}

interface CutsceneActorRuntime {
  character: 'hero' | 'mother' | 'love';
  x: number;
  targetX: number;
  offsetY: number;
  facing: 1 | -1;
  pose: CutsceneActorPose;
  alpha: number;
  targetAlpha: number;
  moving: boolean;
}

interface GhostRuntime {
  id: string;
  character: 'mother' | 'love';
  x: number;
  y: number;
  triggerX: number;
  dialogueId: string;
  pose: 'idle' | 'sit' | 'reach';
  alpha: number;
  active: boolean;
  fadingOut: boolean;
  disappearAfter: boolean;
  triggered: boolean;
}

const MAX_PARTICLES = 240;
const VIRTUAL_HEIGHT = 720;

export class GameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private onHudUpdate: (snapshot: HudSnapshot) => void;
  private audio: AudioSystem;
  private settings: GameSettings;

  private rafId: number | null = null;
  private suspended = false;
  private lastTs = 0;
  private time = 0;
  private hudSyncTimer = 0;

  private mode: GameMode = 'title';
  private areaId: AreaId = 'woods';
  private area: AreaDef = AREAS.woods;
  private storyProps: StoryPropDef[] = [];
  private doorTransition: DoorTransitionState | null = null;
  private backdropImages: Map<string, HTMLImageElement> = new Map();

  // Player state
  private player = {
    x: 200,
    y: 476,
    w: PLAYER_PHYSICS.width,
    h: PLAYER_PHYSICS.height,
    vx: 0,
    vy: 0,
    facing: 1 as 1 | -1,
    onGround: false,
    onWall: 0 as -1 | 0 | 1,
    coyoteTimer: 0,
    jumpBufferTimer: 0,
    jumpsRemaining: 1,
    dashTimer: 0,
    dashCooldown: 0,
    attackTimer: 0,
    attackKind: 'light' as 'light' | 'light2' | 'light3' | 'dashThrust' | 'airPlunge' | 'heavy',
    comboStep: 0 as 0 | 1 | 2,
    comboResetTimer: 0,
    attackHitDone: false,
    soulPulseCooldown: 0,
    soulPulseWaveTimer: 0,
    invulnTimer: 0,
    hurtTimer: 0,
    hp: PLAYER_PHYSICS.maxHp as number,
    maxHp: PLAYER_PHYSICS.maxHp as number,
    ghostHp: PLAYER_PHYSICS.maxHp as number,
    soul: PLAYER_PHYSICS.maxSoul as number,
    maxSoul: PLAYER_PHYSICS.maxSoul as number,
    scaleX: 1,
    scaleY: 1,
    stepTimer: 0,
    anim: { name: 'idle', frame: 0, timer: 0 } as PlayerAnimState,
    dead: false,
    deathTimer: 0,
  };

  // Camera & Juice
  private camX = 0;
  private camY = 0;
  private camZoom = 1;
  private shakeTrauma = 0;
  private hitstopTimer = 0;
  private fadeAlpha = 0;
  private fadeTarget = 0;
  private onFadeComplete: (() => void) | null = null;

  // World runtime entities
  private enemies: EnemyRuntime[] = [];
  private boss: BossRuntime | null = null;
  private ghosts: GhostRuntime[] = [];
  private obstacleStates: ObstacleRuntime[] = [];
  private ladders: LadderDef[] = [];
  private elevatorStates: ElevatorRuntime[] = [];
  private activeLadder: LadderDef | null = null;
  private camLookAhead = 95;
  private interactAnimTimer = 0;
  private interactAnimName: PlayerAnimState['name'] = 'interact';
  private projectiles: Projectile[] = [];
  private hazards: Hazard[] = [];
  private soulOrbs: SoulOrb[] = [];
  private particles: Particle[] = [];
  private particleCursor = 0;
  private weatherDrops: { x: number; y: number; speed: number; len: number }[] = [];

  // Progression
  private activeSlot = 0;
  private isLoadingSave = false;
  private checkpointX = 200;
  private checkpointY = 476;
  private activeCheckpointIds: Set<string> = new Set();
  private defeatedBosses: Set<BossId> = new Set();
  private collectedMemories: Set<string> = new Set();
  private triggeredEvents: Set<string> = new Set();
  private unlockedWeapons: WeaponId[] = ['ashen_blade'];
  private activeWeaponId: WeaponId = 'ashen_blade';
  private activatedPuzzleNodes: Set<string> = new Set();
  private solvedGates: Set<string> = new Set();
  private leverAnimTimes: Map<string, number> = new Map();
  private chests: ChestDef[] = [];
  private openedChests: Set<string> = new Set();
  private chestAnimTimes: Map<string, number> = new Map();
  private encounteredEnemies: Set<string> = new Set();
  private defeatedEnemyCounts: Record<string, number> = {};
  private soulsCollected = 0;
  private soulPickupCombo = 0;
  private soulComboTimer = 0;
  private playtimeSeconds = 0;
  private damageTaken = 0;
  private enemiesDefeated = 0;
  private objectiveKey = 'objectiveFindSoul';
  private deathReasonKey = 'deathSlain';

  // Banners / Dialogue / Popups
  private areaBannerText: string | null = null;
  private areaBannerSub: string | null = null;
  private areaBannerTimer = 0;
  private toastText: string | null = null;
  private toastTimer = 0;
  private memoryPopup: { id: string; title: string; text: string; kind?: 'photo' | 'letter' | 'object' | 'echo'; timer: number } | null = null;
  private chestPopup: { id: string; style: 'wood' | 'iron' | 'gilded'; title: string; text: string; souls: number; healHp: number } | null = null;
  private floatingTexts: Array<{ x: number; y: number; vy: number; text: string; color: string; life: number; maxLife: number; big?: boolean }> = [];
  private dialogue: ActiveDialogueState | null = null;
  private dialogueCharTimer = 0;
  private afterDialogueCallback: (() => void) | null = null;
  private cutscene: ActiveCutsceneState | null = null;
  private cutsceneCharTimer = 0;
  private afterCutsceneCallback: (() => void) | null = null;
  private cutsceneAnchorX = 0;
  private cutsceneAnchorY = 520;
  private cutsceneCamZoom = 1;
  private cutsceneTargetZoom = 1;
  private cutsceneCamOffsetX = 0;
  private cutsceneTargetOffsetX = 0;
  private cutsceneActors: CutsceneActorRuntime[] = [];
  private stationHornTimer = 5.5;
  private playerLandTimer = 0;

  // Intro & Ending cinematics
  private introTimer = 0;
  private endingStage: 'room' | 'walk' | 'white' | 'eye' | 'quote' | 'title' = 'room';
  private endingTimer = 0;
  private endingHudTimer = 0;
  private lastEndingStage: string | null = null;
  private endingDialogueFired = false;
  private endingPartingFired = false;
  private endingDawnFired = false;

  // Cached canvas gradients (avoid per-frame allocations)
  private cachedSkyAreaId: AreaId | null = null;
  private cachedSkyGrad: CanvasGradient | null = null;
  private cachedTitleScrimGrad: CanvasGradient | null = null;
  private cachedTitleScrimW = 0;
  private cachedPrologueWallGrad: CanvasGradient | null = null;
  private cachedPrologueFloorGrad: CanvasGradient | null = null;
  private cachedProloguePoolGrad: CanvasGradient | null = null;

  // Input hub & PlayStation controller state
  private heldKeys: Set<string> = new Set();
  private justPressedKeys: Set<string> = new Set();
  private mouseAttackQueued = false;
  private prevGamepadButtons: boolean[] = [];
  private gamepadPoller = new SharedGamepadPoller();
  private padMoveDir: -1 | 0 | 1 = 0;
  private padDownHeld = false;
  private padUpHeld = false;
  private virtualMoveDir: -1 | 0 | 1 = 0;
  private virtualDownHeld = false;
  private virtualUpHeld = false;
  private controllerConnected = false;
  private isPlayStationController = false;
  private bagOpen = false;
  public onBagToggle: (() => void) | null = null;

  private resizeObserver: ResizeObserver | null = null;
  private viewW = 1280;
  private viewH = 720;
  private swampBubbleTimer = 2.4;

  // Bound listeners
  private handleKeyDownBound: (e: KeyboardEvent) => void;
  private handleKeyUpBound: (e: KeyboardEvent) => void;
  private handleBlurBound: () => void;
  private handleVisibilityBound: () => void;
  private handleMouseDownBound: (e: MouseEvent) => void;
  private handleGamepadConnectedBound: (e: GamepadEvent) => void;
  private handleGamepadDisconnectedBound: (e: GamepadEvent) => void;

  constructor(
    canvas: HTMLCanvasElement,
    settings: GameSettings,
    onHudUpdate: (snapshot: HudSnapshot) => void
  ) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = context;
    this.settings = settings;
    this.onHudUpdate = onHudUpdate;
    this.audio = new AudioSystem(settings);

    // Pre-allocate zero-GC particle ring buffer
    for (let i = 0; i < MAX_PARTICLES; i++) {
      this.particles.push({
        active: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        life: 0,
        maxLife: 1,
        size: 2,
        color: '#ffffff',
        gravity: 0,
      });
    }

    // Weather particles
    for (let i = 0; i < 120; i++) {
      this.weatherDrops.push({
        x: Math.random() * 1600,
        y: Math.random() * 900,
        speed: 180 + Math.random() * 480,
        len: 8 + Math.random() * 14,
      });
    }

    this.preloadBackdrops();
    getSpritePack();

    this.handleKeyDownBound = (e) => this.onKeyDown(e);
    this.handleKeyUpBound = (e) => this.onKeyUp(e);
    this.handleBlurBound = () => this.clearInputs();
    this.handleVisibilityBound = () => {
      if (document.hidden) this.clearInputs();
    };
    this.handleMouseDownBound = (e) => this.onMouseDown(e);
    this.handleGamepadConnectedBound = (e) => this.onGamepadConnected(e);
    this.handleGamepadDisconnectedBound = () => this.onGamepadDisconnected();

    window.addEventListener('keydown', this.handleKeyDownBound);
    window.addEventListener('keyup', this.handleKeyUpBound);
    window.addEventListener('blur', this.handleBlurBound);
    document.addEventListener('visibilitychange', this.handleVisibilityBound);
    window.addEventListener('gamepadconnected', this.handleGamepadConnectedBound);
    window.addEventListener('gamepaddisconnected', this.handleGamepadDisconnectedBound);
    canvas.addEventListener('mousedown', this.handleMouseDownBound);

    // Detect already-plugged-in PlayStation controller at startup
    const initialPads = navigator.getGamepads?.() ?? [];
    for (const gp of initialPads) {
      if (gp) {
        this.detectController(gp, false);
        break;
      }
    }

    this.resizeObserver = new ResizeObserver(() => this.resize());
    if (canvas.parentElement) {
      this.resizeObserver.observe(canvas.parentElement);
    }
    this.resize();

    // Check URL param ?autostart=1
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      this.startArea('woods', false);
      this.setMode('playing');
    } else {
      this.setMode('title');
      this.audio.setTheme(isNoForgivenessUnlocked() ? 'nf_menu' : 'menu');
      this.audio.setAmbient('rain');
    }

    this.pushHudSnapshot();
    this.lastTs = performance.now();
    this.rafId = requestAnimationFrame((ts) => this.loop(ts));
  }

  private preloadBackdrops(): void {
    const titleUrl = BACKDROP_PATHS.title;
    if (titleUrl) {
      const titleImg = new Image();
      titleImg.referrerPolicy = 'no-referrer';
      titleImg.decoding = 'sync';
      (titleImg as HTMLImageElement & { fetchPriority?: string }).fetchPriority = 'high';
      titleImg.src = titleUrl;
      this.backdropImages.set('title', titleImg);
    }
    Object.entries(BACKDROP_PATHS).forEach(([key, url]) => {
      if (!url || key === 'title') return;
      const img = new Image();
      img.referrerPolicy = 'no-referrer';
      img.decoding = 'async';
      img.src = url;
      this.backdropImages.set(key, img);
    });
  }

  public resize(): void {
    const parent = this.canvas.parentElement;
    const width = parent ? parent.clientWidth : window.innerWidth;
    const height = parent ? parent.clientHeight : window.innerHeight;
    const scaleFactor =
      this.settings.resolutionScale === 'crisp'
        ? 0.85
        : this.settings.resolutionScale === 'soft'
        ? 1.0
        : Math.min(window.devicePixelRatio || 1, 1.5);
    this.viewW = Math.max(320, width);
    this.viewH = Math.max(240, height);
    this.canvas.width = Math.round(this.viewW * scaleFactor);
    this.canvas.height = Math.round(this.viewH * scaleFactor);
    this.ctx.setTransform(scaleFactor, 0, 0, scaleFactor, 0, 0);
    this.ctx.imageSmoothingEnabled = this.settings.resolutionScale === 'soft';
  }

  private setMode(next: GameMode): void {
    this.mode = next;
    if (next === 'title' || next === 'credits') {
      document.body.dataset.state = 'title';
    } else if (next === 'paused') {
      document.body.dataset.state = 'paused';
    } else if (next === 'gameover') {
      document.body.dataset.state = 'gameover';
    } else {
      document.body.dataset.state = 'playing';
    }
    this.pushHudSnapshot();
  }

  public unlockAudio(): void {
    this.audio.unlock();
  }

  public applySettings(next: GameSettings): void {
    const resChanged = next.resolutionScale !== this.settings.resolutionScale;
    this.settings = next;
    this.audio.applySettings(next);
    if (resChanged) this.resize();
    this.pushHudSnapshot();
  }

  public toggleMute(): void {
    this.audio.unlock();
    this.settings = { ...this.settings, muted: !this.settings.muted };
    this.audio.applySettings(this.settings);
    this.pushHudSnapshot();
  }

  public clearInputs(): void {
    this.heldKeys.clear();
    this.justPressedKeys.clear();
    this.mouseAttackQueued = false;
    this.virtualMoveDir = 0;
    this.virtualDownHeld = false;
    this.virtualUpHeld = false;
  }

  public setBagOpen(open: boolean): void {
    this.bagOpen = open;
    if (open) {
      this.clearInputs();
    }
  }

  public setVirtualMove(dir: -1 | 0 | 1, downHeld: boolean, upHeld = false): void {
    this.virtualMoveDir = dir;
    this.virtualDownHeld = downHeld;
    this.virtualUpHeld = upHeld;
  }

  public triggerVirtualAction(action: 'jump' | 'attack' | 'heavy' | 'interact' | 'mend'): void {
    this.audio.unlock();
    if (this.mode === 'cutscene') {
      if (action === 'jump' || action === 'interact') {
        this.advanceCutscene();
      }
      return;
    }
    if (this.mode === 'dialogue') {
      if (action === 'jump' || action === 'interact') {
        this.advanceDialogue();
      }
      return;
    }
    if (this.mode !== 'playing') return;
    if (action === 'jump') this.justPressedKeys.add(this.settings.bindings.jump);
    else if (action === 'attack') this.justPressedKeys.add(this.settings.bindings.attack);
    else if (action === 'heavy') this.justPressedKeys.add(this.settings.bindings.heavyAttack);
    else if (action === 'interact') this.justPressedKeys.add(this.settings.bindings.interact);
    else if (action === 'mend') this.tryMendLantern();
  }

  public releaseVirtualJump(): void {
    if (this.mode === 'playing') {
      this.player.vy = applyVariableJumpCut(this.player.vy, true);
    }
  }

  public tryMendLantern(): boolean {
    const p = this.player;
    if (this.mode !== 'playing' || p.dead) return false;
    if (!canMendWithSouls(p.hp, p.maxHp, this.soulsCollected)) return false;
    this.soulsCollected -= SOUL_REWARD_CONFIG.mendCostSouls;
    p.hp = Math.min(p.maxHp, p.hp + SOUL_REWARD_CONFIG.mendHealAmount);
    p.ghostHp = Math.max(p.ghostHp, p.hp);
    this.audio.playMendLantern();
    this.addShake(0.18);
    this.triggerRumble(0.28, 0.22, 120);
    this.spawnParticles(p.x + p.w / 2, p.y + p.h * 0.45, 22, '#f5dca2', 190, -80, 3.6, 0.65);
    this.showToast(UI_STRINGS[this.settings.language].mendToast);
    this.pushHudSnapshot();
    return true;
  }

  private onKeyDown(e: KeyboardEvent): void {
    this.audio.unlock();
    const code = e.code;

    // Prevent scrolling on Space / Arrows
    if (
      code === 'Space' ||
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight'
    ) {
      e.preventDefault();
    }

    if (e.repeat) return;

    // Global mute shortcut
    if (code === 'KeyM' && this.mode !== 'dialogue') {
      this.toggleMute();
      return;
    }

    // Bag / Inventory shortcut (I / B / rebound key)
    if (
      (code === this.settings.bindings.bag || code === 'KeyI' || code === 'KeyB') &&
      (this.mode === 'playing' || this.mode === 'paused')
    ) {
      this.onBagToggle?.();
      return;
    }

    if (this.chestPopup) {
      if (
        code === 'Escape' ||
        code === 'Enter' ||
        code === 'Space' ||
        code === 'KeyE' ||
        code === this.settings.bindings.interact
      ) {
        this.dismissChestPopup();
      }
      return;
    }

    // Pause toggle (closes Bag first if open)
    if (
      code === this.settings.bindings.pause ||
      code === 'Escape' ||
      (code === 'KeyP' && (this.mode === 'playing' || this.mode === 'paused'))
    ) {
      if (this.bagOpen) {
        this.audio.playMenuClick(false);
        this.onBagToggle?.();
        return;
      }
      if (this.mode === 'playing') {
        this.audio.playMenuClick(false);
        this.clearInputs();
        this.setMode('paused');
        return;
      } else if (this.mode === 'paused') {
        this.resumeGame();
        return;
      }
    }

    if (this.mode === 'cutscene') {
      if (code === 'Escape') {
        this.skipCutscene();
      } else if (
        code === 'Space' ||
        code === 'Enter' ||
        code === this.settings.bindings.interact ||
        code === 'KeyE'
      ) {
        this.advanceCutscene();
      }
      return;
    }

    if (this.mode === 'dialogue') {
      if (
        code === 'Space' ||
        code === 'Enter' ||
        code === this.settings.bindings.interact ||
        code === 'KeyE'
      ) {
        this.advanceDialogue();
      }
      return;
    }

    if (this.mode === 'intro') {
      if (code === 'Space' || code === 'Enter' || code === 'Escape') {
        this.introTimer = 99;
      }
      return;
    }

    if (this.mode === 'title') {
      if (code === 'Enter' || code === 'Space') {
        if (hasAnySave()) {
          this.continueLatestSave();
        } else {
          this.startNewGame();
        }
      }
      return;
    }

    // Weapon hotkeys 1..4 / Tab cycle
    if (this.mode === 'playing') {
      if (code === 'Digit1') this.selectWeapon('ashen_blade');
      else if (code === 'Digit2') this.selectWeapon('mirror_shard');
      else if (code === 'Digit3') this.selectWeapon('bell_hammer');
      else if (code === 'Digit4') this.selectWeapon('lantern_scythe');
      else if (code === 'Tab') {
        e.preventDefault();
        this.cycleWeapon(1);
        return;
      } else if (code === 'KeyF') {
        this.tryMendLantern();
        return;
      }
      this.heldKeys.add(code);
      this.justPressedKeys.add(code);
    }
  }

  private onKeyUp(e: KeyboardEvent): void {
    const code = e.code;
    this.heldKeys.delete(code);

    // Variable jump cut when releasing jump early
    if (
      this.mode === 'playing' &&
      (code === this.settings.bindings.jump || code === 'Space' || code === 'ArrowUp' || code === 'KeyW')
    ) {
      this.player.vy = applyVariableJumpCut(this.player.vy, true);
    }
  }

  private onMouseDown(e: MouseEvent): void {
    this.audio.unlock();
    if (e.button !== 0) return;
    if (this.mode === 'dialogue') {
      this.advanceDialogue();
      return;
    }
    if (this.mode === 'playing') {
      this.mouseAttackQueued = true;
    }
  }

  // Public commands triggered by React shell
  public getActiveSlot(): number {
    return this.activeSlot;
  }

  public startNewGame(slot?: number): void {
    this.audio.unlock();
    this.audio.playMenuClick(true);
    this.clearInputs();
    if (typeof slot === 'number' && slot >= 0 && slot <= 2) {
      this.activeSlot = slot;
    } else {
      const emptyIdx = [0, 1, 2].find((idx) => loadSaveSlot(idx) === null);
      this.activeSlot = emptyIdx !== undefined ? emptyIdx : 0;
    }
    this.isLoadingSave = false;
    this.defeatedBosses.clear();
    this.collectedMemories.clear();
    this.triggeredEvents.clear();
    this.activeCheckpointIds.clear();
    this.activatedPuzzleNodes.clear();
    this.solvedGates.clear();
    this.leverAnimTimes.clear();
    this.openedChests.clear();
    this.chestAnimTimes.clear();
    this.encounteredEnemies.clear();
    this.defeatedEnemyCounts = {};
    this.unlockedWeapons = ['ashen_blade'];
    this.activeWeaponId = 'ashen_blade';
    this.soulsCollected = 0;
    this.soulPickupCombo = 0;
    this.playtimeSeconds = 0;
    this.damageTaken = 0;
    this.enemiesDefeated = 0;
    this.player.hp = PLAYER_PHYSICS.maxHp;
    this.player.ghostHp = PLAYER_PHYSICS.maxHp;
    this.player.soul = PLAYER_PHYSICS.maxSoul;
    this.player.dead = false;
    this.introTimer = 0;
    this.startArea('prologue', false);
    this.player.anim = { name: 'getUp', frame: 0, timer: 0 };
    this.setMode('intro');
    this.audio.setTheme('prologue');
    this.audio.setAmbient('rain');
    (document.activeElement as HTMLElement | null)?.blur();
  }

  public continueLatestSave(): void {
    const latest = getMostRecentSave();
    if (!latest) {
      this.startNewGame();
      return;
    }
    this.loadFromSaveData(latest);
  }

  public loadFromSlot(slot: number): void {
    const data = loadSaveSlot(slot);
    if (!data) return;
    this.loadFromSaveData(data);
  }

  public startChapter(areaId: AreaId): void {
    this.audio.unlock();
    this.audio.playMenuClick(true);
    this.clearInputs();
    const latest = getMostRecentSave();
    if (latest) {
      this.activeSlot = Math.max(0, Math.min(2, latest.slot));
      this.unlockedWeapons =
        latest.unlockedWeapons && latest.unlockedWeapons.length > 0
          ? [...latest.unlockedWeapons]
          : ['ashen_blade'];
      this.activeWeaponId =
        latest.activeWeaponId && this.unlockedWeapons.includes(latest.activeWeaponId)
          ? latest.activeWeaponId
          : 'ashen_blade';
      this.openedChests = new Set(latest.openedChests ?? []);
      this.encounteredEnemies = new Set(latest.encounteredEnemies ?? []);
      this.defeatedEnemyCounts = { ...(latest.defeatedEnemyCounts ?? {}) };
      this.collectedMemories = new Set(latest.collectedMemories ?? []);
      this.defeatedBosses = new Set(latest.defeatedBosses ?? []);
      this.soulsCollected = latest.soulsCollected ?? 0;
    } else {
      this.activeSlot = 0;
      this.unlockedWeapons = ['ashen_blade'];
      this.activeWeaponId = 'ashen_blade';
      this.openedChests.clear();
      this.encounteredEnemies.clear();
      this.defeatedEnemyCounts = {};
      this.collectedMemories.clear();
      this.defeatedBosses.clear();
      this.soulsCollected = 0;
    }
    this.chestPopup = null;
    this.dialogue = null;
    this.memoryPopup = null;
    this.player.hp = this.player.maxHp;
    this.player.ghostHp = this.player.maxHp;
    this.player.soul = this.player.maxSoul;
    this.player.dead = false;
    this.startArea(areaId, false);
    this.setMode('playing');
    (document.activeElement as HTMLElement | null)?.blur();
  }

  private loadFromSaveData(data: SaveSlotData): void {
    this.audio.unlock();
    this.audio.playMenuClick(true);
    this.clearInputs();
    this.activeSlot = Math.max(0, Math.min(2, Number.isInteger(data.slot) ? data.slot : 0));
    this.isLoadingSave = true;
    try {
      this.defeatedBosses = new Set(data.defeatedBosses ?? []);
      this.collectedMemories = new Set(data.collectedMemories ?? []);
      this.triggeredEvents = new Set(data.triggeredEvents ?? []);
      this.activatedPuzzleNodes = new Set(data.activatedPuzzleNodes ?? []);
      this.openedChests = new Set(data.openedChests ?? []);
      this.chestAnimTimes.clear();
      this.encounteredEnemies = new Set(data.encounteredEnemies ?? []);
      this.defeatedEnemyCounts = { ...(data.defeatedEnemyCounts ?? {}) };
      this.unlockedWeapons =
        data.unlockedWeapons && data.unlockedWeapons.length > 0
          ? data.unlockedWeapons
          : ['ashen_blade'];
      this.activeWeaponId =
        data.activeWeaponId && this.unlockedWeapons.includes(data.activeWeaponId)
          ? data.activeWeaponId
          : 'ashen_blade';
      this.soulsCollected = data.soulsCollected ?? 0;
      this.soulPickupCombo = 0;
      this.playtimeSeconds = data.playtimeSeconds || 0;
      this.player.hp = Math.max(25, data.hp || PLAYER_PHYSICS.maxHp);
      this.player.maxHp = data.maxHp || PLAYER_PHYSICS.maxHp;
      this.player.ghostHp = this.player.hp;
      this.player.soul = data.soul ?? PLAYER_PHYSICS.maxSoul;
      this.player.maxSoul = data.maxSoul || PLAYER_PHYSICS.maxSoul;
      this.player.dead = false;
      this.startArea(data.areaId, false);
      this.recomputeSolvedGates(false);
      const safeX = Number.isFinite(data.checkpointX) ? data.checkpointX : this.area.spawnX;
      const safeY = Number.isFinite(data.checkpointY) ? data.checkpointY : this.area.spawnY;
      this.player.x = safeX;
      this.player.y = safeY;
      this.checkpointX = safeX;
      this.checkpointY = safeY;
      this.setMode('playing');
    } finally {
      this.isLoadingSave = false;
    }
    (document.activeElement as HTMLElement | null)?.blur();
  }

  public captureThumbnail(): string {
    try {
      const thumb = document.createElement('canvas');
      thumb.width = 240;
      thumb.height = 135;
      const tctx = thumb.getContext('2d');
      if (!tctx) return '';
      tctx.drawImage(this.canvas, 0, 0, 240, 135);
      return thumb.toDataURL('image/jpeg', 0.55);
    } catch {
      return '';
    }
  }

  public saveToSlot(slot = this.activeSlot, showToast = true): boolean {
    if (this.isLoadingSave) return false;
    const clampedSlot = Math.max(0, Math.min(2, slot));
    this.activeSlot = clampedSlot;
    const areaId = this.areaId === 'ending' ? 'void' : this.areaId;
    const progress = calculateCampaignProgress(
      areaId,
      Array.from(this.defeatedBosses),
      Array.from(this.collectedMemories),
      TOTAL_MEMORIES_COUNT
    );
    const data: SaveSlotData = {
      slot: clampedSlot,
      areaId,
      checkpointX: this.checkpointX,
      checkpointY: this.checkpointY,
      hp: Math.round(this.player.hp),
      maxHp: this.player.maxHp,
      soul: Math.round(this.player.soul),
      maxSoul: this.player.maxSoul,
      playtimeSeconds: Math.round(this.playtimeSeconds),
      progressPercent: progress,
      defeatedBosses: Array.from(this.defeatedBosses),
      collectedMemories: Array.from(this.collectedMemories),
      triggeredEvents: Array.from(this.triggeredEvents),
      unlockedWeapons: [...this.unlockedWeapons],
      activeWeaponId: this.activeWeaponId,
      activatedPuzzleNodes: Array.from(this.activatedPuzzleNodes),
      soulsCollected: this.soulsCollected,
      openedChests: Array.from(this.openedChests),
      encounteredEnemies: Array.from(this.encounteredEnemies),
      defeatedEnemyCounts: { ...this.defeatedEnemyCounts },
      savedAt: new Date().toISOString(),
      thumbnail: this.captureThumbnail(),
      version: 2,
    };
    const ok = writeSaveSlot(data);
    if (ok && showToast) {
      const ui = UI_STRINGS[this.settings.language];
      this.showToast(ui.savedConfirm);
      this.audio.playCheckpoint();
    }
    this.pushHudSnapshot();
    return ok;
  }

  public resumeGame(): void {
    this.audio.playMenuClick(false);
    this.clearInputs();
    if (this.cutscene) {
      this.setMode('cutscene');
    } else if (this.dialogue) {
      this.setMode('dialogue');
    } else {
      this.setMode('playing');
    }
    (document.activeElement as HTMLElement | null)?.blur();
  }

  public restartCurrentArea(): void {
    this.audio.playMenuClick(true);
    this.clearInputs();
    this.player.hp = this.player.maxHp;
    this.player.ghostHp = this.player.maxHp;
    this.player.soul = this.player.maxSoul;
    this.player.dead = false;
    this.startArea(this.areaId, false);
    this.setMode('playing');
    (document.activeElement as HTMLElement | null)?.blur();
  }

  public returnToTitle(): void {
    this.audio.playMenuClick(false);
    this.clearInputs();
    this.dialogue = null;
    this.memoryPopup = null;
    this.chestPopup = null;
    this.boss = null;
    this.setMode('title');
    this.audio.setTheme(isNoForgivenessUnlocked() ? 'nf_menu' : 'menu');
    this.audio.setAmbient('rain');
  }

  public setExternalMusicTheme(theme: MusicThemeId, ambient: AmbientKind = 'none'): void {
    this.audio.unlock();
    this.audio.setTheme(theme);
    this.audio.setAmbient(ambient);
  }

  public setSuspended(flag: boolean): void {
    this.suspended = flag;
  }

  public dismissChestPopup(): void {
    if (!this.chestPopup) return;
    this.chestPopup = null;
    this.audio.playMenuClick(false);
    this.pushHudSnapshot();
  }

  private recordBestiaryEncounter(id: string): void {
    if (this.encounteredEnemies.has(id)) return;
    this.encounteredEnemies.add(id);
    const entry = BESTIARY_ENTRIES.find((item) => item.id === id);
    if (entry) {
      const ui = UI_STRINGS[this.settings.language];
      const name = this.settings.language === 'ar' ? entry.nameAr : entry.nameEn;
      this.showToast(`${ui.bestiaryUnlockedToast}: ${name}`);
    }
  }

  private spawnFloatingDamage(x: number, y: number, amount: number, isBig = false, color = '#f4efe4'): void {
    if (this.floatingTexts.length > 24) this.floatingTexts.shift();
    this.floatingTexts.push({
      x: x + (Math.random() - 0.5) * 18,
      y,
      vy: isBig ? -68 : -52,
      text: `${Math.round(amount)}`,
      color,
      life: isBig ? 0.85 : 0.65,
      maxLife: isBig ? 0.85 : 0.65,
      big: isBig,
    });
  }

  public showCredits(): void {
    this.audio.playMenuClick(true);
    this.setMode('credits');
  }

  public playUiSound(confirm: boolean): void {
    this.audio.playMenuClick(confirm);
  }

  public playExternalSfx(
    kind: 'footstep' | 'footstepRun' | 'jump' | 'land' | 'pickup' | 'door' | 'dialogue' | 'chime'
  ): void {
    this.audio.unlock();
    switch (kind) {
      case 'footstep':
        this.audio.playFootstep(false);
        break;
      case 'footstepRun':
        this.audio.playFootstep(true);
        break;
      case 'jump':
        this.audio.playJump(false);
        break;
      case 'land':
        this.audio.playLand(false);
        break;
      case 'pickup':
        this.audio.playSoulPickup(1);
        break;
      case 'door':
        this.audio.playDoor();
        break;
      case 'dialogue':
        this.audio.playDialogueBlip('friend');
        break;
      case 'chime':
        this.audio.playCutsceneChord('hope');
        break;
    }
  }

  public advanceDialogue(): void {
    if (!this.dialogue) return;
    if (!this.dialogue.complete) {
      // Complete line immediately
      this.dialogue.charIndex = this.dialogue.fullText.length;
      this.dialogue.visibleText = this.dialogue.fullText;
      this.dialogue.complete = true;
      this.pushHudSnapshot();
      return;
    }

    const nextIdx = this.dialogue.lineIndex + 1;
    if (nextIdx >= this.dialogue.lines.length) {
      const cb = this.afterDialogueCallback;
      this.dialogue = null;
      this.afterDialogueCallback = null;
      this.setMode(this.areaId === 'ending' ? 'ending' : 'playing');
      // Restore area/boss music after ghost dialogue
      if (this.areaId !== 'ending') {
        if (this.boss && this.boss.active && !this.boss.defeated) {
          this.audio.setTheme(this.boss.phase >= 2 ? 'boss_intense' : 'boss');
        } else {
          this.audio.setTheme(this.area.musicTheme as MusicThemeId);
        }
      }
      if (cb) cb();
      return;
    }

    const line = this.dialogue.lines[nextIdx];
    const text = this.settings.language === 'ar' ? line.ar : line.en;
    this.dialogue.lineIndex = nextIdx;
    this.dialogue.charIndex = 0;
    this.dialogue.fullText = text;
    this.dialogue.visibleText = '';
    this.dialogue.complete = false;
    this.dialogue.speaker = line.speaker;
    this.dialogue.mood = line.mood ?? 'neutral';
    this.dialogueCharTimer = 0;
    this.pushHudSnapshot();
  }

  private startDialogue(dialogueId: string, onComplete?: () => void): void {
    const lines = DIALOGUES[dialogueId];
    if (!lines || lines.length === 0) {
      onComplete?.();
      return;
    }
    this.clearInputs();
    const first = lines[0];
    const text = this.settings.language === 'ar' ? first.ar : first.en;
    this.dialogue = {
      dialogueId,
      lines,
      lineIndex: 0,
      charIndex: 0,
      complete: false,
      speaker: first.speaker,
      mood: first.mood ?? 'neutral',
      fullText: text,
      visibleText: '',
    };
    this.dialogueCharTimer = 0;
    this.afterDialogueCallback = onComplete ?? null;
    if (first.speaker === 'mother') this.audio.setTheme('mother');
    else if (first.speaker === 'love') this.audio.setTheme('love');
    this.setMode('dialogue');
  }

  private playCutsceneCue(cue?: 'phone' | 'train' | 'brake' | 'dawn' | 'ghost' | 'none'): void {
    if (cue === 'phone') this.audio.playPhoneChime();
    else if (cue === 'train') this.audio.playTrainHorn();
    else if (cue === 'brake') this.audio.playBrakeScreech();
    else if (cue === 'dawn') this.audio.playDawnShimmer();
    else if (cue === 'ghost') this.audio.playGhostCue(true);
  }

  private syncCutsceneActorsForBeat(beatIndex: number, isInitial: boolean): void {
    const cs = this.cutscene;
    if (!cs) return;
    const beat = cs.beats[beatIndex];
    if (!beat) return;
    this.cutsceneTargetZoom = beat.camZoom ?? 1.24;
    this.cutsceneTargetOffsetX = beat.camOffsetX ?? 0;
    const prevMap = new Map<string, CutsceneActorRuntime>();
    for (const a of this.cutsceneActors) prevMap.set(a.character, a);
    this.cutsceneActors = beat.actors.map((spec) => {
      const prev = prevMap.get(spec.character);
      const startX =
        prev && !isInitial
          ? prev.x
          : spec.pose === 'walk'
          ? spec.offsetX + (spec.facing === -1 ? 95 : -95)
          : spec.offsetX;
      return {
        character: spec.character,
        x: startX,
        targetX: spec.offsetX,
        offsetY: spec.offsetY ?? 0,
        facing: spec.facing,
        pose: spec.pose,
        alpha: prev && !isInitial ? prev.alpha : spec.alpha ?? 1,
        targetAlpha: spec.alpha ?? 1,
        moving: Math.abs(spec.offsetX - startX) > 4,
      };
    });
  }

  private updateCutsceneChoreography(dt: number): void {
    const zoomLerp = 1 - Math.exp(-3.2 * dt);
    this.cutsceneCamZoom += (this.cutsceneTargetZoom - this.cutsceneCamZoom) * zoomLerp;
    this.cutsceneCamOffsetX += (this.cutsceneTargetOffsetX - this.cutsceneCamOffsetX) * zoomLerp;
    for (const a of this.cutsceneActors) {
      const dx = a.targetX - a.x;
      if (Math.abs(dx) > 2) {
        const speed = 105;
        a.x += Math.sign(dx) * Math.min(Math.abs(dx), speed * dt);
        a.moving = true;
      } else {
        a.x = a.targetX;
        a.moving = false;
      }
      a.alpha += (a.targetAlpha - a.alpha) * Math.min(1, dt * 4.5);
    }
  }

  public startCutscene(cutsceneId: string, onComplete?: () => void): void {
    const def = CUTSCENES[cutsceneId];
    if (!def || def.beats.length === 0) {
      onComplete?.();
      return;
    }
    this.clearInputs();
    // Anchor stage squarely on the ground beneath the hero so characters stand naturally in-world
    this.cutsceneAnchorX = Math.max(220, Math.min(this.area.width - 220, this.player.x + this.player.w / 2));
    this.cutsceneAnchorY = this.player.y + this.player.h;
    this.cutsceneCamZoom = 1.02;
    this.cutsceneCamOffsetX = 0;

    const first = def.beats[0];
    const fullText = this.settings.language === 'ar' ? first.ar : first.en;
    this.cutscene = {
      cutsceneId: def.id,
      titleEn: def.titleEn,
      titleAr: def.titleAr,
      isMemoryFlashback: def.isMemoryFlashback,
      beats: def.beats,
      beatIndex: 0,
      charIndex: 0,
      complete: false,
      fullText,
      visibleText: '',
    };
    this.cutsceneActors = [];
    this.syncCutsceneActorsForBeat(0, true);
    this.cutsceneCharTimer = 0;
    this.afterCutsceneCallback = onComplete ?? null;
    this.audio.setTheme('cutscene');
    this.audio.playCutsceneChord(first.mood);
    this.playCutsceneCue(first.soundCue);
    this.setMode('cutscene');
  }

  public advanceCutscene(): void {
    const cs = this.cutscene;
    if (!cs) return;
    if (!cs.complete) {
      cs.charIndex = cs.fullText.length;
      cs.visibleText = cs.fullText;
      cs.complete = true;
      this.pushHudSnapshot();
      return;
    }
    const nextIdx = cs.beatIndex + 1;
    if (nextIdx >= cs.beats.length) {
      this.skipCutscene();
      return;
    }
    const nextBeat = cs.beats[nextIdx];
    const fullText = this.settings.language === 'ar' ? nextBeat.ar : nextBeat.en;
    cs.beatIndex = nextIdx;
    cs.charIndex = 0;
    cs.complete = false;
    cs.fullText = fullText;
    cs.visibleText = '';
    this.syncCutsceneActorsForBeat(nextIdx, false);
    this.cutsceneCharTimer = 0;
    this.audio.playCutsceneChord(nextBeat.mood);
    this.playCutsceneCue(nextBeat.soundCue);
    this.pushHudSnapshot();
  }

  public skipCutscene(): void {
    if (!this.cutscene) return;
    const cb = this.afterCutsceneCallback;
    this.cutscene = null;
    this.cutsceneActors = [];
    this.cutsceneCamZoom = 1;
    this.afterCutsceneCallback = null;
    this.audio.setTheme(this.area.musicTheme as MusicThemeId);
    if (cb) {
      cb();
    } else {
      this.setMode('playing');
    }
    this.pushHudSnapshot();
  }

  private isStoryManagedEvent(eventId: string): boolean {
    return this.storyProps.some((sp) => sp.eventId === eventId);
  }

  private getSafeZoneInput() {
    return {
      onGround: this.player.onGround,
      attackTimer: this.player.attackTimer,
      dashTimer: this.player.dashTimer,
      hurtTimer: this.player.hurtTimer,
      bossActive: Boolean(this.boss && this.boss.active && !this.boss.defeated),
      playerCenterX: this.player.x + this.player.w / 2,
      enemyXs: this.enemies.filter((e) => e.state !== 'dead').map((e) => e.x + e.w / 2),
      hazardXs: this.hazards.map((h) => h.x + h.w / 2),
    };
  }

  private updateCutsceneTriggers(): void {
    const triggers = this.area.cutscenes;
    if (!triggers || triggers.length === 0) return;
    for (const trig of triggers) {
      if (this.triggeredEvents.has(trig.id)) continue;
      // T3: interact / bossDefeated cutscenes never hijack via blind triggerX tripwires
      if (this.isStoryManagedEvent(trig.id)) continue;
      if (this.player.x >= trig.triggerX && isSafeZoneTrigger(this.getSafeZoneInput())) {
        this.triggeredEvents.add(trig.id);
        this.startCutscene(trig.cutsceneId, () => {
          this.setMode('playing');
        });
        return;
      }
    }
  }

  private startArea(areaId: AreaId, withFade = true): void {
    const load = () => {
      this.areaId = areaId;
      this.area = AREAS[areaId];
      this.player.x = this.area.spawnX;
      this.player.y = this.area.spawnY;
      this.player.vx = 0;
      this.player.vy = 0;
      this.player.facing = 1;
      this.player.dead = false;
      this.player.deathTimer = 0;
      this.player.dashTimer = 0;
      this.player.attackTimer = 0;
      this.player.hurtTimer = 0;
      this.checkpointX = this.area.spawnX;
      this.checkpointY = this.area.spawnY;

      this.projectiles = [];
      this.hazards = [];
      this.soulOrbs = [];
      this.interactAnimTimer = 0;
      this.activeLadder = null;
      this.ladders = getAreaLadders(this.areaId);
      this.elevatorStates = getAreaElevators(this.areaId).map(createElevatorRuntime);
      this.obstacleStates = (this.area.obstacles ?? []).map((def) => ({
        def,
        x: def.x,
        y: def.y,
        prevX: def.x,
        prevY: def.y,
        angle: 0,
        active: false,
        warning: false,
        shakeOffset: 0,
        fallen: false,
        alpha: 1,
        crumbleState: 'solid',
        crumbleTimer: 0,
      }));

      // Spawn enemies from unified ENEMY_PROFILES
      this.enemies = this.area.enemies.map((sp) => {
        const profile = ENEMY_PROFILES[sp.kind];
        return {
          id: sp.id,
          kind: sp.kind,
          x: sp.x,
          y: sp.y,
          w: profile.w,
          h: profile.h,
          vx: 0,
          vy: 0,
          facing: -1,
          hp: profile.maxHp,
          maxHp: profile.maxHp,
          patrolMinX: sp.patrolMinX,
          patrolMaxX: sp.patrolMaxX,
          state: 'patrol',
          stateTimer: 1.4,
          attackCooldown: 0.8,
          deadTimer: 0,
          hitThisSwing: false,
          onGround: false,
          onWall: 0,
        };
      });

      // T3 safe story props for this area (replaces blind mid-combat/mid-jump tripwires)
      this.storyProps = STORY_EVENTS_BY_AREA[this.areaId] ?? [];
      // T8 openable treasure & lore chests for this area
      this.chests = CHESTS_BY_AREA[this.areaId] ?? [];

      // Ghosts (positioned squarely beside their safe story prop when managed by T3)
      this.ghosts = this.area.ghosts.map((g) => {
        const sp = this.storyProps.find((p) => p.eventId === g.id);
        const isMergedRooftop =
          this.areaId === 'rooftop' && g.id === 'ghost_mother_rooftop';
        const isManagedInteract = Boolean(
          (sp && sp.triggerType === 'interact') || isMergedRooftop
        );
        const alreadyDone =
          isMergedRooftop
            ? this.triggeredEvents.has('trig_scene_rooftop')
            : this.triggeredEvents.has(g.id);
        return {
          id: isMergedRooftop ? 'trig_scene_rooftop' : g.id,
          character: g.character,
          x: isMergedRooftop
            ? 2284
            : sp
            ? sp.x + (g.character === 'mother' ? 42 : 40)
            : g.x,
          y: isMergedRooftop ? 520 : sp ? sp.y : g.y,
          triggerX: g.triggerX,
          dialogueId: g.dialogueId,
          pose: g.pose ?? 'idle',
          alpha: isManagedInteract && !alreadyDone ? 0.62 : 0,
          active: isManagedInteract && !alreadyDone,
          fadingOut: false,
          disappearAfter: isMergedRooftop ? false : (g.disappearAfter ?? true),
          triggered: alreadyDone || isMergedRooftop,
        };
      });

      // Unlock prologue door if Mother already spoke
      const door = this.area.props.find((p) => p.kind === 'exitDoor');
      if (door) {
        if (areaId === 'prologue') {
          door.locked = !this.triggeredEvents.has('ghost_prologue_mother');
        } else if (this.area.boss) {
          door.locked = !this.defeatedBosses.has(this.area.boss.id);
        }
      }

      // Boss setup
      if (this.area.boss && !this.defeatedBosses.has(this.area.boss.id)) {
        const b = this.area.boss;
        const size =
          b.id === 'despair'
            ? { w: 68, h: 164 }
            : b.id === 'wrath'
            ? { w: 80, h: 142 }
            : b.id === 'greed'
            ? { w: 94, h: 120 }
            : b.id === 'apathy'
            ? { w: 96, h: 108 }
            : { w: 60, h: 138 };
        this.boss = {
          def: b,
          x: b.spawnX,
          y: b.spawnY,
          w: size.w,
          h: size.h,
          vx: 0,
          vy: 0,
          facing: -1,
          hp: b.maxHp,
          maxHp: b.maxHp,
          ghostHp: b.maxHp,
          phase: 1,
          maxPhases: b.id === 'despair' ? 4 : 2,
          active: false,
          defeated: false,
          deadTimer: 0,
          state: 'idle',
          moveName: 'idle',
          stateTimer: 1.2,
          hitFlashTimer: 0,
          shieldActive: false,
          midDialogueFired: false,
          postDialogueQueued: false,
          silenceTimer: 0,
          clones: [],
        };
      } else {
        this.boss = null;
      }

      // Objective key
      this.updateObjective();

      // Area title banner
      const ui = UI_STRINGS[this.settings.language];
      this.areaBannerText = ui.areas[areaId].name;
      this.areaBannerSub = ui.areas[areaId].concept;
      this.areaBannerTimer = areaId === 'ending' ? 0 : 3.2;

      // Music & Ambient
      this.audio.setTheme(this.area.musicTheme as MusicThemeId);
      let amb: AmbientKind = 'none';
      if (this.area.weather === 'rain') amb = 'rain';
      else if (this.area.weather === 'heavyRain') amb = 'heavyRain';
      else if (this.area.weather === 'mist') amb = 'wind';
      else if (this.area.weather === 'spores') amb = 'swamp';
      else if (this.area.weather === 'ash') amb = 'fire';
      else if (this.area.weather === 'void') amb = 'void';
      this.audio.setAmbient(amb);

      // Camera snap
      this.camX = Math.max(0, this.player.x - this.getVirtualWidth() * 0.35);
      this.camY = 0;

      // Special ambient cues on story stages
      if (areaId === 'station') {
        this.stationHornTimer = 2.8;
        this.audio.playPhoneChime();
      } else if (areaId === 'rooftop') {
        this.audio.playDawnShimmer();
      }

      // Special Ending room setup
      if (areaId === 'ending') {
        this.endingStage = 'room';
        this.endingTimer = 0;
        this.endingDialogueFired = false;
        this.endingPartingFired = false;
        this.endingDawnFired = false;
        this.ghosts = [
          {
            id: 'end_mother',
            character: 'mother',
            x: 540,
            y: 520,
            triggerX: 0,
            dialogueId: 'ending_room',
            pose: 'idle',
            alpha: 0,
            active: true,
            fadingOut: false,
            disappearAfter: false,
            triggered: true,
          },
          {
            id: 'end_love',
            character: 'love',
            x: 625,
            y: 520,
            triggerX: 0,
            dialogueId: 'ending_parting',
            pose: 'idle',
            alpha: 0,
            active: true,
            fadingOut: false,
            disappearAfter: false,
            triggered: true,
          },
        ];
        this.setMode('ending');
        markPart1Cleared();
      }

      // Auto-save entering main areas (never overwrite during save loading)
      if (!this.isLoadingSave && areaId !== 'prologue' && areaId !== 'ending') {
        this.saveToSlot(this.activeSlot, false);
      }

      this.pushHudSnapshot();
    };

    if (withFade) {
      this.fadeTarget = 1;
      this.onFadeComplete = () => {
        load();
        this.fadeTarget = 0;
      };
    } else {
      load();
      this.fadeAlpha = 1;
      this.fadeTarget = 0;
    }
  }

  private updateObjective(): void {
    if (this.areaId === 'prologue') {
      this.objectiveKey = this.triggeredEvents.has('ghost_prologue_mother')
        ? 'objectiveEnterDoor'
        : 'objectiveAwaken';
      return;
    }
    if (this.areaId === 'ending') {
      this.objectiveKey = 'objectiveFinalRoom';
      return;
    }
    if (this.boss && !this.boss.defeated) {
      this.objectiveKey = this.boss.active ? 'objectiveConfrontBoss' : (
        this.areaId === 'woods' ? 'objectiveCrossWoods'
        : this.areaId === 'city' ? 'objectiveCrossCity'
        : this.areaId === 'station' ? 'objectiveCrossStation'
        : this.areaId === 'valley' ? 'objectiveCrossValley'
        : this.areaId === 'swamp' ? 'objectiveCrossSwamp'
        : this.areaId === 'fortress' ? 'objectiveCrossFortress'
        : this.areaId === 'rooftop' ? 'objectiveCrossRooftop'
        : 'objectiveCrossVoid'
      );
    } else if (this.areaId === 'station') {
      this.objectiveKey = 'objectiveCrossStation';
    } else if (this.areaId === 'rooftop') {
      this.objectiveKey = 'objectiveCrossRooftop';
    } else {
      this.objectiveKey = 'objectiveEnterDoor';
    }
  }

  private showToast(text: string): void {
    this.toastText = text;
    this.toastTimer = 2.6;
    this.pushHudSnapshot();
  }

  private spawnParticles(
    x: number,
    y: number,
    count: number,
    color: string,
    speed: number,
    gravity = 240,
    size = 3,
    life = 0.45
  ): void {
    for (let i = 0; i < count; i++) {
      const p = this.particles[this.particleCursor];
      this.particleCursor = (this.particleCursor + 1) % MAX_PARTICLES;
      const ang = Math.random() * Math.PI * 2;
      const sp = speed * (0.35 + Math.random() * 0.75);
      p.active = true;
      p.x = x;
      p.y = y;
      p.vx = Math.cos(ang) * sp;
      p.vy = Math.sin(ang) * sp - gravity * 0.14;
      p.life = life * (0.65 + Math.random() * 0.55);
      p.maxLife = p.life;
      p.size = size * (0.7 + Math.random() * 0.8);
      p.color = color;
      p.gravity = gravity;
    }
  }

  private addShake(amount: number): void {
    if (!this.settings.screenShake) return;
    this.shakeTrauma = Math.min(1, this.shakeTrauma + amount);
  }

  private getVirtualWidth(): number {
    return (this.viewW / this.viewH) * VIRTUAL_HEIGHT;
  }

  private loop(ts: number): void {
    const rawDt = (ts - this.lastTs) / 1000;
    this.lastTs = ts;
    if (!this.suspended) {
      const dt = clampDt(rawDt);
      this.time += dt;
      this.update(dt);
      this.render();
    }

    this.rafId = requestAnimationFrame((nextTs) => this.loop(nextTs));
  }

  private update(dt: number): void {
    // Fade transition always updates
    if (Math.abs(this.fadeAlpha - this.fadeTarget) > 0.005) {
      const dir = this.fadeTarget > this.fadeAlpha ? 1 : -1;
      this.fadeAlpha = Math.max(0, Math.min(1, this.fadeAlpha + dir * dt * 1.8));
      if (this.fadeAlpha === this.fadeTarget && this.onFadeComplete) {
        const cb = this.onFadeComplete;
        this.onFadeComplete = null;
        cb();
      }
    }

    // Decay trauma in real time
    this.shakeTrauma = Math.max(0, this.shakeTrauma - dt * 1.9);

    // Toast / banners
    if (this.areaBannerTimer > 0) this.areaBannerTimer = Math.max(0, this.areaBannerTimer - dt);
    if (this.toastTimer > 0) {
      this.toastTimer = Math.max(0, this.toastTimer - dt);
      if (this.toastTimer === 0) this.toastText = null;
    }
    if (this.memoryPopup) {
      this.memoryPopup.timer -= dt;
      if (this.memoryPopup.timer <= 0) this.memoryPopup = null;
    }

    // Particles always update
    for (const p of this.particles) {
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }

    // Floating combat damage numbers always animate out cleanly
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life -= dt;
      if (ft.life <= 0) {
        this.floatingTexts.splice(i, 1);
      } else {
        ft.y += ft.vy * dt;
        ft.vy *= 0.94;
      }
    }

    // Weather always updates
    const vw = this.getVirtualWidth();
    for (const drop of this.weatherDrops) {
      if (this.area.weather === 'rain' || this.area.weather === 'heavyRain' || this.mode === 'title') {
        drop.y += drop.speed * dt;
        drop.x -= drop.speed * 0.14 * dt;
        if (drop.y > VIRTUAL_HEIGHT) {
          drop.y = -20;
          drop.x = Math.random() * (vw + 300);
        }
      } else if (this.area.weather === 'ash') {
        drop.y += (drop.speed * 0.08) * dt;
        drop.x += Math.sin(this.time + drop.y * 0.02) * 28 * dt;
        if (drop.y > VIRTUAL_HEIGHT) {
          drop.y = -10;
          drop.x = Math.random() * vw;
        }
      } else {
        drop.x += Math.sin(this.time * 0.5 + drop.y * 0.01) * 14 * dt;
        drop.y -= (drop.speed * 0.03) * dt;
        if (drop.y < -10) {
          drop.y = VIRTUAL_HEIGHT + 10;
          drop.x = Math.random() * vw;
        }
      }
    }

    // Swamp bubble ambient sound
    if (this.mode === 'playing' && this.areaId === 'swamp') {
      this.swampBubbleTimer -= dt;
      if (this.swampBubbleTimer <= 0) {
        this.audio.playSwampBubble();
        this.swampBubbleTimer = 2.6 + Math.random() * 3.8;
      }
    }

    // Distant station train horn ambient cue
    if (this.mode === 'playing' && this.areaId === 'station') {
      this.stationHornTimer -= dt;
      if (this.stationHornTimer <= 0) {
        this.audio.playTrainHorn();
        this.stationHornTimer = 11.5 + Math.random() * 6.5;
      }
    }

    // Always poll gamepad so ✕ / ○ / L1 / R1 / Options respond during dialogue, pause, and bag!
    if (this.mode !== 'title' && this.mode !== 'credits') {
      this.pollGamepad();
    }

    if (this.mode === 'title' || this.mode === 'paused' || this.mode === 'credits' || this.mode === 'gameover' || this.chestPopup !== null) {
      this.hudSyncTimer += dt;
      if (this.hudSyncTimer >= 0.2) {
        this.hudSyncTimer = 0;
        this.pushHudSnapshot();
      }
      return;
    }

    if (this.mode === 'intro') {
      this.introTimer += dt;
      if (this.introTimer < 4.4) {
        this.fadeAlpha = 1;
      } else if (this.introTimer < 6.0) {
        this.fadeAlpha = Math.max(0, 1 - (this.introTimer - 4.4) / 1.6);
        this.player.anim = { name: 'getUp', frame: 0, timer: this.introTimer - 4.4 };
      } else {
        this.fadeAlpha = 0;
        this.player.anim = { name: 'idle', frame: 0, timer: 0 };
        this.setMode('playing');
      }
      this.pushHudSnapshot();
      return;
    }

    if (this.mode === 'dialogue') {
      if (this.dialogue && !this.dialogue.complete) {
        const charsPerSec =
          this.settings.dialogueSpeed === 'slow'
            ? 24
            : this.settings.dialogueSpeed === 'fast'
            ? 85
            : 44;
        this.dialogueCharTimer += dt * charsPerSec;
        if (this.dialogueCharTimer >= 1) {
          const step = Math.floor(this.dialogueCharTimer);
          this.dialogueCharTimer -= step;
          const prev = this.dialogue.charIndex;
          this.dialogue.charIndex = Math.min(this.dialogue.fullText.length, prev + step);
          this.dialogue.visibleText = this.dialogue.fullText.slice(0, this.dialogue.charIndex);
          if (this.dialogue.charIndex > prev && this.dialogue.charIndex % 2 === 0) {
            this.audio.playDialogueBlip(this.dialogue.speaker);
          }
          if (this.dialogue.charIndex >= this.dialogue.fullText.length) {
            this.dialogue.complete = true;
          }
          this.pushHudSnapshot();
        }
      }
      // Ghosts softly animate
      this.updateGhosts(dt);
      return;
    }

    if (this.mode === 'cutscene') {
      this.updateCutsceneChoreography(dt);
      if (this.cutscene && !this.cutscene.complete) {
        const charsPerSec =
          this.settings.dialogueSpeed === 'slow'
            ? 26
            : this.settings.dialogueSpeed === 'fast'
            ? 88
            : 46;
        this.cutsceneCharTimer += dt * charsPerSec;
        if (this.cutsceneCharTimer >= 1) {
          const step = Math.floor(this.cutsceneCharTimer);
          this.cutsceneCharTimer -= step;
          const prev = this.cutscene.charIndex;
          this.cutscene.charIndex = Math.min(this.cutscene.fullText.length, prev + step);
          this.cutscene.visibleText = this.cutscene.fullText.slice(0, this.cutscene.charIndex);
          if (this.cutscene.charIndex > prev && this.cutscene.charIndex % 3 === 0) {
            const beat = this.cutscene.beats[this.cutscene.beatIndex];
            if (beat) this.audio.playDialogueBlip(beat.speaker);
          }
          if (this.cutscene.charIndex >= this.cutscene.fullText.length) {
            this.cutscene.complete = true;
          }
          this.pushHudSnapshot();
        }
      }
      return;
    }

    if (this.mode === 'ending') {
      this.updateEnding(dt);
      return;
    }

    // Playing simulation with hitstop
    this.playtimeSeconds += dt;
    if (this.doorTransition) {
      this.doorTransition = stepDoorTransition(this.doorTransition, dt);
      this.player.x = this.doorTransition.playerX;
      this.player.facing = 1;
      this.player.vx = 0;
      this.player.vy = 0;
      this.player.anim = {
        name: this.doorTransition.phase === 'walking' ? 'walk' : 'idle',
        frame: 0,
        timer: this.time,
      };
      this.fadeAlpha = Math.max(this.fadeAlpha, this.doorTransition.fadeAlpha);
      if (this.doorTransition.phase === 'done') {
        const nextArea = this.doorTransition.targetArea;
        this.doorTransition = null;
        this.startArea(nextArea, false);
        this.fadeAlpha = 1;
        this.fadeTarget = 0;
      }
      return;
    }
    if (this.hitstopTimer > 0) {
      this.hitstopTimer = Math.max(0, this.hitstopTimer - dt);
      return;
    }

    this.updateObstacles(dt);
    this.updatePlayer(dt);
    this.updateGhosts(dt);
    this.updateCutsceneTriggers();
    this.updateEnemies(dt);
    this.updateBoss(dt);
    this.updateProjectiles(dt);
    this.updateHazards(dt);
    this.updateSoulOrbs(dt);
    this.updateCheckpointsAndMemories();
    this.updateCamera(dt);

    // Clear edge-triggered inputs at end of sim tick
    this.justPressedKeys.clear();
    this.mouseAttackQueued = false;

    this.hudSyncTimer += dt;
    if (this.hudSyncTimer >= 0.08) {
      this.hudSyncTimer = 0;
      this.pushHudSnapshot();
    }
  }

  private updateEnding(dt: number): void {
    this.endingTimer += dt;
    this.updateGhosts(dt);
    // Fade in ghosts smoothly
    for (const g of this.ghosts) {
      g.alpha = Math.min(0.88, g.alpha + dt * 0.45);
    }

    if (this.endingStage === 'room') {
      this.player.x = approach(this.player.x, 450, 95 * dt);
      this.player.anim = {
        name: this.player.x < 448 ? 'walk' : 'idle',
        frame: 0,
        timer: this.endingTimer,
      };
      this.camX = Math.max(0, this.player.x - 360);
      if (this.player.x >= 448 && !this.endingDialogueFired) {
        this.endingDialogueFired = true;
        this.startDialogue('ending_room', () => {
          this.endingStage = 'walk';
          this.endingTimer = 0;
        });
      }
    } else if (this.endingStage === 'walk') {
      this.player.facing = 1;
      this.player.x = approach(this.player.x, 1130, 82 * dt);
      this.player.anim = { name: 'walk', frame: 0, timer: this.endingTimer };
      this.camX = Math.min(this.area.width - this.getVirtualWidth(), Math.max(0, this.player.x - 420));
      if (this.player.x > 820 && !this.endingPartingFired) {
        this.endingPartingFired = true;
        this.startDialogue('ending_parting', () => {
          if (!this.endingDawnFired) {
            this.endingDawnFired = true;
            this.startCutscene('scene_dawn', () => {
              this.endingStage = 'white';
              this.endingTimer = 0;
              this.audio.setTheme('ending');
              this.audio.playDawnShimmer();
              this.audio.setAmbient('rain');
              this.setMode('ending');
              markPart1Cleared();
            });
          } else {
            this.endingStage = 'white';
            this.endingTimer = 0;
            this.audio.setAmbient('rain');
          }
        });
      }
    } else if (this.endingStage === 'white') {
      if (this.endingTimer > 2.8) {
        this.endingStage = 'eye';
        this.endingTimer = 0;
      }
    } else if (this.endingStage === 'eye') {
      if (this.endingTimer > 3.4) {
        this.endingStage = 'quote';
        this.endingTimer = 0;
      }
    } else if (this.endingStage === 'quote') {
      if (this.endingTimer > 10.5) {
        this.endingStage = 'title';
        this.endingTimer = 0;
      }
    }
    this.endingHudTimer += dt;
    if (this.lastEndingStage !== this.endingStage || this.endingHudTimer >= 0.12) {
      this.lastEndingStage = this.endingStage;
      this.endingHudTimer = 0;
      this.pushHudSnapshot();
    }
  }

  private onGamepadConnected(e: GamepadEvent): void {
    this.detectController(e.gamepad, true);
  }

  private onGamepadDisconnected(): void {
    this.controllerConnected = false;
    this.isPlayStationController = false;
    this.padMoveDir = 0;
    this.padDownHeld = false;
    this.showToast(UI_STRINGS[this.settings.language].controllerDisconnectedToast);
    this.pushHudSnapshot();
  }

  private detectController(pad: Gamepad, announce: boolean): void {
    this.controllerConnected = true;
    const id = (pad.id || '').toLowerCase();
    this.isPlayStationController = /playstation|dualshock|dualsense|wireless controller|054c/.test(id);
    if (announce) {
      const ui = UI_STRINGS[this.settings.language];
      this.showToast(this.isPlayStationController ? ui.psConnectedToast : ui.controllerConnectedToast);
    }
    this.pushHudSnapshot();
  }

  private triggerRumble(strong = 0.5, weak = 0.25, duration = 120): void {
    if (!this.settings.screenShake) return;
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const pad = pads.find((p): p is Gamepad => p !== null);
    const actuator = (pad as Gamepad & {
      vibrationActuator?: { playEffect?: (type: string, params: Record<string, number>) => Promise<unknown> };
    })?.vibrationActuator;
    if (actuator?.playEffect) {
      void actuator.playEffect('dual-rumble', {
        startDelay: 0,
        duration,
        weakMagnitude: weak,
        strongMagnitude: strong,
      }).catch(() => undefined);
    }
  }

  public selectWeapon(id: WeaponId): void {
    if (!this.unlockedWeapons.includes(id)) return;
    if (this.activeWeaponId === id) return;
    this.activeWeaponId = id;
    this.audio.playMenuClick(true);
    this.pushHudSnapshot();
  }

  public cycleWeapon(dir: 1 | -1): void {
    if (this.unlockedWeapons.length <= 1) return;
    const idx = this.unlockedWeapons.indexOf(this.activeWeaponId);
    const next =
      this.unlockedWeapons[(idx + dir + this.unlockedWeapons.length) % this.unlockedWeapons.length];
    this.selectWeapon(next);
  }

  private pollGamepad(): void {
    const gp = this.gamepadPoller.poll(this.settings.gamepadBindings);
    if (!gp.connected) {
      this.padMoveDir = 0;
      this.padDownHeld = false;
      this.padUpHeld = false;
      return;
    }

    if (!this.controllerConnected) {
      this.controllerConnected = true;
      this.isPlayStationController = gp.isPlayStation;
      this.pushHudSnapshot();
    } else {
      this.isPlayStationController = gp.isPlayStation;
    }

    this.padMoveDir = gp.moveDir;
    this.padDownHeld = gp.downHeld;
    this.padUpHeld = gp.upHeld;

    const jumpPressed = gp.jumpPressed;
    const interactPressed = gp.interactPressed;
    const attackPressed = gp.attackPressed;
    const heavyPressed = gp.heavyPressed;
    const bagPressed = gp.bagPressed;
    const switchWeaponPressed = gp.switchWeaponPressed;
    const prevWeaponPressed = gp.prevWeaponPressed;
    const nextWeaponPressed = gp.nextWeaponPressed;
    const pausePressed = gp.pausePressed;

    // L1 (default) opens/closes Bag from playing or paused modes!
    if (bagPressed && (this.mode === 'playing' || this.mode === 'paused' || this.bagOpen)) {
      this.onBagToggle?.();
      return;
    }

    // While Bag modal is open, ignore gameplay actions (Circle/Pause can close it)
    if (this.bagOpen) {
      if (pausePressed || interactPressed) {
        this.onBagToggle?.();
      }
      return;
    }

    // In cutscene or dialogue: ✕ (jump) AND ○ (interact) both advance/skip smoothly!
    if (this.mode === 'cutscene') {
      if (jumpPressed || interactPressed) {
        this.advanceCutscene();
      } else if (pausePressed) {
        this.skipCutscene();
      }
      return;
    }

    if (this.mode === 'dialogue') {
      if (jumpPressed || interactPressed) {
        this.advanceDialogue();
      }
      return;
    }

    // Options / Start pause toggle
    if (pausePressed) {
      if (this.mode === 'playing') {
        this.audio.playMenuClick(false);
        this.clearInputs();
        this.setMode('paused');
      } else if (this.mode === 'paused') {
        this.resumeGame();
      }
      return;
    }

    if (this.mode !== 'playing') return;

    // Gameplay actions
    if (jumpPressed) this.justPressedKeys.add(this.settings.bindings.jump);
    if (interactPressed) this.justPressedKeys.add(this.settings.bindings.interact);
    if (attackPressed) this.justPressedKeys.add(this.settings.bindings.attack);
    if (heavyPressed) this.justPressedKeys.add(this.settings.bindings.heavyAttack);

    // R1 (default) cycles weapons forward! L2 / R2 also supported if distinct
    if (switchWeaponPressed) {
      this.cycleWeapon(1);
    } else if (prevWeaponPressed) {
      this.cycleWeapon(-1);
    } else if (nextWeaponPressed) {
      this.cycleWeapon(1);
    }
  }

  private isMoveLeft(): boolean {
    return (
      this.padMoveDir === -1 ||
      this.virtualMoveDir === -1 ||
      this.heldKeys.has(this.settings.bindings.left) ||
      this.heldKeys.has('ArrowLeft') ||
      this.heldKeys.has('KeyA')
    );
  }
  private isMoveRight(): boolean {
    return (
      this.padMoveDir === 1 ||
      this.virtualMoveDir === 1 ||
      this.heldKeys.has(this.settings.bindings.right) ||
      this.heldKeys.has('ArrowRight') ||
      this.heldKeys.has('KeyD')
    );
  }
  private isJumpJustPressed(): boolean {
    return (
      this.justPressedKeys.has(this.settings.bindings.jump) ||
      this.justPressedKeys.has('Space') ||
      this.justPressedKeys.has('ArrowUp') ||
      this.justPressedKeys.has('KeyW')
    );
  }
  private isDashJustPressed(): boolean {
    return (
      this.justPressedKeys.has(this.settings.bindings.dash) ||
      this.justPressedKeys.has('ShiftLeft') ||
      this.justPressedKeys.has('ShiftRight')
    );
  }
  private isAttackJustPressed(): boolean {
    return (
      this.mouseAttackQueued ||
      this.justPressedKeys.has(this.settings.bindings.attack) ||
      this.justPressedKeys.has('KeyJ')
    );
  }
  private isHeavyJustPressed(): boolean {
    return (
      this.justPressedKeys.has(this.settings.bindings.heavyAttack) ||
      this.justPressedKeys.has('KeyK')
    );
  }
  private isInteractJustPressed(): boolean {
    return (
      this.justPressedKeys.has(this.settings.bindings.interact) ||
      this.justPressedKeys.has('KeyE')
    );
  }
  private isSoulPulseJustPressed(): boolean {
    return (
      this.justPressedKeys.has(this.settings.bindings.soulPulse) ||
      this.justPressedKeys.has('KeyQ')
    );
  }

  private getSolids(): SolidSurface[] {
    const base: SolidSurface[] = this.area.platforms.filter((p) => {
      if (p.bossGate) return isBossArenaLocked(this.boss);
      if (p.puzzleGateId) return !this.solvedGates.has(p.puzzleGateId);
      return true;
    });
    for (const ob of this.obstacleStates) {
      if (ob.def.kind === 'movingPlatform') {
        base.push({ x: ob.x, y: ob.y, w: ob.def.w, h: ob.def.h, oneWay: true });
      } else if (ob.def.kind === 'crumbleBridge' && !ob.fallen) {
        base.push({ x: ob.x, y: ob.y, w: ob.def.w, h: ob.def.h, oneWay: true });
      }
    }
    for (const el of this.elevatorStates) {
      base.push({ x: el.x, y: el.y, w: el.def.w, h: el.def.h, oneWay: true });
    }
    return base;
  }

  private updateObstacles(dt: number): void {
    const p = this.player;
    const pBox: Rect = { x: p.x + 3, y: p.y + 4, w: p.w - 6, h: p.h - 4 };
    const pFootY = p.y + p.h;
    const pCenterX = p.x + p.w / 2;

    // Step T2 interactive elevators & carry standing player smoothly
    for (const el of this.elevatorStates) {
      const wasOnCab = p.onGround && isPlayerStandingOnElevator(el, p);
      const step = stepElevator(el, dt);
      if (wasOnCab && (step.dx !== 0 || step.dy !== 0)) {
        p.x += step.dx;
        p.y += step.dy;
      }
      if (step.arrived) {
        this.audio.playDoor();
        this.spawnParticles(el.x + el.def.w / 2, el.y, 6, '#c8b68e', 60, -40, 2.2, 0.35);
      }
    }

    for (const ob of this.obstacleStates) {
      const def = ob.def;
      ob.prevX = ob.x;
      ob.prevY = ob.y;
      const period = Math.max(0.8, def.period ?? 3.0);
      const phase = ((this.time / period + (def.phase ?? 0)) % 1 + 1) % 1;

      if (def.kind === 'movingPlatform') {
        const range = def.range ?? 90;
        const offset = Math.sin(phase * Math.PI * 2) * range * 0.5;
        if (def.axis === 'x') {
          ob.x = def.x + offset;
          ob.y = def.y;
        } else {
          ob.x = def.x;
          ob.y = def.y + offset;
        }
        // Carry player smoothly if standing atop platform
        const onTop =
          p.onGround &&
          pCenterX >= ob.prevX - 4 &&
          pCenterX <= ob.prevX + def.w + 4 &&
          Math.abs(pFootY - ob.prevY) <= 8;
        if (onTop) {
          p.x += ob.x - ob.prevX;
          p.y += ob.y - ob.prevY;
        }
      } else if (def.kind === 'crumbleBridge') {
        if (ob.crumbleState === 'solid') {
          ob.warning = false;
          ob.shakeOffset = 0;
          ob.fallen = false;
          ob.alpha = 1;
          const standing =
            p.onGround &&
            pCenterX >= def.x - 4 &&
            pCenterX <= def.x + def.w + 4 &&
            Math.abs(pFootY - def.y) <= 8;
          if (standing) {
            ob.crumbleState = 'shaking';
            ob.crumbleTimer = 0.7;
            ob.warning = true;
            this.audio.playLand(false);
            this.spawnParticles(def.x + def.w / 2, def.y + 10, 5, '#8c725e', 70, 90, 2.5, 0.3);
          }
        } else if (ob.crumbleState === 'shaking') {
          ob.crumbleTimer -= dt;
          ob.shakeOffset = Math.sin(this.time * 52) * 3.5;
          if (ob.crumbleTimer <= 0) {
            ob.crumbleState = 'fallen';
            ob.crumbleTimer = 2.9;
            ob.fallen = true;
            ob.warning = false;
            ob.shakeOffset = 0;
            this.spawnParticles(def.x + def.w / 2, def.y + 8, 12, '#6e5645', 140, 260, 3.5, 0.5);
          }
        } else {
          ob.crumbleTimer -= dt;
          ob.alpha = Math.max(0.16, 1 - Math.min(1, ob.crumbleTimer));
          if (ob.crumbleTimer <= 0) {
            ob.crumbleState = 'solid';
            ob.fallen = false;
            ob.alpha = 1;
            this.spawnParticles(def.x + def.w / 2, def.y + 6, 8, '#c8b498', 80, -70, 2.4, 0.35);
          }
        }
      } else if (def.kind === 'pendulum') {
        const maxAngle = def.range ?? 0.72;
        ob.angle = Math.sin(phase * Math.PI * 2) * maxAngle;
        const tipX = def.x - Math.sin(ob.angle) * def.h;
        const tipY = def.y + Math.cos(ob.angle) * def.h;
        const bladeRadius = Math.max(22, (def.w ?? 64) * 0.34);
        if (!p.dead && Math.hypot(pCenterX - tipX, p.y + p.h * 0.5 - tipY) < bladeRadius + 10) {
          const knockDir = pCenterX >= tipX ? 1 : -1;
          this.damagePlayer(def.damage ?? 16, knockDir);
        }
      } else if (def.kind === 'spikes') {
        ob.warning = phase >= 0.5 && phase < 0.68;
        ob.active = phase >= 0.68;
        if (!p.dead && ob.active) {
          const spikeBox: Rect = { x: def.x + 8, y: def.y + 8, w: def.w - 16, h: def.h - 8 };
          if (rectsOverlap(pBox, spikeBox)) {
            this.damagePlayer(def.damage ?? 14, -p.facing);
            p.vy = Math.min(p.vy, -320); // Fair upward hop so player doesn't get trapped on spikes!
            this.spawnParticles(pCenterX, def.y + 6, 6, '#dfe6f0', 110, -140, 2.5, 0.35);
          }
        }
      } else if (def.kind === 'crusher') {
        const range = def.range ?? 136;
        if (phase < 0.38) {
          ob.y = def.y;
          ob.warning = false;
          ob.shakeOffset = 0;
          ob.active = false;
        } else if (phase < 0.54) {
          ob.y = def.y;
          ob.warning = true;
          ob.shakeOffset = Math.sin(this.time * 48) * 2.5;
          ob.active = false;
        } else if (phase < 0.66) {
          const t = (phase - 0.54) / 0.12;
          ob.y = def.y + range * (t * t);
          ob.warning = false;
          ob.shakeOffset = 0;
          ob.active = true;
          if (t > 0.9 && ob.prevY < def.y + range * 0.9) {
            this.spawnParticles(def.x + def.w / 2, def.y + def.h + range, 12, '#8a8f99', 165, -80, 3.2, 0.42);
            if (Math.abs(pCenterX - (def.x + def.w / 2)) < 460) {
              this.addShake(0.2);
              this.audio.playLand(true);
            }
          }
        } else if (phase < 0.78) {
          ob.y = def.y + range;
          ob.active = true;
          ob.warning = false;
        } else {
          const t = (phase - 0.78) / 0.22;
          ob.y = def.y + range * (1 - t);
          ob.active = false;
          ob.warning = false;
        }
        if (!p.dead && ob.active) {
          const blockBox: Rect = { x: ob.x + 6, y: ob.y + 8, w: def.w - 12, h: def.h - 8 };
          if (rectsOverlap(pBox, blockBox)) {
            this.damagePlayer(def.damage ?? 22, pCenterX >= ob.x + def.w / 2 ? 1 : -1);
            p.vy = Math.min(p.vy, -240);
          }
        }
      }
    }
  }

  private recomputeSolvedGates(announce = true): void {
    const nodes = this.area.puzzleNodes ?? [];
    if (nodes.length === 0) return;
    const groups = new Map<string, { total: number; lit: number }>();
    for (const n of nodes) {
      const g = groups.get(n.gateId) ?? { total: 0, lit: 0 };
      g.total++;
      if (this.activatedPuzzleNodes.has(n.id)) g.lit++;
      groups.set(n.gateId, g);
    }
    for (const [gateId, counts] of groups.entries()) {
      if (counts.lit >= counts.total && !this.solvedGates.has(gateId)) {
        this.solvedGates.add(gateId);
        if (announce) {
          this.audio.playCheckpoint();
          this.addShake(0.32);
          this.triggerRumble(0.55, 0.35, 220);
          this.showToast(UI_STRINGS[this.settings.language].puzzleSolvedToast);
          this.saveToSlot(this.activeSlot, false);
        }
      }
    }
  }

  private activatePuzzleNode(id: string): boolean {
    const node = this.area.puzzleNodes?.find((n) => n.id === id);
    if (!node || this.activatedPuzzleNodes.has(id)) return false;
    this.activatedPuzzleNodes.add(id);
    if (node.kind === 'lever') {
      this.leverAnimTimes.set(id, this.time);
    }
    this.interactAnimName =
      node.kind === 'lever'
        ? 'pullLever'
        : node.kind === 'brazier'
        ? 'kindleBrazier'
        : 'reachMemory';
    this.interactAnimTimer = 0.46;
    this.player.anim = { name: this.interactAnimName, frame: 0, timer: 0 };
    if (node.kind === 'brazier') this.audio.playFireIgnite();
    else this.audio.playCheckpoint();
    this.triggerRumble(0.35, 0.2, 110);
    this.spawnParticles(node.x, node.y - 42, 20, '#f2d8a0', 180, -40, 3.5, 0.6);
    this.recomputeSolvedGates(true);
    this.pushHudSnapshot();
    return true;
  }

  private updatePlayer(dt: number): void {
    const p = this.player;

    // Delayed ghost HP drain bar
    p.ghostHp = approach(p.ghostHp, p.hp, 42 * dt);

    // Passive slow soul trickle
    if (!p.dead) {
      p.soul = Math.min(p.maxSoul, p.soul + dt * 3.2);
    }

    if (p.dead) {
      p.deathTimer += dt;
      p.anim.name = 'death';
      p.anim.timer = p.deathTimer;
      if (p.deathTimer >= 0.72) {
        this.setMode('gameover');
      }
      return;
    }

    p.invulnTimer = Math.max(0, p.invulnTimer - dt);
    p.dashCooldown = Math.max(0, p.dashCooldown - dt);
    p.soulPulseCooldown = Math.max(0, p.soulPulseCooldown - dt);
    p.soulPulseWaveTimer = Math.max(0, p.soulPulseWaveTimer - dt);
    p.hurtTimer = Math.max(0, p.hurtTimer - dt);

    // Squash & stretch recovery
    p.scaleX = approach(p.scaleX, 1, 5.2 * dt);
    p.scaleY = approach(p.scaleY, 1, 5.2 * dt);

    // Interaction check first
    if (this.isInteractJustPressed()) {
      if (this.tryInteract()) return;
    }

    // T2 Real Climbable Ladders (W / ArrowUp / Gamepad Up / Virtual Up)
    const climbUpHeld =
      this.padUpHeld || this.virtualUpHeld || this.heldKeys.has('ArrowUp') || this.heldKeys.has('KeyW');
    const climbDownHeld =
      this.padDownHeld || this.virtualDownHeld || this.heldKeys.has('ArrowDown') || this.heldKeys.has('KeyS');
    if (this.activeLadder) {
      // Allow jumping cleanly off mid-climb
      if (this.isJumpJustPressed()) {
        this.activeLadder = null;
        p.vy = PLAYER_PHYSICS.jumpVelocity * 0.92;
        p.onGround = false;
        this.audio.playJump(false);
      } else {
        const res = stepLadderClimb(p, this.activeLadder, climbUpHeld, climbDownHeld, dt);
        p.x = res.x;
        p.y = res.y;
        p.vx = 0;
        p.vy = 0;
        p.onGround = res.detached === 'top' || res.detached === 'bottom';
        p.anim.name = 'climb';
        if (res.moved) {
          p.anim.timer += dt;
        }
        if (res.detached !== 'none') {
          this.activeLadder = null;
          p.anim.name = 'idle';
        }
        return;
      }
    } else if (
      this.ladders.length > 0 &&
      p.attackTimer <= 0 &&
      p.hurtTimer <= 0 &&
      p.dashTimer <= 0 &&
      (climbUpHeld || (climbDownHeld && !p.onGround))
    ) {
      const hitLad = findLadderForPlayer(this.ladders, p);
      if (hitLad) {
        const nearTopAndGoingUp = climbUpHeld && p.y + p.h <= hitLad.topY + 6;
        if (!nearTopAndGoingUp) {
          this.activeLadder = hitLad;
          p.vx = 0;
          p.vy = 0;
          p.onGround = false;
          p.anim = { name: 'climb', frame: 0, timer: 0 };
          return;
        }
      }
    }

    // Soul Pulse (heal + knockback AoE + boss shield break!)
    if (
      this.isSoulPulseJustPressed() &&
      p.soulPulseCooldown <= 0 &&
      p.soul >= PLAYER_PHYSICS.soulPulseCost
    ) {
      p.soul -= PLAYER_PHYSICS.soulPulseCost;
      p.soulPulseCooldown = PLAYER_PHYSICS.soulPulseCooldown;
      p.soulPulseWaveTimer = 0.42;
      p.hp = Math.min(p.maxHp, p.hp + PLAYER_PHYSICS.soulPulseHeal);
      p.anim = { name: 'soulPulse', frame: 0, timer: 0 };
      this.audio.playSoulPulse();
      this.addShake(0.28);
      this.spawnParticles(p.x + p.w / 2, p.y + p.h / 2, 18, '#b8d7f5', 220, -20, 4, 0.5);
      this.applySoulPulseDamage();
    }

    // Dash input
    if (this.isDashJustPressed() && p.dashCooldown <= 0 && p.dashTimer <= 0 && p.hurtTimer <= 0) {
      p.dashTimer = PLAYER_PHYSICS.dashDuration;
      p.dashCooldown = PLAYER_PHYSICS.dashCooldown;
      p.invulnTimer = Math.max(p.invulnTimer, PLAYER_PHYSICS.dashDuration + 0.08);
      p.vx = p.facing * PLAYER_PHYSICS.dashSpeed;
      p.vy = 0;
      p.scaleX = 1.24;
      p.scaleY = 0.8;
      this.audio.playDash();
      this.spawnParticles(p.x + p.w / 2, p.y + p.h / 2, 8, '#8ba0ba', 110, 0, 3, 0.25);
    }

    // Attack inputs with 3-hit combo chain, dash thrust, & aerial plunge!
    const weapon = WEAPONS[this.activeWeaponId];
    if (p.comboResetTimer > 0 && p.attackTimer <= 0) {
      p.comboResetTimer = Math.max(0, p.comboResetTimer - dt);
      if (p.comboResetTimer === 0) p.comboStep = 0;
    }
    if (this.areaId !== 'prologue' && p.attackTimer <= 0 && p.hurtTimer <= 0) {
      if (this.isHeavyJustPressed()) {
        if (!p.onGround) {
          p.attackKind = 'airPlunge';
          p.vy = Math.max(p.vy, 540);
          p.attackTimer = weapon.heavyDuration * 0.92;
          p.attackHitDone = false;
          p.anim = { name: 'attackPlunge', frame: 0, timer: 0 };
        } else {
          p.attackKind = 'heavy';
          p.attackTimer = weapon.heavyDuration;
          p.attackHitDone = false;
          p.anim = { name: 'attackHeavy', frame: 0, timer: 0 };
        }
        p.comboStep = 0;
        if (p.onGround) p.vx = p.facing * Math.max(Math.abs(p.vx), 165);
        this.audio.playSwing(true, this.activeWeaponId);
      } else if (this.isAttackJustPressed()) {
        if (p.dashTimer > 0) {
          p.attackKind = 'dashThrust';
          p.attackTimer = weapon.lightDuration * 0.9;
          p.attackHitDone = false;
          p.comboStep = 1;
          p.anim = { name: 'attackDash', frame: 0, timer: 0 };
          p.vx = p.facing * 310;
          this.audio.playSwing(true, this.activeWeaponId);
        } else if (p.comboStep === 1) {
          p.attackKind = 'light2';
          p.attackTimer = weapon.lightDuration * 0.95;
          p.attackHitDone = false;
          p.comboStep = 2;
          p.anim = { name: 'attackLight2', frame: 0, timer: 0 };
          if (p.onGround) p.vx = p.facing * 145;
          this.audio.playSwing(false, this.activeWeaponId);
        } else if (p.comboStep === 2) {
          p.attackKind = 'light3';
          p.attackTimer = weapon.lightDuration * 1.18;
          p.attackHitDone = false;
          p.comboStep = 0;
          p.anim = { name: 'attackLight3', frame: 0, timer: 0 };
          if (p.onGround) p.vx = p.facing * 205;
          this.audio.playSwing(true, this.activeWeaponId);
        } else {
          p.attackKind = 'light';
          p.attackTimer = weapon.lightDuration;
          p.attackHitDone = false;
          p.comboStep = 1;
          p.anim = { name: 'attackLight', frame: 0, timer: 0 };
          if (p.onGround) p.vx = p.facing * 120;
          this.audio.playSwing(false, this.activeWeaponId);
        }
        p.comboResetTimer = 0.72;
      }
    }

    // Active attack hitbox check
    if (p.attackTimer > 0) {
      const prevTimer = p.attackTimer;
      p.attackTimer = Math.max(0, p.attackTimer - dt);
      const isHeavyLike = p.attackKind === 'heavy' || p.attackKind === 'airPlunge';
      const total = isHeavyLike ? weapon.heavyDuration : weapon.lightDuration;
      const progress = 1 - p.attackTimer / total;
      if (!p.attackHitDone && progress >= (isHeavyLike ? 0.36 : 0.24)) {
        p.attackHitDone = true;
        this.executePlayerAttack(
          isHeavyLike || p.attackKind === 'light3',
          p.dashTimer > 0 || p.attackKind === 'dashThrust'
        );
      }
      if (prevTimer > 0 && p.attackTimer === 0) {
        p.anim.name = 'idle';
      }
    }

    // Horizontal motion
    const moveDir = (this.isMoveRight() ? 1 : 0) - (this.isMoveLeft() ? 1 : 0);
    if (p.dashTimer > 0) {
      p.dashTimer = Math.max(0, p.dashTimer - dt);
      p.vx = p.facing * PLAYER_PHYSICS.dashSpeed;
      p.vy = 0;
    } else if (p.hurtTimer <= 0) {
      if (moveDir !== 0) p.facing = moveDir as 1 | -1;
      const targetSpeed = moveDir * PLAYER_PHYSICS.moveSpeed;
      const accel = p.onGround
        ? moveDir !== 0
          ? PLAYER_PHYSICS.accelGround
          : PLAYER_PHYSICS.decelGround
        : moveDir !== 0
        ? PLAYER_PHYSICS.accelAir
        : PLAYER_PHYSICS.decelAir;
      p.vx = approach(p.vx, targetSpeed, accel * dt);
    }

    // Coyote time & jump buffering
    if (p.onGround) {
      p.coyoteTimer = PLAYER_PHYSICS.coyoteTime;
      p.jumpsRemaining = 1;
    } else {
      p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);
    }

    if (this.isJumpJustPressed()) {
      p.jumpBufferTimer = PLAYER_PHYSICS.jumpBufferTime;
    } else {
      p.jumpBufferTimer = Math.max(0, p.jumpBufferTimer - dt);
    }

    if (p.jumpBufferTimer > 0 && p.hurtTimer <= 0) {
      const jumpType = canExecuteJump(p.onGround, p.coyoteTimer, p.jumpsRemaining);
      if (jumpType) {
        p.jumpBufferTimer = 0;
        p.coyoteTimer = 0;
        if (jumpType === 'ground') {
          p.vy = PLAYER_PHYSICS.jumpVelocity;
          p.onGround = false;
          this.audio.playJump(false);
          this.spawnParticles(p.x + p.w / 2, p.y + p.h, 5, '#6d7582', 65, 160, 2.5, 0.3);
        } else {
          p.vy = PLAYER_PHYSICS.doubleJumpVelocity;
          p.jumpsRemaining = 0;
          this.audio.playJump(true);
          this.spawnParticles(p.x + p.w / 2, p.y + p.h, 8, '#bfd9f2', 110, 40, 3, 0.35);
          p.anim = { name: 'doubleJump', frame: 0, timer: 0 };
        }
        p.scaleX = 0.84;
        p.scaleY = 1.18;
      }
    }

    // Gravity
    if (p.dashTimer <= 0) {
      const g = p.vy > 0 ? PLAYER_PHYSICS.gravity * PLAYER_PHYSICS.fallGravityMult : PLAYER_PHYSICS.gravity;
      p.vy = Math.min(PLAYER_PHYSICS.maxFallSpeed, p.vy + g * dt);
    }

    const wasGround = p.onGround;
    const prevVy = p.vy;
    const dropThrough = this.padDownHeld || this.virtualDownHeld || this.heldKeys.has('ArrowDown') || this.heldKeys.has('KeyS');
    resolveAxisCollisions(p, dt, this.getSolids(), this.area.width, dropThrough);
    if (this.boss && isBossArenaLocked(this.boss)) {
      clampPlayerToBossArena(p, this.boss.def.arenaMinX, this.boss.def.arenaMaxX);
    }

    // Landing feedback
    if (!wasGround && p.onGround) {
      const heavyLand = prevVy > 430;
      p.scaleX = heavyLand ? 1.24 : 1.14;
      p.scaleY = heavyLand ? 0.76 : 0.86;
      this.playerLandTimer = heavyLand ? 0.18 : 0.1;
      this.audio.playLand(heavyLand);
      this.spawnParticles(p.x + p.w / 2, p.y + p.h, heavyLand ? 9 : 4, '#59606e', 75, 140, 2.5, 0.32);
    }

    // Footsteps synced to ground movement
    if (p.onGround && Math.abs(p.vx) > 35) {
      p.stepTimer -= dt * (Math.abs(p.vx) / 210);
      if (p.stepTimer <= 0) {
        this.audio.playFootstep(Math.abs(p.vx) > 220);
        p.stepTimer = 0.34;
      }
    }

    // Pitfall check
    if (p.y > this.area.pitKillY) {
      this.damagePlayer(28, 0, true);
      if (!p.dead) {
        p.x = this.checkpointX;
        p.y = this.checkpointY - 12;
        p.vx = 0;
        p.vy = 0;
      }
    }

    // Animation state resolution
    const prevAnimName = p.anim.name;
    p.anim.timer += dt;
    if (this.interactAnimTimer > 0) {
      this.interactAnimTimer = Math.max(0, this.interactAnimTimer - dt);
    }
    if (this.playerLandTimer > 0) {
      this.playerLandTimer = Math.max(0, this.playerLandTimer - dt);
    }
    if (p.hurtTimer > 0) {
      p.anim.name = 'hurt';
    } else if (p.soulPulseWaveTimer > 0) {
      p.anim.name = 'soulPulse';
    } else if (p.attackTimer > 0) {
      p.anim.name =
        p.attackKind === 'heavy'
          ? 'attackHeavy'
          : p.attackKind === 'airPlunge'
          ? 'attackPlunge'
          : p.attackKind === 'light2'
          ? 'attackLight2'
          : p.attackKind === 'light3'
          ? 'attackLight3'
          : p.attackKind === 'dashThrust'
          ? 'attackDash'
          : 'attackLight';
    } else if (p.dashTimer > 0) {
      p.anim.name = 'dash';
    } else if (this.interactAnimTimer > 0 && p.onGround && Math.abs(p.vx) < 90) {
      p.anim.name = this.interactAnimName;
    } else if (!p.onGround) {
      p.anim.name = p.vy < 0 ? (p.jumpsRemaining === 0 ? 'doubleJump' : 'jump') : 'fall';
    } else if (this.playerLandTimer > 0 && Math.abs(p.vx) < 140) {
      p.anim.name = 'land';
    } else if (Math.abs(p.vx) > 24) {
      p.anim.name = Math.abs(p.vx) > 220 ? 'run' : 'walk';
    } else if (dropThrough) {
      p.anim.name = 'crouch';
    } else {
      p.anim.name = 'idle';
    }
    if (
      p.anim.name !== prevAnimName &&
      (p.anim.name === 'jump' || p.anim.name === 'land' || p.anim.name === 'doubleJump')
    ) {
      p.anim.timer = 0;
    }
  }

  private executePlayerAttack(isHeavy: boolean, isDash: boolean): void {
    const p = this.player;
    const weapon = WEAPONS[this.activeWeaponId];
    const reach = isHeavy ? weapon.heavyReach : weapon.reach;
    const hitbox: Rect = {
      x: p.facing === 1 ? p.x + p.w * 0.5 : p.x + p.w * 0.5 - reach,
      y: p.y - 10,
      w: reach,
      h: p.h + 20,
    };

    const lanternBonus = computeLanternBonusDamage(this.soulsCollected);
    const baseDmg = (isHeavy ? weapon.heavyDamage : weapon.lightDamage) + lanternBonus;
    let landedAny = false;

    // Allow striking braziers, runes, and corruption totems directly with your weapon!
    for (const node of this.area.puzzleNodes ?? []) {
      if (!node.hitToActivate || this.activatedPuzzleNodes.has(node.id)) continue;
      if (rectsOverlap(hitbox, { x: node.x - 20, y: node.y - 72, w: 40, h: 72 })) {
        this.activatePuzzleNode(node.id);
        landedAny = true;
      }
    }

    for (const e of this.enemies) {
      if (e.state === 'dead') continue;
      if (rectsOverlap(hitbox, e)) {
        const dmg = computeAttackDamage(baseDmg, isHeavy, isDash, false);
        e.hp -= dmg;
        e.vx = p.facing * (isHeavy ? 210 : 125) * weapon.knockbackMult;
        e.vy = -90 * Math.min(1.4, weapon.knockbackMult);
        p.soul = Math.min(p.maxSoul, p.soul + weapon.soulGain + (isHeavy ? 4 : 0));
        if (weapon.lifesteal > 0) {
          p.hp = Math.min(p.maxHp, p.hp + weapon.lifesteal);
        }
        landedAny = true;
        this.spawnParticles(e.x + e.w / 2, e.y + e.h / 2, isHeavy ? 14 : 8, weapon.slashColor, 220, 120, 3, 0.35);
        this.spawnFloatingDamage(e.x + e.w / 2, e.y - 6, dmg, isHeavy, isHeavy ? '#ffd478' : '#f4efe4');
        this.recordBestiaryEncounter(e.kind);
        if (e.hp <= 0) {
          e.state = 'dead';
          e.deadTimer = 0;
          this.enemiesDefeated++;
          this.defeatedEnemyCounts[e.kind] = (this.defeatedEnemyCounts[e.kind] ?? 0) + 1;
          this.spawnSoulOrbs(e.x + e.w / 2, e.y + e.h * 0.4, getSoulDropCount(e.kind));
          this.spawnParticles(e.x + e.w / 2, e.y + e.h / 2, 20, '#8ba0ba', 240, 80, 3.5, 0.55);
        } else {
          e.state = 'hurt';
          e.stateTimer = 0.24;
        }
      }
    }

    if (this.boss && this.boss.active && !this.boss.defeated) {
      const b = this.boss;
      if (rectsOverlap(hitbox, b)) {
        const canBreakShield = isHeavy || weapon.breaksShieldOnLight;
        const dmg = computeAttackDamage(baseDmg, canBreakShield, isDash, b.shieldActive);
        if (b.shieldActive && canBreakShield) {
          b.shieldActive = false;
          this.audio.playShieldBreak();
          this.spawnParticles(b.x + b.w / 2, b.y + b.h / 2, 26, '#cfe6fa', 290, 90, 4, 0.55);
          this.addShake(0.45);
          this.triggerRumble(0.65, 0.4, 160);
        }
        b.hp -= dmg;
        b.hitFlashTimer = 0.11;
        this.spawnFloatingDamage(
          b.x + b.w / 2,
          b.y + 8,
          dmg,
          isHeavy || canBreakShield,
          b.shieldActive ? '#9ec4e6' : isHeavy ? '#ffd478' : '#f4efe4'
        );
        p.soul = Math.min(p.maxSoul, p.soul + weapon.soulGain);
        if (weapon.lifesteal > 0) {
          p.hp = Math.min(p.maxHp, p.hp + weapon.lifesteal);
        }
        landedAny = true;
        this.spawnParticles(
          b.x + b.w / 2,
          b.y + b.h * 0.5,
          isHeavy ? 16 : 9,
          b.shieldActive ? '#9bb8d4' : weapon.heavyColor,
          240,
          110,
          3.5,
          0.38
        );
        this.checkBossPhaseAndDefeat(b);
      }
    }

    if (landedAny) {
      this.audio.playHit(isHeavy, this.activeWeaponId);
      this.hitstopTimer = isHeavy ? 0.062 : 0.032;
      this.addShake(isHeavy ? 0.36 : 0.16);
      this.triggerRumble(isHeavy ? 0.55 : 0.22, isHeavy ? 0.3 : 0.12, isHeavy ? 120 : 65);
    }
  }

  private applySoulPulseDamage(): void {
    const cx = this.player.x + this.player.w / 2;
    const cy = this.player.y + this.player.h / 2;
    const r = PLAYER_PHYSICS.soulPulseRadius;

    for (const e of this.enemies) {
      if (e.state === 'dead') continue;
      const dist = Math.hypot(e.x + e.w / 2 - cx, e.y + e.h / 2 - cy);
      if (dist <= r) {
        e.hp -= PLAYER_PHYSICS.soulPulseDamage;
        e.vx = Math.sign(e.x - this.player.x) * 260;
        e.vy = -120;
        this.spawnFloatingDamage(e.x + e.w / 2, e.y - 6, PLAYER_PHYSICS.soulPulseDamage, true, '#a8dcff');
        this.recordBestiaryEncounter(e.kind);
        if (e.hp <= 0) {
          e.state = 'dead';
          e.deadTimer = 0;
          this.enemiesDefeated++;
          this.defeatedEnemyCounts[e.kind] = (this.defeatedEnemyCounts[e.kind] ?? 0) + 1;
          this.spawnSoulOrbs(e.x + e.w / 2, e.y + e.h * 0.4, getSoulDropCount(e.kind));
        } else {
          e.state = 'hurt';
          e.stateTimer = 0.3;
        }
      }
    }

    if (this.boss && this.boss.active && !this.boss.defeated) {
      const dist = Math.hypot(this.boss.x + this.boss.w / 2 - cx, this.boss.y + this.boss.h / 2 - cy);
      if (dist <= r + 40) {
        if (this.boss.shieldActive) this.audio.playShieldBreak();
        this.boss.shieldActive = false;
        this.boss.hp -= PLAYER_PHYSICS.soulPulseDamage;
        this.boss.hitFlashTimer = 0.14;
        this.checkBossPhaseAndDefeat(this.boss);
      }
    }
  }

  private checkBossPhaseAndDefeat(b: BossRuntime): void {
    const newPhase = computeBossPhase(b.def.id, b.hp, b.maxHp);
    if (newPhase > b.phase && b.hp > 0) {
      b.phase = newPhase;
      this.hitstopTimer = 0.075;
      this.addShake(0.48);
      this.audio.playBossRoar();
      this.audio.setTheme('boss_intense');
      this.spawnParticles(b.x + b.w / 2, b.y + b.h / 2, 28, '#e89d9d', 310, 80, 4.5, 0.7);
      if (!b.midDialogueFired && b.def.midDialogueId && newPhase === 2) {
        b.midDialogueFired = true;
        this.startDialogue(b.def.midDialogueId);
      }
    }

    if (b.hp <= 0 && !b.defeated) {
      b.hp = 0;
      b.defeated = true;
      b.state = 'dead';
      b.deadTimer = 0;
      b.silenceTimer = 1.6;
      b.postDialogueQueued = true;
      b.clones = [];
      this.projectiles = [];
      this.hazards = [];
      this.defeatedBosses.add(b.def.id);
      if (b.def.id === 'despair') {
        markPart1Cleared();
      }
      this.spawnSoulOrbs(b.x + b.w / 2, b.y + b.h * 0.4, getSoulDropCount('boss'));
      this.hitstopTimer = 0.08;
      this.addShake(0.55);
      // Silence beat after boss defeat before final dialogue!
      this.audio.setTheme('silence');
      this.spawnParticles(b.x + b.w / 2, b.y + b.h / 2, 42, '#dce6f2', 260, 40, 4, 1.1);
      // Unlock exit door
      const exit = this.area.props.find((pr) => pr.kind === 'exitDoor' || pr.kind === 'whiteDoor');
      if (exit) exit.locked = false;
      this.updateObjective();
      this.saveToSlot(this.activeSlot, false);
    }
  }

  private damagePlayer(amount: number, knockDir: number, ignoreInvuln = false): void {
    const p = this.player;
    if (p.dead || (!ignoreInvuln && p.invulnTimer > 0)) return;
    p.hp = Math.max(0, p.hp - amount);
    this.damageTaken += amount;
    p.invulnTimer = PLAYER_PHYSICS.invulnDuration;
    p.hurtTimer = 0.24;
    if (knockDir !== 0) {
      p.vx = knockDir * 240;
      p.vy = -190;
    }
    this.audio.playPlayerHurt();
    this.hitstopTimer = 0.055;
    this.addShake(0.38);
    this.spawnParticles(p.x + p.w / 2, p.y + p.h / 2, 12, '#cf5959', 180, 120, 3, 0.38);

    if (p.hp <= 0) {
      p.dead = true;
      p.deathTimer = 0;
      this.deathReasonKey = ignoreInvuln ? 'deathFall' : 'deathSlain';
    }
    this.pushHudSnapshot();
  }

  private tryInteract(): boolean {
    const p = this.player;
    const pBox: Rect = { x: p.x - 28, y: p.y - 20, w: p.w + 56, h: p.h + 36 };

    // Check weapon shrine pickups
    for (const wp of this.area.weaponPickups ?? []) {
      if (this.unlockedWeapons.includes(wp.weaponId)) continue;
      if (Math.hypot(p.x + p.w / 2 - wp.x, p.y + p.h / 2 - (wp.y - 36)) < 68) {
        this.collectWeapon(wp.weaponId, wp.dialogueId);
        return true;
      }
    }

    // Check environmental puzzle nodes
    for (const node of this.area.puzzleNodes ?? []) {
      if (this.activatedPuzzleNodes.has(node.id)) continue;
      if (Math.hypot(p.x + p.w / 2 - node.x, p.y + p.h / 2 - (node.y - 32)) < 68) {
        this.activatePuzzleNode(node.id);
        return true;
      }
    }

    // Check streamlined souls-only treasure chests (instant burst, no lore popup)
    const chestMatch = findNearbyChest(this.chests, this.openedChests, p);
    if (chestMatch) {
      this.openedChests.add(chestMatch.id);
      this.chestAnimTimes.set(chestMatch.id, this.time);
      p.facing = chestMatch.x >= p.x + p.w / 2 ? 1 : -1;
      p.anim = { name: 'interact', frame: 0, timer: 0 };
      this.audio.playSoulPickup(2);
      this.spawnSoulOrbs(chestMatch.x, chestMatch.y - 20, chestMatch.souls);
      this.spawnParticles(chestMatch.x, chestMatch.y - 22, 18, '#b8e2ff', 155, -100, 3, 0.55);
      this.floatingTexts.push({
        x: chestMatch.x,
        y: chestMatch.y - 44,
        vy: -42,
        text: `+${chestMatch.souls}`,
        color: '#b8e2ff',
        life: 0.95,
        maxLife: 0.95,
        big: true,
      });
      this.saveToSlot(this.activeSlot, false);
      this.pushHudSnapshot();
      return true;
    }

    // Check T3 safe story interaction props (interact & bossDefeated anchors)
    const storyMatch = findStoryPropInteraction(
      this.storyProps,
      this.triggeredEvents,
      this.defeatedBosses,
      p
    );
    if (storyMatch) {
      this.triggeredEvents.add(storyMatch.eventId);
      const linkedGhost = this.ghosts.find((g) => g.id === storyMatch.eventId);
      if (linkedGhost) linkedGhost.triggered = true;
      p.facing = storyMatch.x >= p.x + p.w / 2 ? 1 : -1;
      p.anim = { name: 'interact', frame: 0, timer: 0 };
      this.spawnParticles(storyMatch.x, storyMatch.y - 26, 14, '#f2d896', 90, -70, 2.8, 0.55);
      this.saveToSlot(this.activeSlot, false);
      if (storyMatch.eventKind === 'cutscene' && storyMatch.cutsceneId) {
        this.startCutscene(storyMatch.cutsceneId, () => {
          this.setMode('playing');
        });
        return true;
      }
      if (storyMatch.eventKind === 'ghost' && storyMatch.dialogueId) {
        this.audio.playGhostCue(true);
        this.startDialogue(storyMatch.dialogueId, () => {
          if (linkedGhost && linkedGhost.disappearAfter) {
            linkedGhost.fadingOut = true;
            this.audio.playGhostCue(false);
          }
        });
        return true;
      }
    }

    // Check interactive T2 elevators (ride or call from station)
    const liftMatch = findElevatorInteraction(this.elevatorStates, p);
    if (liftMatch) {
      liftMatch.runtime.targetT = liftMatch.nextTarget;
      liftMatch.runtime.moving = true;
      this.audio.playDoor();
      return true;
    }

    // Check props
    for (const prop of this.area.props) {
      if (!rectsOverlap(pBox, prop)) continue;
      if ((prop.kind === 'exitDoor' || prop.kind === 'whiteDoor') && prop.opensToArea) {
        if (prop.locked) continue;
        if (this.doorTransition) return true;
        this.clearInputs();
        this.audio.playDoor();
        this.doorTransition = createDoorTransition(
          prop.opensToArea,
          prop.x,
          prop.y,
          prop.w,
          prop.h,
          p.x,
          p.w
        );
        this.spawnParticles(
          prop.x + prop.w / 2,
          prop.y + prop.h * 0.55,
          20,
          DOOR_THEMES[this.areaId]?.particleColor ?? '#f5e2ba',
          120,
          -80,
          3.2,
          0.75
        );
        return true;
      }
      if (prop.dialogueId) {
        p.facing = prop.x + prop.w / 2 >= p.x + p.w / 2 ? 1 : -1;
        p.anim = { name: 'interact', frame: 0, timer: 0 };
        this.spawnParticles(prop.x + prop.w / 2, prop.y + prop.h * 0.45, 7, '#e8d8b4', 65, -55, 2.2, 0.4);
        this.startDialogue(prop.dialogueId);
        return true;
      }
    }
    return false;
  }

  private collectWeapon(weaponId: WeaponId, dialogueId?: string): void {
    if (this.unlockedWeapons.includes(weaponId)) return;
    this.unlockedWeapons = [...this.unlockedWeapons, weaponId];
    this.activeWeaponId = weaponId;
    const wDef = WEAPONS[weaponId];
    this.audio.playCheckpoint();
    this.triggerRumble(0.45, 0.35, 220);
    this.spawnParticles(this.player.x + this.player.w / 2, this.player.y + 12, 26, wDef.accentColor, 240, 40, 4, 0.7);
    this.showToast(
      `${UI_STRINGS[this.settings.language].weaponUnlockedToast}: ${
        this.settings.language === 'ar' ? wDef.nameAr : wDef.nameEn
      }`
    );
    this.saveToSlot(this.activeSlot, false);
    if (dialogueId) this.startDialogue(dialogueId);
    else this.pushHudSnapshot();
  }

  private updateGhosts(dt: number): void {
    for (const g of this.ghosts) {
      if (g.fadingOut) {
        g.alpha = Math.max(0, g.alpha - dt * 0.75);
        if (g.alpha <= 0) g.active = false;
        continue;
      }
      if (g.active) {
        const sp = this.storyProps.find((p) => p.eventId === g.id);
        const targetAlpha = sp && sp.triggerType === 'interact' && !g.triggered ? 0.68 : 0.88;
        g.alpha = Math.min(targetAlpha, g.alpha + dt * 1.1);
        continue;
      }
      const sp = this.storyProps.find((p) => p.eventId === g.id);
      if (sp && (sp.triggerType === 'interact' || sp.triggerType === 'bossDefeated')) {
        continue;
      }
      if (
        this.mode === 'playing' &&
        !g.triggered &&
        this.player.x >= g.triggerX &&
        isSafeZoneTrigger(this.getSafeZoneInput())
      ) {
        g.triggered = true;
        g.active = true;
        g.alpha = 0.05;
        this.triggeredEvents.add(g.id);
        this.audio.playGhostCue(true);
        this.startDialogue(g.dialogueId, () => {
          if (g.disappearAfter) {
            g.fadingOut = true;
            this.audio.playGhostCue(false);
          }
          if (this.areaId === 'prologue' && g.id === 'ghost_prologue_mother') {
            const door = this.area.props.find((pr) => pr.kind === 'exitDoor');
            if (door) {
              door.locked = false;
              this.audio.playDoor();
            }
            this.objectiveKey = 'objectiveFindSoul';
            this.showToast(UI_STRINGS[this.settings.language].objectiveFindSoul);
          }
        });
      }
    }
  }

  private updateEnemies(dt: number): void {
    const p = this.player;
    const solids = this.getSolids();

    // Attack token pool: max 2 concurrent windups/attacks
    let activeAttackers = 0;
    for (const e of this.enemies) {
      if (e.state === 'windup' || e.state === 'attack') activeAttackers++;
    }

    for (const e of this.enemies) {
      if (e.state === 'dead') {
        e.deadTimer += dt;
        continue;
      }

      e.attackCooldown = Math.max(0, e.attackCooldown - dt);
      e.stateTimer -= dt;
      const dx = p.x + p.w / 2 - (e.x + e.w / 2);
      const dist = Math.abs(dx);
      const dirToPlayer: 1 | -1 = dx >= 0 ? 1 : -1;

      const profile = ENEMY_PROFILES[e.kind];
      if (e.state === 'hurt') {
        e.vx = approach(e.vx, 0, 520 * dt);
        if (e.stateTimer <= 0) e.state = 'patrol';
      } else if (e.kind === 'fleer') {
        // Policy 1: Flees from player when approached
        if (dist < profile.attackRange) {
          e.state = 'flee';
          e.facing = (dirToPlayer * -1) as 1 | -1;
          e.vx = e.facing * profile.lungeSpeed;
        } else {
          e.state = 'patrol';
          e.vx = e.facing * profile.patrolSpeed;
          if (e.x < e.patrolMinX) e.facing = 1;
          if (e.x > e.patrolMaxX) e.facing = -1;
        }
      } else if (e.kind === 'spitter') {
        // Policy 2: Mid-range kiter firing slow arc projectiles
        e.facing = dirToPlayer;
        if (e.state === 'windup') {
          e.vx = 0;
          if (e.stateTimer <= 0) {
            e.state = 'attack';
            e.stateTimer = profile.attackDuration;
            this.projectiles.push({
              active: true,
              x: e.x + e.w / 2,
              y: e.y + 18,
              vx: dirToPlayer * (profile.projectileSpeed ?? 230),
              vy: profile.projectileVy ?? -95,
              r: 7,
              damage: getAreaEnemyDamage('spitter', this.area.index),
              color: profile.projectileColor ?? '#b494d4',
              life: 2.6,
              fromBoss: false,
              gravity: profile.projectileGravity ?? 210,
            });
            this.audio.playProjectile(false);
          }
        } else if (e.state === 'attack') {
          if (e.stateTimer <= 0) {
            e.state = 'patrol';
            e.attackCooldown = profile.attackCooldown;
          }
        } else {
          if (dist < 140) e.vx = -dirToPlayer * profile.lungeSpeed;
          else if (dist > 340) e.vx = dirToPlayer * profile.patrolSpeed;
          else e.vx = 0;
          if (dist < profile.attackRange && e.attackCooldown <= 0 && activeAttackers < 2) {
            e.state = 'windup';
            e.stateTimer = profile.attackWindup;
            activeAttackers++;
          }
        }
      } else {
        // Policy 3 (watcher observes then lunges) / Policy 4 (charger rushes LOS) / Policy 5 (sentinel heavy swing)
        if (e.state === 'windup') {
          e.vx = 0;
          if (e.stateTimer <= 0) {
            e.state = 'attack';
            e.hitThisSwing = false;
            e.stateTimer = profile.attackDuration;
            e.vx = e.facing * profile.lungeSpeed;
          }
        } else if (e.state === 'attack') {
          const hitRange: Rect = {
            x: e.facing === 1 ? e.x : e.x - profile.hitRangeBonus,
            y: e.y,
            w: e.w + profile.hitRangeBonus,
            h: e.h,
          };
          if (!e.hitThisSwing && rectsOverlap(hitRange, p)) {
            e.hitThisSwing = true;
            this.damagePlayer(getAreaEnemyDamage(e.kind, this.area.index), e.facing);
          }
          if (e.stateTimer <= 0) {
            e.state = 'patrol';
            e.attackCooldown = profile.attackCooldown;
          }
        } else if (e.kind === 'watcher' && dist < 260 && dist > 95) {
          // Watcher observes silently before attacking
          e.facing = dirToPlayer;
          e.state = 'watch';
          e.vx = 0;
        } else if (dist < profile.attackRange && e.attackCooldown <= 0 && activeAttackers < 2) {
          e.facing = dirToPlayer;
          e.state = 'windup';
          e.stateTimer = profile.attackWindup;
          activeAttackers++;
        } else {
          e.state = 'patrol';
          const speed = profile.patrolSpeed;
          if (dist < 260) {
            e.facing = dirToPlayer;
            e.vx = e.facing * speed * profile.chaseSpeedMult;
          } else {
            e.vx = e.facing * speed;
            if (e.x < e.patrolMinX) e.facing = 1;
            if (e.x > e.patrolMaxX) e.facing = -1;
          }
        }
      }

      // Gravity & collision
      if (!profile.flying) {
        e.vy = Math.min(540, e.vy + 1200 * dt);
        resolveAxisCollisions(e, dt, solids, this.area.width, false);
      } else {
        e.x = Math.max(e.patrolMinX - 80, Math.min(e.patrolMaxX + 80, e.x + e.vx * dt));
      }

      // Clamp to patrol ground span
      if (e.x < 16) e.x = 16;
      if (e.x + e.w > this.area.width - 16) e.x = this.area.width - 16 - e.w;
    }
  }

  private updateBoss(dt: number): void {
    const b = this.boss;
    if (!b) return;
    const p = this.player;

    b.ghostHp = approach(b.ghostHp, b.hp, 55 * dt);
    b.hitFlashTimer = Math.max(0, b.hitFlashTimer - dt);

    // Update Despair / Envy mirror clones
    for (let i = b.clones.length - 1; i >= 0; i--) {
      const c = b.clones[i];
      c.x += c.vx * dt;
      c.life -= dt;
      if (rectsOverlap({ x: c.x - 16, y: c.y, w: 32, h: 120 }, p)) {
        this.damagePlayer(getBossDamage(b.def.id, 'projectile', b.phase), Math.sign(c.vx));
      }
      if (c.life <= 0) b.clones.splice(i, 1);
    }

    if (b.defeated) {
      b.deadTimer += dt;
      if (b.postDialogueQueued) {
        b.silenceTimer -= dt;
        if (b.silenceTimer <= 0) {
          b.postDialogueQueued = false;
          this.startDialogue(b.def.postDialogueId, () => {
            this.audio.setTheme(this.area.musicTheme as MusicThemeId);
            const anchor = this.storyProps.find(
              (sp) => sp.triggerType === 'bossDefeated' && sp.bossId === b.def.id && !this.triggeredEvents.has(sp.eventId)
            );
            if (anchor) {
              this.showToast(
                this.settings.language === 'ar' ? anchor.labelAr : anchor.labelEn
              );
            } else {
              this.showToast(UI_STRINGS[this.settings.language].bossDefeatedBanner);
            }
          });
        }
      }
      return;
    }

    // Trigger boss arena encounter
    if (!b.active) {
      if (p.x >= b.def.triggerX) {
        b.active = true;
        this.recordBestiaryEncounter(b.def.id);
        b.state = 'approach';
        b.stateTimer = 1.0;
        p.x = Math.max(p.x, b.def.arenaMinX + 6);
        this.addShake(0.45);
        this.spawnParticles(b.def.arenaMinX - 10, p.y - 60, 26, '#c89bff', 140, -60, 4, 0.65);
        this.audio.playBossRoar();
        this.startDialogue(b.def.preDialogueId, () => {
          this.audio.setTheme('boss');
        });
      }
      return;
    }

    const dx = p.x + p.w / 2 - (b.x + b.w / 2);
    const dist = Math.abs(dx);
    const dir: 1 | -1 = dx >= 0 ? 1 : -1;
    b.stateTimer -= dt;

    if (b.state === 'approach') {
      b.facing = dir;
      const moveSpeed =
        b.def.id === 'apathy' ? 58 : b.def.id === 'wrath' ? 148 : b.def.id === 'despair' ? 165 : 108;
      if (dist > 140) b.vx = dir * moveSpeed * (b.phase >= 2 ? 1.18 : 1);
      else b.vx = 0;

      if (b.stateTimer <= 0) {
        b.state = 'windup';
        b.shieldActive = false;
        const r = Math.random();
        if (b.def.id === 'denial') {
          if (r < 0.32) {
            b.moveName = 'mirror_shield';
            b.shieldActive = true;
            b.stateTimer = 0.65;
          } else if (r < 0.65) {
            b.moveName = 'shards';
            b.stateTimer = 0.55;
          } else {
            b.moveName = 'charge';
            b.stateTimer = 0.58;
          }
        } else if (b.def.id === 'greed') {
          // Distance-based tactical moveset (buffed Boss 2)
          if (dist < 220) {
            if (r < 0.52) {
              b.moveName = 'vault_crush';
              b.stateTimer = b.phase >= 2 ? 0.54 : 0.64;
            } else if (r < 0.85) {
              b.moveName = 'chain_sweep';
              b.stateTimer = b.phase >= 2 ? 0.48 : 0.56;
            } else {
              b.moveName = 'curl';
              b.shieldActive = true;
              b.stateTimer = 0.68;
            }
          } else {
            if (r < 0.48) {
              b.moveName = 'gilded_leap';
              b.stateTimer = b.phase >= 2 ? 0.52 : 0.62;
            } else if (r < 0.84) {
              b.moveName = 'coin_barrage';
              b.stateTimer = b.phase >= 2 ? 0.46 : 0.54;
            } else {
              b.moveName = 'curl';
              b.shieldActive = true;
              b.stateTimer = 0.68;
            }
          }
        } else if (b.def.id === 'envy') {
          b.moveName = r < 0.45 ? 'blink' : r < 0.78 ? 'clone' : 'slash';
          b.stateTimer = 0.5;
        } else if (b.def.id === 'apathy') {
          // Distance-based heavy moveset (buffed Boss 4)
          if (dist < 220) {
            if (r < 0.5) {
              b.moveName = 'mire_cleave';
              b.stateTimer = b.phase >= 2 ? 0.58 : 0.68;
            } else if (r < 0.84) {
              b.moveName = 'heavy_grasp';
              b.stateTimer = b.phase >= 2 ? 0.52 : 0.62;
            } else {
              b.moveName = 'regen';
              b.shieldActive = true;
              b.stateTimer = 0.72;
            }
          } else {
            if (r < 0.48) {
              b.moveName = 'spores_volley';
              b.stateTimer = b.phase >= 2 ? 0.54 : 0.64;
            } else if (r < 0.84) {
              b.moveName = 'sinkhole_erupt';
              b.stateTimer = b.phase >= 2 ? 0.58 : 0.68;
            } else {
              b.moveName = 'regen';
              b.shieldActive = true;
              b.stateTimer = 0.72;
            }
          }
        } else if (b.def.id === 'wrath') {
          b.moveName = r < 0.4 ? 'fire' : r < 0.75 ? 'charge' : 'smash';
          b.stateTimer = b.phase >= 2 ? 0.42 : 0.55;
        } else {
          // Final Boss: The Despair (4 distinct phases)
          if (b.phase === 1) {
            b.moveName = r < 0.55 ? 'slash' : 'wave';
            b.stateTimer = 0.48;
          } else if (b.phase === 2) {
            b.moveName = r < 0.6 ? 'clone' : 'wave';
            b.stateTimer = 0.44;
          } else if (b.phase === 3) {
            b.moveName = r < 0.5 ? 'blink' : 'wave';
            b.stateTimer = 0.42;
          } else {
            b.moveName = r < 0.4 ? 'blink' : r < 0.75 ? 'clone' : 'fire';
            b.stateTimer = 0.34;
          }
        }
      }
    } else if (b.state === 'windup') {
      b.vx = 0;
      if (b.stateTimer <= 0) {
        b.state = 'attack';
        b.stateTimer = b.moveName === 'gilded_leap' ? 0.54 : 0.45;
        this.executeBossMove(b, dir);
      }
    } else if (b.state === 'attack') {
      if (b.moveName === 'charge' || b.moveName === 'slash' || b.moveName === 'gilded_leap') {
        if (rectsOverlap(b, p)) {
          this.damagePlayer(
            getBossDamage(b.def.id, b.moveName === 'gilded_leap' ? 'heavy' : 'melee', b.phase),
            b.facing
          );
        }
      }
      if (b.stateTimer <= 0) {
        b.state = 'approach';
        b.vx = 0;
        b.shieldActive = false;
        b.stateTimer = b.def.id === 'despair' && b.phase >= 4 ? 0.8 : b.phase >= 2 ? 1.15 : 1.55;
      }
    }

    // Apply movement clamped to arena
    b.x += b.vx * dt;
    b.x = Math.max(b.def.arenaMinX, Math.min(b.def.arenaMaxX - b.w, b.x));
  }

  private executeBossMove(b: BossRuntime, dir: 1 | -1): void {
    const cx = b.x + b.w / 2;
    const cy = b.y + b.h * 0.55;

    const meleeDmg = getBossDamage(b.def.id, 'melee', b.phase);
    const heavyDmg = getBossDamage(b.def.id, 'heavy', b.phase);
    const projDmg = getBossDamage(b.def.id, 'projectile', b.phase);
    const hazardDmg = getBossDamage(b.def.id, 'hazard', b.phase);

    if (b.moveName === 'charge' || b.moveName === 'slash') {
      b.vx = dir * (b.def.id === 'wrath' ? 420 : 340);
      this.audio.playBossRoar();
      this.addShake(0.24);
    } else if (b.moveName === 'shards' || b.moveName === 'mirror_shield' || b.moveName === 'wave') {
      const count = b.phase >= 2 ? 3 : 2;
      for (let i = 0; i < count; i++) {
        this.projectiles.push({
          active: true,
          x: cx,
          y: cy - 10 + i * 24,
          vx: dir * (250 + i * 50),
          vy: (i - 1) * 35,
          r: 8,
          damage: projDmg,
          color: b.def.id === 'despair' ? '#dce6f5' : '#a9c8e6',
          life: 3.0,
          fromBoss: true,
          gravity: 0,
        });
      }
      this.audio.playProjectile(false);
    } else if (b.moveName === 'vault_crush' || b.moveName === 'slam') {
      this.addShake(0.55);
      this.audio.playBossHeavySlam(true);
      this.spawnParticles(cx, b.y + b.h, 28, '#e8c474', 320, 280, 4.5, 0.6);
      if (rectsOverlap({ x: b.x - 42, y: b.y, w: b.w + 84, h: b.h + 12 }, this.player)) {
        this.damagePlayer(heavyDmg, dir);
      }
      for (let i = 0; i < 3; i++) {
        const hx = this.player.x + (i - 1) * 110;
        this.hazards.push({
          x: Math.max(b.def.arenaMinX, Math.min(b.def.arenaMaxX - 50, hx)),
          y: 520 - 114,
          w: 48,
          h: 114,
          timer: 0,
          warnTime: 0.42,
          duration: 0.36,
          damage: hazardDmg,
          color: '#d9b25e',
        });
      }
    } else if (b.moveName === 'gilded_leap') {
      b.vx = dir * 410;
      this.audio.playBossLeap();
      this.addShake(0.32);
      this.spawnParticles(cx, b.y + b.h, 16, '#f2cc78', 220, 200, 3.5, 0.45);
      for (let i = 0; i < 2; i++) {
        this.hazards.push({
          x: Math.max(b.def.arenaMinX, Math.min(b.def.arenaMaxX - 50, this.player.x + i * 90 - 45)),
          y: 520 - 96,
          w: 44,
          h: 96,
          timer: 0,
          warnTime: 0.48,
          duration: 0.32,
          damage: hazardDmg,
          color: '#e6b85a',
        });
      }
    } else if (b.moveName === 'chain_sweep') {
      b.vx = dir * 210;
      this.audio.playBossHeavySlam(true);
      this.addShake(0.36);
      if (rectsOverlap({ x: b.x - 56, y: b.y, w: b.w + 112, h: b.h }, this.player)) {
        this.damagePlayer(meleeDmg, dir);
      }
      this.spawnParticles(cx + dir * 48, cy, 18, '#e8c474', 240, 140, 3.5, 0.42);
    } else if (b.moveName === 'coin_barrage' || b.moveName === 'toss') {
      const count = b.phase >= 2 ? 4 : 3;
      for (let i = 0; i < count; i++) {
        this.projectiles.push({
          active: true,
          x: cx,
          y: b.y + 24 + i * 10,
          vx: dir * (220 + i * 68),
          vy: -280 - i * 32,
          r: 10,
          damage: projDmg,
          color: '#e0bc66',
          life: 3.2,
          fromBoss: true,
          gravity: 560,
        });
      }
      this.audio.playProjectile(false);
    } else if (b.moveName === 'mire_cleave') {
      this.addShake(0.6);
      this.audio.playBossHeavySlam(false);
      this.spawnParticles(cx, b.y + b.h, 30, '#88b880', 300, 260, 4.5, 0.62);
      if (rectsOverlap({ x: b.x - 54, y: b.y, w: b.w + 108, h: b.h + 10 }, this.player)) {
        this.damagePlayer(heavyDmg, dir);
      }
      for (let i = 0; i < 3; i++) {
        this.hazards.push({
          x: Math.max(b.def.arenaMinX, Math.min(b.def.arenaMaxX - 50, cx + dir * (95 + i * 105))),
          y: 520 - 118,
          w: 44,
          h: 118,
          timer: 0,
          warnTime: 0.42,
          duration: 0.38,
          damage: hazardDmg,
          color: '#73a86b',
        });
      }
    } else if (b.moveName === 'heavy_grasp') {
      b.vx = dir * 235;
      this.audio.playBossRoar();
      this.addShake(0.38);
      if (rectsOverlap({ x: b.x - 62, y: b.y, w: b.w + 124, h: b.h }, this.player)) {
        this.damagePlayer(meleeDmg, dir);
      }
    } else if (b.moveName === 'spores_volley') {
      const count = b.phase >= 2 ? 5 : 4;
      for (let i = 0; i < count; i++) {
        const spread = i - (count - 1) / 2;
        this.projectiles.push({
          active: true,
          x: cx,
          y: cy - 18,
          vx: dir * (240 + Math.abs(spread) * 28),
          vy: spread * 72,
          r: 9,
          damage: projDmg,
          color: '#9cd686',
          life: 3.1,
          fromBoss: true,
          gravity: 40,
        });
      }
      this.audio.playBossSporeVolley();
    } else if (b.moveName === 'sinkhole_erupt' || b.moveName === 'roots') {
      this.audio.playBossHeavySlam(false);
      this.addShake(0.45);
      const count = b.phase >= 2 ? 4 : 3;
      for (let i = 0; i < count; i++) {
        this.hazards.push({
          x: Math.max(b.def.arenaMinX, Math.min(b.def.arenaMaxX - 48, this.player.x + (i - Math.floor(count / 2)) * 120)),
          y: 520 - 112,
          w: 42,
          h: 112,
          timer: 0,
          warnTime: 0.56,
          duration: 0.44,
          damage: hazardDmg,
          color: '#739c68',
        });
      }
    } else if (b.moveName === 'smash' || b.moveName === 'fire') {
      this.addShake(0.48);
      this.audio.playBossHeavySlam(false);
      this.spawnParticles(cx, b.y + b.h, 24, b.def.id === 'wrath' ? '#e86f4c' : '#b8b0a4', 280, 260, 4, 0.55);
      const count = b.def.id === 'wrath' ? 4 : 2;
      for (let i = 0; i < count; i++) {
        const hx = this.player.x + (i - Math.floor(count / 2)) * 120;
        this.hazards.push({
          x: Math.max(b.def.arenaMinX, Math.min(b.def.arenaMaxX - 50, hx)),
          y: 520 - 110,
          w: 44,
          h: 110,
          timer: 0,
          warnTime: 0.52,
          duration: 0.35,
          damage: hazardDmg,
          color: b.def.id === 'wrath' ? '#d95448' : '#b89f72',
        });
      }
    } else if (b.moveName === 'regen' || b.moveName === 'curl') {
      b.hp = Math.min(b.maxHp, b.hp + 16);
      this.spawnParticles(cx, cy, 14, '#92b890', 110, -40, 3.5, 0.55);
    } else if (b.moveName === 'blink') {
      const targetX =
        this.player.x > (b.def.arenaMinX + b.def.arenaMaxX) / 2
          ? this.player.x - 170
          : this.player.x + 170;
      this.spawnParticles(cx, cy, 18, '#8d7ca8', 220, 0, 3.5, 0.4);
      b.x = Math.max(b.def.arenaMinX, Math.min(b.def.arenaMaxX - b.w, targetX));
      b.vx = Math.sign(this.player.x - b.x) * 290;
      this.audio.playDash();
    } else if (b.moveName === 'clone') {
      const spawnLeft = this.player.x > (b.def.arenaMinX + b.def.arenaMaxX) / 2;
      b.clones.push({
        x: spawnLeft ? b.def.arenaMinX + 40 : b.def.arenaMaxX - 40,
        y: 520 - 120,
        vx: spawnLeft ? 360 : -360,
        life: 2.2,
      });
      this.audio.playGhostCue(true);
    } else if (b.moveName === 'sweep') {
      b.vx = dir * 180;
      if (rectsOverlap({ x: b.x - 36, y: b.y, w: b.w + 72, h: b.h }, this.player)) {
        this.damagePlayer(meleeDmg, dir);
      }
    }
  }

  private updateProjectiles(dt: number): void {
    const p = this.player;
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.life -= dt;
      pr.vy += pr.gravity * dt;
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;

      if (pr.life <= 0 || pr.y > 540) {
        this.spawnParticles(pr.x, pr.y, 6, pr.color, 110, 80, 2.5, 0.25);
        this.projectiles.splice(i, 1);
        continue;
      }

      if (rectsOverlap({ x: pr.x - pr.r, y: pr.y - pr.r, w: pr.r * 2, h: pr.r * 2 }, p)) {
        this.damagePlayer(pr.damage, Math.sign(pr.vx) || 1);
        this.audio.playProjectile(true);
        this.spawnParticles(pr.x, pr.y, 10, pr.color, 150, 90, 3, 0.3);
        this.projectiles.splice(i, 1);
      }
    }
  }

  private updateHazards(dt: number): void {
    for (let i = this.hazards.length - 1; i >= 0; i--) {
      const h = this.hazards[i];
      h.timer += dt;
      if (h.timer >= h.warnTime && h.timer < h.warnTime + h.duration) {
        if (rectsOverlap(h, this.player)) {
          this.damagePlayer(h.damage, this.player.facing * -1);
        }
      }
      if (h.timer >= h.warnTime + h.duration) {
        this.hazards.splice(i, 1);
      }
    }
  }

  private spawnSoulOrbs(x: number, y: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const ang = -Math.PI * 0.15 - Math.random() * Math.PI * 0.7;
      const spd = 95 + Math.random() * 140;
      this.soulOrbs.push({
        x,
        y,
        vx: Math.cos(ang) * spd + (Math.random() - 0.5) * 90,
        vy: Math.sin(ang) * spd - 65,
        r: count >= 8 ? 5.2 : 4.2,
        life: 16,
        age: 0,
      });
    }
  }

  private updateSoulOrbs(dt: number): void {
    if (this.soulComboTimer > 0) {
      this.soulComboTimer = Math.max(0, this.soulComboTimer - dt);
      if (this.soulComboTimer === 0) this.soulPickupCombo = 0;
    }
    const p = this.player;
    const px = p.x + p.w / 2;
    const py = p.y + p.h * 0.45;
    for (let i = this.soulOrbs.length - 1; i >= 0; i--) {
      const orb = this.soulOrbs[i];
      orb.age += dt;
      orb.life -= dt;
      if (orb.life <= 0) {
        this.soulOrbs.splice(i, 1);
        continue;
      }
      const dx = px - orb.x;
      const dy = py - orb.y;
      const dist = Math.hypot(dx, dy);

      if (orb.age > 0.25 && dist < SOUL_REWARD_CONFIG.magnetRadius) {
        const pull = 580 + (SOUL_REWARD_CONFIG.magnetRadius - dist) * 3.8;
        orb.vx = approach(orb.vx, (dx / Math.max(1, dist)) * pull, 1650 * dt);
        orb.vy = approach(orb.vy, (dy / Math.max(1, dist)) * pull, 1650 * dt);
      } else {
        // Gentle buoyant hover & drag after spawn pop
        orb.vy += 260 * dt;
        orb.vx *= Math.pow(0.24, dt);
        if (orb.y > py + 24) {
          orb.y = py + 24;
          orb.vy *= -0.35;
        }
      }

      orb.x += orb.vx * dt;
      orb.y += orb.vy * dt;

      if (orb.age > 0.18 && dist < SOUL_REWARD_CONFIG.collectRadius) {
        const prevBonus = computeLanternBonusDamage(this.soulsCollected);
        this.soulsCollected += 1;
        const newBonus = computeLanternBonusDamage(this.soulsCollected);
        p.hp = Math.min(p.maxHp, p.hp + SOUL_REWARD_CONFIG.healPerOrb);
        p.soul = Math.min(p.maxSoul, p.soul + SOUL_REWARD_CONFIG.soulPerOrb);
        this.audio.playSoulPickup(this.soulPickupCombo);
        this.soulPickupCombo++;
        this.soulComboTimer = 1.6;
        this.spawnParticles(orb.x, orb.y, 7, '#cceaff', 110, -40, 2.5, 0.32);
        if (newBonus > prevBonus) {
          this.showToast(`${UI_STRINGS[this.settings.language].lanternTierToast} (+${newBonus})`);
          this.audio.playCheckpoint();
        }
        this.soulOrbs.splice(i, 1);
      }
    }
  }

  private updateCheckpointsAndMemories(): void {
    const p = this.player;

    // Checkpoints
    for (const cp of this.area.checkpoints) {
      if (this.activeCheckpointIds.has(cp.id)) continue;
      if (Math.abs(p.x - cp.x) < 48 && Math.abs(p.y + p.h - cp.y) < 60) {
        this.activeCheckpointIds.add(cp.id);
        this.checkpointX = cp.x - 12;
        this.checkpointY = cp.y - p.h;
        p.hp = p.maxHp;
        p.soul = p.maxSoul;
        this.interactAnimName = 'kindleBrazier';
        this.interactAnimTimer = 0.44;
        this.audio.playCheckpoint();
        this.spawnParticles(cp.x + 12, cp.y - 45, 18, '#f0d8a8', 150, -30, 3.5, 0.65);
        this.showToast(UI_STRINGS[this.settings.language].checkpointLit);
        this.saveToSlot(this.activeSlot, false);
      }
    }

    // Weapon shrine pedestals auto-discover on touch too!
    for (const wp of this.area.weaponPickups ?? []) {
      if (this.unlockedWeapons.includes(wp.weaponId)) continue;
      if (Math.hypot(p.x + p.w / 2 - wp.x, p.y + p.h / 2 - (wp.y - 36)) < 46) {
        this.collectWeapon(wp.weaponId, wp.dialogueId);
      }
    }

    // Memories (each memory also grants +3 Max Soul & heals!)
    for (const mem of this.area.memories) {
      if (this.collectedMemories.has(mem.id)) continue;
      if (Math.hypot(p.x + p.w / 2 - mem.x, p.y + p.h / 2 - mem.y) < 42) {
        this.collectedMemories.add(mem.id);
        p.maxSoul = Math.min(160, p.maxSoul + 3);
        p.soul = p.maxSoul;
        p.hp = Math.min(p.maxHp, p.hp + 25);
        this.interactAnimName = 'reachMemory';
        this.interactAnimTimer = 0.42;
        this.audio.playCheckpoint();
        this.triggerRumble(0.25, 0.2, 110);
        this.spawnParticles(mem.x, mem.y, 22, '#d8e9fa', 165, -25, 3, 0.65);
        this.memoryPopup = {
          id: mem.id,
          title: this.settings.language === 'ar' ? mem.titleAr : mem.titleEn,
          text: this.settings.language === 'ar' ? mem.textAr : mem.textEn,
          kind: mem.kind,
          timer: 6.0,
        };
        this.saveToSlot(this.activeSlot, false);
      }
    }

    // Subtle hidden NO FORGIVENESS digits (silent discovery, no spoiler explanation UI)
    for (const dig of SECRET_DIGITS) {
      if (dig.areaId !== this.areaId) continue;
      if (Math.hypot(p.x + p.w / 2 - dig.x, p.y + p.h / 2 - dig.y) < 44) {
        const res = recordDiscoveredDigit(dig.id);
        if (res.isNew) {
          this.audio.playMedicalBeep();
        }
      }
    }
  }

  private updateCamera(dt: number): void {
    const vw = this.getVirtualWidth();
    const targetLook = this.player.facing * 95;
    this.camLookAhead = approach(this.camLookAhead, targetLook, dt * 260);
    let targetX = this.player.x + this.camLookAhead - vw * 0.44;
    if (this.boss && this.boss.active && !this.boss.defeated) {
      // Smoothly keep tracking the player even during boss fights, blending softly toward the boss when nearby
      const pCenter = this.player.x + this.player.w / 2;
      const bCenter = this.boss.x + this.boss.w / 2;
      const dist = Math.abs(pCenter - bCenter);
      if (dist < vw * 0.72) {
        const weight = 0.22 * (1 - dist / (vw * 0.72));
        targetX = pCenter * (1 - weight) + bCenter * weight + this.camLookAhead * 0.45 - vw * 0.46;
      } else {
        targetX = pCenter + this.camLookAhead * 0.65 - vw * 0.45;
      }
      this.camZoom = approach(this.camZoom, 0.98, dt * 0.35);
    } else {
      this.camZoom = approach(this.camZoom, 1.0, dt * 0.4);
    }
    const maxCamX = Math.max(0, this.area.width - vw);
    targetX = Math.max(0, Math.min(maxCamX, targetX));
    const diff = targetX - this.camX;
    if (Math.abs(diff) < 0.5) {
      this.camX = targetX;
    } else {
      const t = 1 - Math.exp(-7.2 * dt);
      this.camX += diff * t;
    }
    this.camY = 0;
  }

  private getPromptHint(): { text: string; key: string } | null {
    if (this.mode !== 'playing') return null;
    const ui = UI_STRINGS[this.settings.language];
    const k = this.isPlayStationController ? '○' : 'E';
    const pBox: Rect = { x: this.player.x - 28, y: this.player.y - 20, w: this.player.w + 56, h: this.player.h + 36 };

    // T3 glowing story event props
    const storyHint = findStoryPropInteraction(
      this.storyProps,
      this.triggeredEvents,
      this.defeatedBosses,
      this.player
    );
    if (storyHint) {
      return {
        text: this.settings.language === 'ar' ? storyHint.labelAr : storyHint.labelEn,
        key: k,
      };
    }

    // T2 elevator & ladder contextual prompts
    const liftHint = findElevatorInteraction(this.elevatorStates, this.player);
    if (liftHint) {
      return {
        text: liftHint.mode === 'ride' ? ui.rideLiftHint : ui.callLiftHint,
        key: k,
      };
    }
    if (!this.activeLadder && findLadderForPlayer(this.ladders, this.player)) {
      return { text: ui.climbHint, key: this.isPlayStationController ? '↑' : 'W/↑' };
    }

    // T8 chest prompt
    const chestHint = findNearbyChest(this.chests, this.openedChests, this.player);
    if (chestHint) {
      return { text: ui.chestOpenPrompt, key: k };
    }

    for (const node of this.area.puzzleNodes ?? []) {
      if (this.activatedPuzzleNodes.has(node.id)) continue;
      if (Math.hypot(this.player.x + this.player.w / 2 - node.x, this.player.y + this.player.h / 2 - (node.y - 32)) < 72) {
        return {
          text: this.settings.language === 'ar' ? node.hintAr : node.hintEn,
          key: k,
        };
      }
    }

    for (const prop of this.area.props) {
      if (!rectsOverlap(pBox, prop)) continue;
      if ((prop.kind === 'exitDoor' || prop.kind === 'whiteDoor') && prop.opensToArea && !prop.locked) {
        return { text: ui.openDoorPrompt, key: k };
      }
      if (prop.dialogueId) {
        return { text: ui.interactPrompt, key: k };
      }
    }
    return null;
  }

  private getActivePuzzleStatus(): { gateId: string; activated: number; total: number } | null {
    const nodes = this.area.puzzleNodes ?? [];
    if (nodes.length === 0) return null;
    const gateId = nodes[0].gateId;
    if (this.solvedGates.has(gateId)) return null;
    let activated = 0;
    for (const n of nodes) {
      if (n.gateId === gateId && this.activatedPuzzleNodes.has(n.id)) activated++;
    }
    const total = nodes.filter((n) => n.gateId === gateId).length;
    return { gateId, activated, total };
  }

  private pushHudSnapshot(): void {
    const ui = UI_STRINGS[this.settings.language];
    const introActive = this.mode === 'intro' && this.introTimer < 4.5;
    const introOpacity =
      this.introTimer < 1.2
        ? this.introTimer / 1.2
        : this.introTimer < 3.2
        ? 1
        : Math.max(0, 1 - (this.introTimer - 3.2) / 1.3);

    this.onHudUpdate({
      mode: this.mode,
      areaId: this.areaId,
      areaIndex: this.area.index,
      hp: Math.round(this.player.hp),
      maxHp: this.player.maxHp,
      ghostHp: Math.round(this.player.ghostHp),
      soul: Math.round(this.player.soul),
      maxSoul: this.player.maxSoul,
      objectiveKey: this.objectiveKey,
      areaBannerText: this.areaBannerTimer > 0 ? this.areaBannerText : null,
      areaBannerSub: this.areaBannerTimer > 0 ? this.areaBannerSub : null,
      areaBannerAlpha:
        this.areaBannerTimer > 2.6
          ? (3.2 - this.areaBannerTimer) / 0.6
          : Math.min(1, this.areaBannerTimer / 0.8),
      promptHint: this.getPromptHint(),
      boss:
        this.boss && this.boss.active && !this.boss.defeated
          ? {
              id: this.boss.def.id,
              name: ui.bosses[this.boss.def.id].name,
              hp: Math.round(this.boss.hp),
              maxHp: this.boss.maxHp,
              ghostHp: Math.round(this.boss.ghostHp),
              phase: this.boss.phase,
              maxPhases: this.boss.maxPhases,
            }
          : null,
      dialogue: this.dialogue ? { ...this.dialogue } : null,
      cutscene: this.cutscene ? { ...this.cutscene } : null,
      memoryPopup: this.memoryPopup
        ? {
            id: this.memoryPopup.id,
            title: this.memoryPopup.title,
            text: this.memoryPopup.text,
            kind: this.memoryPopup.kind,
          }
        : null,
      chestPopup: this.chestPopup ? { ...this.chestPopup } : null,
      collectedMemories: Array.from(this.collectedMemories),
      defeatedBosses: Array.from(this.defeatedBosses),
      playtimeSeconds: this.playtimeSeconds,
      progressPercent: calculateCampaignProgress(
        this.areaId === 'ending' ? 'void' : this.areaId,
        Array.from(this.defeatedBosses),
        Array.from(this.collectedMemories),
        TOTAL_MEMORIES_COUNT
      ),
      damageTaken: Math.round(this.damageTaken),
      enemiesDefeated: this.enemiesDefeated,
      introPhase:
        this.mode === 'intro'
          ? { active: introActive, textKey: 'introQuote', opacity: introOpacity }
          : null,
      endingPhase:
        this.mode === 'ending'
          ? {
              stage: this.endingStage,
              alpha: Math.min(1, this.endingTimer / 1.4),
              eyeOpen:
                this.endingStage === 'eye'
                  ? Math.sin(Math.min(Math.PI, (this.endingTimer / 3.4) * Math.PI))
                  : 0,
              quoteIndex: this.endingTimer > 6.6 ? 3 : this.endingTimer > 3.2 ? 2 : 1,
            }
          : null,
      canContinue: hasAnySave(),
      deathReasonKey: this.deathReasonKey,
      toastText: this.toastText,
      soulPulseCooldown: 1 - Math.min(1, this.player.soulPulseCooldown / PLAYER_PHYSICS.soulPulseCooldown),
      dashCooldown: 1 - Math.min(1, this.player.dashCooldown / PLAYER_PHYSICS.dashCooldown),
      unlockedWeapons: [...this.unlockedWeapons],
      activeWeaponId: this.activeWeaponId,
      activePuzzleStatus: this.getActivePuzzleStatus(),
      controllerConnected: this.controllerConnected,
      isPlayStationController: this.isPlayStationController,
      soulsCollected: this.soulsCollected,
      lanternBonusDamage: computeLanternBonusDamage(this.soulsCollected),
      canMend: canMendWithSouls(this.player.hp, this.player.maxHp, this.soulsCollected),
      openedChests: Array.from(this.openedChests),
      encounteredEnemies: Array.from(this.encounteredEnemies),
      defeatedEnemyCounts: { ...this.defeatedEnemyCounts },
      stageMap:
        this.mode === 'playing' && this.area.width > 1600
          ? {
              areaWidth: this.area.width,
              playerX: Math.round(this.player.x + this.player.w / 2),
              exitX:
                this.area.props.find(
                  (pr) => (pr.kind === 'exitDoor' || pr.kind === 'whiteDoor') && pr.opensToArea
                )?.x ?? null,
              bossX:
                this.boss && !this.boss.defeated ? Math.round(this.boss.x + this.boss.w / 2) : null,
              chests: this.chests.map((c) => ({
                x: c.x,
                opened: this.openedChests.has(c.id),
              })),
              memories: this.area.memories.map((m) => ({
                x: m.x,
                collected: this.collectedMemories.has(m.id),
              })),
            }
          : null,
    });
  }

  // ==================== RENDERING ====================

  private render(): void {
    const ctx = this.ctx;
    const scale = this.viewH / VIRTUAL_HEIGHT;
    const vw = this.getVirtualWidth();

    ctx.save();
    ctx.scale(scale, scale);

    // Title screen dedicated atmospheric live scene
    if (this.mode === 'title' || this.mode === 'credits') {
      this.renderTitleScene(ctx, vw, VIRTUAL_HEIGHT);
      ctx.restore();
      return;
    }

    // Ending cinematic overlays
    if (this.mode === 'ending' && (this.endingStage === 'white' || this.endingStage === 'eye' || this.endingStage === 'quote' || this.endingStage === 'title')) {
      ctx.fillStyle = this.endingStage === 'eye' ? '#07080b' : '#f4f6f8';
      ctx.fillRect(0, 0, vw, VIRTUAL_HEIGHT);
      if (this.endingStage === 'eye') {
        const open = Math.sin(Math.min(Math.PI, (this.endingTimer / 3.4) * Math.PI));
        this.renderClosingEye(ctx, vw / 2, VIRTUAL_HEIGHT / 2, open);
      }
      ctx.restore();
      return;
    }

    // Camera shake offset
    const shakeAmt = this.shakeTrauma * this.shakeTrauma * 14;
    const sx = shakeAmt > 0.1 ? (Math.random() * 2 - 1) * shakeAmt : 0;
    const sy = shakeAmt > 0.1 ? (Math.random() * 2 - 1) * shakeAmt : 0;

    // 1. Sky gradient (cached per area) + Parallax generated backdrop
    if (!this.cachedSkyGrad || this.cachedSkyAreaId !== this.area.id) {
      const sky = ctx.createLinearGradient(0, 0, 0, VIRTUAL_HEIGHT);
      sky.addColorStop(0, this.area.palette.skyTop);
      sky.addColorStop(1, this.area.palette.skyBottom);
      this.cachedSkyGrad = sky;
      this.cachedSkyAreaId = this.area.id;
    }
    ctx.fillStyle = this.cachedSkyGrad;
    ctx.fillRect(0, 0, vw, VIRTUAL_HEIGHT);

    if (this.area.backdropImage) {
      const img = this.backdropImages.get(this.area.id);
      if (img && img.complete && img.naturalWidth > 0) {
        if (this.areaId === 'prologue') {
          // Draw painted interior room locked 1-to-1 with world coordinates so hotspots align
          ctx.save();
          ctx.globalAlpha = 1;
          const roomW = Math.max(vw, 1280);
          ctx.drawImage(img, -this.camX, 0, roomW, VIRTUAL_HEIGHT);
          ctx.restore();
        } else {
          const imgAspect = img.naturalWidth / img.naturalHeight;
          const drawH = VIRTUAL_HEIGHT;
          const drawW = drawH * imgAspect;
          const pSpeed = this.areaId === 'void' ? 0.12 : 0.24;
          const parallaxX = -((this.camX * pSpeed) % drawW);
          ctx.save();
          ctx.globalAlpha = this.areaId === 'void' ? 0.88 : 0.72;
          for (let bx = parallaxX - drawW; bx < vw + drawW; bx += drawW) {
            ctx.drawImage(img, bx, 0, drawW + 1, drawH);
          }
          ctx.restore();
        }
      }
    }

    // Soft ambient tint to ground backdrop contrast (warms & lifts visibly after boss defeat!)
    const bossCleared = Boolean(this.area.boss && this.defeatedBosses.has(this.area.boss.id));
    ctx.fillStyle = this.area.palette.ambientTint;
    ctx.fillRect(0, 0, vw, VIRTUAL_HEIGHT);
    if (bossCleared) {
      const shiftGrad = ctx.createLinearGradient(0, 0, 0, VIRTUAL_HEIGHT);
      shiftGrad.addColorStop(0, 'rgba(255, 224, 178, 0.16)');
      shiftGrad.addColorStop(1, 'rgba(182, 208, 232, 0.08)');
      ctx.fillStyle = shiftGrad;
      ctx.fillRect(0, 0, vw, VIRTUAL_HEIGHT);
    }

    // 2. Drifting parallax fog bands + T5 5-layer biome depth silhouettes & god-rays
    if (this.areaId !== 'prologue') {
      this.renderFogLayer(ctx, vw, bossCleared ? 0.16 : 0.25, bossCleared ? 0.07 : 0.14);
    }
    renderBiomeDepthLayers(ctx, this.areaId, this.camX, vw, VIRTUAL_HEIGHT, this.time, bossCleared);

    // 3. World space transform (with smooth cinematic zoom/pan during live cutscenes & T4 door transitions!)
    ctx.save();
    if (this.mode === 'cutscene' && this.cutscene) {
      const z = this.cutsceneCamZoom;
      const focusX = this.cutsceneAnchorX + this.cutsceneCamOffsetX;
      const focusY = this.cutsceneAnchorY - 68;
      ctx.translate(vw / 2, VIRTUAL_HEIGHT * 0.54);
      ctx.scale(z, z);
      ctx.translate(-focusX + sx * 0.3, -focusY + sy * 0.3);
    } else if (this.doorTransition) {
      const dtz = this.doorTransition.camZoom;
      const fx = this.doorTransition.doorX + this.doorTransition.doorW / 2;
      const fy = this.doorTransition.doorY + this.doorTransition.doorH * 0.55;
      ctx.translate(vw / 2, VIRTUAL_HEIGHT * 0.55);
      ctx.scale(dtz, dtz);
      ctx.translate(-fx, -fy);
    } else {
      ctx.translate(sx - this.camX, sy - this.camY);
    }

    // Full modeled architectural gothic room for Prologue (NO flat photo!)
    if (this.areaId === 'prologue') {
      this.renderPrologueRoomArchitecture(ctx, 1280, VIRTUAL_HEIGHT);
    }

    // Background props
    for (const pr of this.area.props) {
      if (pr.layer !== 'front' && !pr.hiddenVisual) {
        const openProg =
          this.doorTransition && (pr.kind === 'exitDoor' || pr.kind === 'whiteDoor')
            ? this.doorTransition.openProgress
            : 0;
        drawProp(ctx, pr, this.time, this.areaId, openProg);
      }
    }

    // Checkpoints
    for (const cp of this.area.checkpoints) {
      drawCheckpointLantern(ctx, cp.x, cp.y, this.activeCheckpointIds.has(cp.id), this.time);
    }

    // Interactive Environmental Puzzle Nodes (braziers, levers, moon runes, totems, mirror pillars)
    for (const node of this.area.puzzleNodes ?? []) {
      const active = this.activatedPuzzleNodes.has(node.id);
      const started = this.leverAnimTimes.get(node.id);
      const pullProgress = !active
        ? 0
        : started !== undefined
        ? Math.min(1, (this.time - started) / 0.52)
        : 1;
      drawPuzzleNode(
        ctx,
        node.kind,
        node.x,
        node.y,
        active,
        this.time,
        pullProgress
      );
    }

    // Weapon Shrine Pickups
    for (const wp of this.area.weaponPickups ?? []) {
      if (!this.unlockedWeapons.includes(wp.weaponId)) {
        drawWeaponPickup(ctx, wp.weaponId, wp.x, wp.y, this.time);
      }
    }

    // Collectibles
    for (const mem of this.area.memories) {
      if (!this.collectedMemories.has(mem.id)) {
        drawMemoryCollectible(ctx, mem.x, mem.y, mem.kind, this.time);
      }
    }

    // Subtle fixed secret digits etched into the world (I..VIII — no direct UI explanation)
    for (const dig of SECRET_DIGITS) {
      if (dig.areaId !== this.areaId) continue;
      if (dig.x < this.camX - 80 || dig.x > this.camX + vw + 80) continue;
      if (dig.flicker && Math.sin(this.time * 2.4) < 0.25) continue;
      ctx.save();
      ctx.globalAlpha = dig.flicker ? 0.42 + 0.28 * Math.sin(this.time * 7) : 0.46;
      ctx.fillStyle = '#c4a8a8';
      ctx.font = 'bold 13px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(dig.orderNumeral, dig.x, dig.y - 12);
      ctx.font = 'bold 18px monospace';
      ctx.fillStyle = '#dfd4cc';
      ctx.fillText(dig.digit, dig.x, dig.y + 6);
      ctx.restore();
    }

    // Dynamic Animated World Obstacles (pendulums, spikes, crushers, moving rune platforms, crumble bridges)
    for (const ob of this.obstacleStates) {
      if (ob.def.x + ob.def.w < this.camX - 240 || ob.def.x > this.camX + vw + 240) continue;
      drawObstacle(ctx, ob.def, ob, this.time);
    }

    // T2 Climbable Ladders & Interactive Elevators
    for (const lad of this.ladders) {
      if (lad.x + lad.w < this.camX - 120 || lad.x > this.camX + vw + 120) continue;
      drawLadder(ctx, lad, this.time);
    }
    for (const el of this.elevatorStates) {
      if (Math.max(el.def.x, el.def.endX) + el.def.w < this.camX - 160 || Math.min(el.def.x, el.def.endX) > this.camX + vw + 160) continue;
      drawElevator(ctx, el, this.time);
    }

    // T3 Glowing Interactive Story Props (physical triggers & Wrath post-boss Memory Anchor)
    const activeStoryHint = findStoryPropInteraction(
      this.storyProps,
      this.triggeredEvents,
      this.defeatedBosses,
      this.player
    );
    for (const sp of this.storyProps) {
      if (sp.triggerType !== 'interact' && sp.triggerType !== 'bossDefeated') continue;
      if (this.triggeredEvents.has(sp.eventId)) continue;
      if (!isStoryPropUnlocked(sp, this.defeatedBosses)) continue;
      if (sp.x < this.camX - 120 || sp.x > this.camX + vw + 120) continue;
      drawStoryProp(ctx, sp.propKind, sp.x, sp.y, this.time, activeStoryHint?.id === sp.id);
    }

    // T8 openable treasure & lore chests
    const activeChestHint = findNearbyChest(this.chests, this.openedChests, this.player);
    for (const ch of this.chests) {
      if (ch.x < this.camX - 100 || ch.x > this.camX + vw + 100) continue;
      let openProgress = 0;
      if (this.openedChests.has(ch.id)) {
        const started = this.chestAnimTimes.get(ch.id);
        openProgress = started === undefined ? 1 : Math.min(1, (this.time - started) / 0.45);
      }
      drawChest(ctx, ch, this.time, openProgress, activeChestHint?.id === ch.id);
    }

    // Swamp black water reflections behind ground
    if (this.area.waterLevelY !== undefined) {
      ctx.fillStyle = 'rgba(8, 13, 12, 0.86)';
      ctx.fillRect(this.camX - 40, this.area.waterLevelY, vw + 80, 260);
      ctx.fillStyle = 'rgba(130, 152, 136, 0.16)';
      for (let rx = Math.floor(this.camX / 90) * 90; rx < this.camX + vw; rx += 90) {
        const rip = Math.sin(this.time * 2 + rx * 0.04) * 14;
        ctx.fillRect(rx + rip, this.area.waterLevelY + 6, 48, 2);
      }
    }

    // Platforms & textured 16-bit pixel-art tilesets (skip solid floor tiles in prologue so modeled floorboards show cleanly)
    for (const pl of this.area.platforms) {
      if (this.areaId === 'prologue') continue;
      if (pl.bossGate && !(this.boss && this.boss.active && !this.boss.defeated)) continue;
      if (pl.puzzleGateId && this.solvedGates.has(pl.puzzleGateId)) continue;
      if (pl.x + pl.w < this.camX - 60 || pl.x > this.camX + vw + 60) continue;

      if (pl.puzzleGateId) {
        // Ornate sealed iron-and-rune gate with live pips showing remaining puzzle nodes!
        ctx.fillStyle = '#1d212b';
        ctx.fillRect(pl.x, pl.y, pl.w, pl.h);
        ctx.fillStyle = '#3a4254';
        ctx.fillRect(pl.x + 3, pl.y, pl.w - 6, pl.h);
        for (let gy = pl.y + 18; gy < pl.y + pl.h; gy += 36) {
          ctx.fillStyle = '#151820';
          ctx.fillRect(pl.x, gy, pl.w, 6);
        }
        const gateNodes = (this.area.puzzleNodes ?? []).filter((n) => n.gateId === pl.puzzleGateId);
        gateNodes.forEach((n, idx) => {
          const lit = this.activatedPuzzleNodes.has(n.id);
          const py = pl.y + pl.h * 0.42 + (idx - (gateNodes.length - 1) / 2) * 38;
          ctx.fillStyle = lit ? '#ffd98a' : '#2e3442';
          ctx.fillRect(pl.x + pl.w / 2 - 5, py - 5, 10, 10);
          if (lit) {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(pl.x + pl.w / 2 - 2, py - 2, 4, 4);
          }
        });
        continue;
      }

      if (pl.bossGate) {
        // Full-height sealed gothic iron-and-rune boss barrier preventing retreat until victory
        const gateTop = 0;
        const gateBottom = pl.y + pl.h;
        const gateH = gateBottom - gateTop;
        const pulse = 0.55 + Math.sin(this.time * 4.2) * 0.16;

        // Soft glowing mist field radiating inward
        const bg = ctx.createLinearGradient(pl.x - 18, 0, pl.x + pl.w + 34, 0);
        bg.addColorStop(0, 'rgba(138, 92, 168, 0)');
        bg.addColorStop(0.45, `rgba(176, 118, 210, ${0.24 * pulse})`);
        bg.addColorStop(0.6, `rgba(244, 198, 255, ${0.38 * pulse})`);
        bg.addColorStop(1, 'rgba(138, 92, 168, 0)');
        ctx.fillStyle = bg;
        ctx.fillRect(pl.x - 18, gateTop, pl.w + 52, gateH);

        // Heavy wrought-iron seal pillar bars
        ctx.fillStyle = '#18141f';
        ctx.fillRect(pl.x, gateTop, pl.w, gateH);
        ctx.fillStyle = '#33293f';
        ctx.fillRect(pl.x + 3, gateTop, pl.w - 6, gateH);
        ctx.fillStyle = `rgba(232, 178, 255, ${0.78 * pulse})`;
        ctx.fillRect(pl.x + pl.w / 2 - 2, gateTop, 4, gateH);
        ctx.fillStyle = 'rgba(255, 240, 255, 0.9)';
        ctx.fillRect(pl.x + pl.w / 2 - 1, gateTop, 2, gateH);

        // Horizontal forged iron bands & glowing diamond seal sigils
        for (let gy = 48; gy < gateBottom - 20; gy += 64) {
          ctx.fillStyle = '#14111a';
          ctx.fillRect(pl.x - 2, gy, pl.w + 4, 8);
          ctx.fillStyle = '#4e3e63';
          ctx.fillRect(pl.x - 1, gy + 1, pl.w + 2, 2);
          ctx.save();
          ctx.translate(pl.x + pl.w / 2, gy + 36);
          ctx.rotate(Math.PI / 4);
          ctx.fillStyle = `rgba(240, 196, 255, ${0.82 * pulse})`;
          ctx.fillRect(-5, -5, 10, 10);
          ctx.fillStyle = '#fff5ff';
          ctx.fillRect(-2, -2, 4, 4);
          ctx.restore();
        }
        continue;
      }

      if (pl.oneWay) {
        // Carved timber or stone ledge with under-braces & hanging wisps
        ctx.fillStyle = pl.kind === 'wood' ? '#2c221b' : '#232630';
        ctx.fillRect(pl.x, pl.y, pl.w, pl.h);
        ctx.fillStyle = pl.kind === 'wood' ? '#4a3a2d' : '#4a5060';
        ctx.fillRect(pl.x, pl.y, pl.w, 5);
        ctx.fillStyle = pl.kind === 'wood' ? '#634f3d' : '#666e82';
        ctx.fillRect(pl.x + 2, pl.y, pl.w - 4, 2);
        // Under-shadow lip
        ctx.fillStyle = '#0d0e12';
        ctx.fillRect(pl.x + 6, pl.y + pl.h, pl.w - 12, 4);
        // Plank / slab joints + iron rivets
        const seg = pl.kind === 'wood' ? 28 : 38;
        for (let tx = pl.x + seg; tx < pl.x + pl.w - 6; tx += seg) {
          ctx.fillStyle = 'rgba(0,0,0,0.4)';
          ctx.fillRect(tx, pl.y, 2, pl.h);
          ctx.fillStyle = '#8c8375';
          ctx.fillRect(tx + 4, pl.y + 8, 2, 2);
        }
        // Subtle moss / dust overhangs on woods & swamp
        if (this.areaId === 'woods' || this.areaId === 'swamp') {
          ctx.fillStyle = 'rgba(66, 82, 62, 0.78)';
          for (let mx = pl.x + 12; mx < pl.x + pl.w - 12; mx += 34) {
            ctx.fillRect(mx, pl.y + pl.h - 2, 4, 6 + ((mx * 7) % 9));
          }
        }
        continue;
      }

      // Main solid ground / cliff strata
      ctx.fillStyle = pl.kind === 'void' ? '#0d0f16' : this.area.palette.groundFill;
      ctx.fillRect(pl.x, pl.y, pl.w, pl.h);

      // Sub-surface horizontal stone/soil strata bands
      const startX = Math.max(pl.x, Math.floor(this.camX / 48) * 48 - 48);
      const endX = Math.min(pl.x + pl.w, this.camX + vw + 48);
      for (let ty = pl.y + 18; ty < Math.min(pl.y + pl.h, VIRTUAL_HEIGHT + 20); ty += 26) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
        ctx.fillRect(startX, ty, endX - startX, 2);
        const offset = ((ty - pl.y) / 26) % 2 === 0 ? 0 : 24;
        for (let tx = startX + offset; tx < endX; tx += 48) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
          ctx.fillRect(tx + 2, ty + 3, 20, 12);
          ctx.fillStyle = 'rgba(0, 0, 0, 0.26)';
          ctx.fillRect(tx, ty, 2, 24);
        }
      }

      // Crisp top lip & bevel
      ctx.fillStyle = this.area.palette.groundTop;
      ctx.fillRect(pl.x, pl.y, pl.w, 8);
      ctx.fillStyle = 'rgba(225, 228, 232, 0.14)';
      ctx.fillRect(pl.x, pl.y, pl.w, 2);

      // Organic overhanging edge detailing (moss/grass in woods & swamp, stone chips elsewhere)
      const step = this.areaId === 'woods' || this.areaId === 'swamp' ? 22 : 36;
      for (let tx = Math.max(pl.x, startX); tx < endX; tx += step) {
        const h = 4 + ((tx * 13) % 9);
        if (this.areaId === 'woods' || this.areaId === 'swamp') {
          ctx.fillStyle = '#384637';
          ctx.fillRect(tx, pl.y + 6, 8, h);
          ctx.fillStyle = '#4f634c';
          ctx.fillRect(tx + 2, pl.y - 3, 3, 4);
        } else if (this.areaId === 'void') {
          ctx.fillStyle = 'rgba(205, 218, 238, 0.28)';
          ctx.fillRect(tx, pl.y + 6, 12, 2);
        } else {
          ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
          ctx.fillRect(tx, pl.y + 7, 10, 4);
        }
      }

      // Cliff side border trim
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.fillRect(pl.x, pl.y, 2, pl.h);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.fillRect(pl.x + pl.w - 3, pl.y, 3, pl.h);
    }

    // Hazards (roots, fire bursts, shock pillars)
    for (const h of this.hazards) {
      if (h.timer < h.warnTime) {
        const pulse = Math.sin(this.time * 28) * 0.25 + 0.5;
        ctx.fillStyle = `rgba(220, 96, 86, ${pulse * 0.35})`;
        ctx.fillRect(h.x, h.y + h.h - 10, h.w, 10);
      } else {
        ctx.fillStyle = h.color;
        ctx.fillRect(h.x, h.y, h.w, h.h);
        ctx.fillStyle = '#f2e8dc';
        ctx.fillRect(h.x + h.w * 0.35, h.y, h.w * 0.3, h.h);
      }
    }

    // Ghosts
    for (const g of this.ghosts) {
      if (g.alpha > 0.01) {
        const face: 1 | -1 = this.player.x < g.x ? -1 : 1;
        if (this.areaId === 'prologue') {
          ctx.save();
          ctx.translate(g.x, g.y);
          ctx.scale(1.38, 1.38);
          drawGhost(ctx, g.character, 0, 0, this.time, g.alpha, g.pose, face);
          ctx.restore();
        } else {
          drawGhost(ctx, g.character, g.x, g.y, this.time, g.alpha, g.pose, face);
        }
      }
    }

    // Enemies
    for (const e of this.enemies) {
      if (e.state === 'dead' && e.deadTimer > 0.5) continue;
      if (e.x + e.w < this.camX - 80 || e.x > this.camX + vw + 80) continue;
      drawEnemy(ctx, e.kind, e.x, e.y, e.w, e.h, e.facing, e.state, this.time, e.deadTimer);
    }

    // Boss & clones
    if (this.boss) {
      for (const c of this.boss.clones) {
        ctx.save();
        ctx.globalAlpha = 0.45;
        drawBoss(
          ctx,
          this.boss.def.id,
          c.x - 30,
          c.y,
          60,
          120,
          c.vx >= 0 ? 1 : -1,
          'attack',
          this.boss.phase,
          this.time,
          false,
          false,
          0
        );
        ctx.restore();
      }
      if (!this.boss.defeated || this.boss.deadTimer < 1.3) {
        drawBoss(
          ctx,
          this.boss.def.id,
          this.boss.x,
          this.boss.y,
          this.boss.w,
          this.boss.h,
          this.boss.facing,
          this.boss.state,
          this.boss.phase,
          this.time,
          this.boss.hitFlashTimer > 0,
          this.boss.shieldActive,
          this.boss.defeated ? Math.min(1, this.boss.deadTimer / 1.3) : 0,
          this.boss.moveName
        );
      }
    }

    // Projectiles (real generated VFX sprites with circle fallback)
    for (const pr of this.projectiles) {
      if (!drawProjectileSprite(ctx, pr.x, pr.y, pr.vx, pr.r, pr.color)) {
        ctx.fillStyle = pr.color;
        ctx.beginPath();
        ctx.arc(pr.x, pr.y, pr.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(pr.x, pr.y, pr.r * 0.45, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Crisp floating combat damage numbers
    for (const ft of this.floatingTexts) {
      const alpha = Math.max(0, Math.min(1, ft.life / ft.maxLife));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = `${ft.big ? 'bold 18px' : 'bold 13px'} ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.85)';
      ctx.strokeText(ft.text, Math.round(ft.x), Math.round(ft.y));
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, Math.round(ft.x), Math.round(ft.y));
      ctx.restore();
    }

    // Hero (The Nameless) with warm dynamic lantern glow
    const lanternX = this.player.x + this.player.w / 2 + this.player.facing * 6;
    const lanternY = this.player.y + this.player.h - 14;
    if (this.areaId !== 'ending') {
      const flick = Math.sin(this.time * 7.5) * 6;
      const lg = ctx.createRadialGradient(lanternX, lanternY, 4, lanternX, lanternY, 155 + flick);
      lg.addColorStop(0, 'rgba(238, 212, 162, 0.24)');
      lg.addColorStop(0.45, 'rgba(204, 184, 152, 0.08)');
      lg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lanternX, lanternY, 155 + flick, 0, Math.PI * 2);
      ctx.fill();
    }

    const interiorScale = this.areaId === 'prologue' ? 1.32 : 1;
    if (this.mode === 'cutscene' && this.cutscene) {
      // Soft theatrical stage spotlight + gently swaying volumetric light shafts
      const spotX = this.cutsceneAnchorX + this.cutsceneCamOffsetX * 0.5;
      const spotY = this.cutsceneAnchorY - 36;
      const sg = ctx.createRadialGradient(spotX, spotY, 16, spotX, spotY, 280);
      sg.addColorStop(0, 'rgba(246, 228, 188, 0.24)');
      sg.addColorStop(0.55, 'rgba(186, 206, 236, 0.08)');
      sg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(spotX, spotY, 280, 0, Math.PI * 2);
      ctx.fill();

      // Volumetric swaying light rays descending gently behind the actors
      ctx.save();
      for (let r = 0; r < 3; r++) {
        const sway = Math.sin(this.time * (0.42 + r * 0.14) + r * 2.1) * 28;
        const bx = spotX - 110 + r * 110 + sway;
        const bw = 46 + r * 12;
        const rg = ctx.createLinearGradient(bx, spotY - 260, bx, this.cutsceneAnchorY + 8);
        const rayAlpha = 0.065 + Math.sin(this.time * 0.9 + r) * 0.02;
        rg.addColorStop(0, `rgba(242, 232, 208, 0)`);
        rg.addColorStop(0.55, `rgba(242, 232, 208, ${rayAlpha.toFixed(3)})`);
        rg.addColorStop(1, `rgba(242, 232, 208, 0)`);
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.moveTo(bx - bw * 0.35, spotY - 260);
        ctx.lineTo(bx + bw * 0.35, spotY - 260);
        ctx.lineTo(bx + bw, this.cutsceneAnchorY + 8);
        ctx.lineTo(bx - bw * 0.65, this.cutsceneAnchorY + 8);
        ctx.closePath();
        ctx.fill();
      }
      // Ambient ground ripples (rain) or drifting golden mist wisps across the stage floor
      const currentBeat = this.cutscene.beats[this.cutscene.beatIndex];
      if (currentBeat?.effect === 'rain') {
        for (let i = 0; i < 10; i++) {
          const cycle = (this.time * 1.45 + i * 0.37) % 1;
          const rx = spotX - 210 + ((i * 53) % 420);
          const ry = this.cutsceneAnchorY - 2 + ((i * 7) % 6);
          ctx.strokeStyle = `rgba(196, 220, 246, ${(1 - cycle) * 0.38})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.ellipse(rx, ry, 2 + cycle * 11, 1 + cycle * 3, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else {
        for (let i = 0; i < 14; i++) {
          const drift = (this.time * (14 + (i % 4) * 5) + i * 41) % 440;
          const mx = spotX - 220 + drift;
          const my = this.cutsceneAnchorY - 12 - ((i * 23 + Math.sin(this.time * 1.3 + i) * 18) % 165);
          const ma = Math.sin((drift / 440) * Math.PI) * 0.42;
          ctx.fillStyle = currentBeat?.effect === 'dawn' ? `rgba(255, 228, 174, ${ma})` : `rgba(218, 226, 242, ${ma})`;
          ctx.fillRect(Math.round(mx), Math.round(my), i % 3 === 0 ? 3 : 2, i % 3 === 0 ? 3 : 2);
        }
      }
      ctx.restore();

      // Render real animated character sprites directly inside the live game world!
      for (const actor of this.cutsceneActors) {
        const ax = this.cutsceneAnchorX + actor.x;
        const ay = this.cutsceneAnchorY + actor.offsetY;
        const activePose: CutsceneActorPose = actor.moving ? 'walk' : actor.pose;
        if (actor.character === 'hero') {
          const heroPose: PlayerAnimState['name'] =
            activePose === 'walk'
              ? 'walk'
              : activePose === 'kneel'
              ? 'interact'
              : activePose === 'reach'
              ? 'reachMemory'
              : activePose === 'lookUp'
              ? 'lookUp'
              : 'idle';
          ctx.save();
          ctx.globalAlpha = Math.max(0, Math.min(1, actor.alpha));
          drawHero(
            ctx,
            ax - this.player.w / 2,
            ay - this.player.h,
            this.player.w,
            this.player.h,
            actor.facing,
            { name: heroPose, frame: 0, timer: this.time },
            this.time,
            false,
            1.1,
            1.1,
            this.activeWeaponId
          );
          ctx.restore();
        } else {
          drawGhost(ctx, actor.character, ax, ay, this.time, actor.alpha, activePose, actor.facing);
        }
      }
    } else {
      drawHero(
        ctx,
        this.player.x,
        this.player.y,
        this.player.w,
        this.player.h,
        this.player.facing,
        this.player.anim,
        this.time,
        this.player.invulnTimer > 0 && this.player.dashTimer <= 0,
        this.player.scaleX * interiorScale,
        this.player.scaleY * interiorScale,
        this.activeWeaponId
      );
    }

    // Floating magnetic Soul Orbs (enemy kill rewards)
    for (const orb of this.soulOrbs) {
      drawSoulOrb(ctx, orb.x, orb.y, orb.vx, orb.vy, orb.r, this.time);
    }

    // Pooled particles
    for (const pt of this.particles) {
      if (!pt.active) continue;
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.fillRect(Math.round(pt.x), Math.round(pt.y), Math.round(pt.size), Math.round(pt.size));
    }
    ctx.globalAlpha = 1;

    // Foreground props
    for (const pr of this.area.props) {
      if (pr.layer === 'front' && !pr.hiddenVisual) drawProp(ctx, pr, this.time);
    }

    ctx.restore(); // end world space

    // 4. Despair Phase 3 — Darkness Arena vignette focusing on hero lantern!
    if (this.boss && this.boss.active && !this.boss.defeated && this.boss.def.id === 'despair' && this.boss.phase === 3) {
      const screenLx = lanternX - this.camX;
      const screenLy = lanternY - this.camY;
      const dg = ctx.createRadialGradient(screenLx, screenLy, 80, screenLx, screenLy, 290);
      dg.addColorStop(0, 'rgba(0,0,0,0)');
      dg.addColorStop(1, 'rgba(4,4,8,0.88)');
      ctx.fillStyle = dg;
      ctx.fillRect(0, 0, vw, VIRTUAL_HEIGHT);
    }

    // 5. T5 living biome ambient fauna/motes/foreground silhouettes + weather overlay
    renderBiomeForeground(ctx, this.areaId, this.camX, vw, VIRTUAL_HEIGHT, this.time);
    this.renderWeather(ctx, vw);

    // 6. Subtle atmospheric vignette (softens noticeably after clearing the area's shadow boss)
    if (this.areaId !== 'ending') {
      const vg = ctx.createRadialGradient(
        vw / 2,
        VIRTUAL_HEIGHT / 2,
        VIRTUAL_HEIGHT * (bossCleared ? 0.42 : 0.34),
        vw / 2,
        VIRTUAL_HEIGHT / 2,
        vw * 0.68
      );
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(1, bossCleared ? 'rgba(0,0,0,0.28)' : 'rgba(0,0,0,0.48)');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, vw, VIRTUAL_HEIGHT);
    }

    // Low HP pulse vignette
    if (this.player.hp < 30 && !this.player.dead && this.areaId !== 'ending') {
      const pAlpha = (Math.sin(this.time * 5.2) * 0.5 + 0.5) * 0.24;
      ctx.fillStyle = `rgba(148, 36, 40, ${pAlpha})`;
      ctx.fillRect(0, 0, vw, VIRTUAL_HEIGHT);
    }

    // Fade curtain (with warm biome portal bloom during T4 door transition)
    if (this.doorTransition && this.doorTransition.glowIntensity > 0.1) {
      const theme = DOOR_THEMES[this.areaId] ?? DOOR_THEMES.prologue;
      const bloomA = Math.min(0.68, this.doorTransition.fadeAlpha * 0.72);
      ctx.fillStyle = `${theme.glowRgba}${bloomA.toFixed(3)})`;
      ctx.fillRect(0, 0, vw, VIRTUAL_HEIGHT);
    }
    if (this.fadeAlpha > 0.005) {
      ctx.fillStyle = `rgba(5, 6, 8, ${this.fadeAlpha})`;
      ctx.fillRect(0, 0, vw, VIRTUAL_HEIGHT);
    }

    ctx.restore();
  }

  private renderTitleScene(ctx: CanvasRenderingContext2D, vw: number, vh: number): void {
    ctx.fillStyle = '#07080b';
    ctx.fillRect(0, 0, vw, vh);

    const img = this.backdropImages.get('title');
    if (img && img.complete && img.naturalWidth > 0) {
      const imgAspect = img.naturalWidth / img.naturalHeight;
      const drawW = Math.max(vw, vh * imgAspect);
      const drawH = drawW / imgAspect;
      const drift = Math.sin(this.time * 0.12) * 14;
      ctx.drawImage(img, (vw - drawW) / 2 + drift, (vh - drawH) / 2, drawW, drawH);
    }

    // Soft calm scrim so title lockup & menu stay ultra legible (balanced for centered Arabic, left-weighted for English)
    if (this.settings.language === 'ar') {
      ctx.fillStyle = 'rgba(6, 7, 10, 0.22)';
      ctx.fillRect(0, 0, vw, vh);
    } else {
      if (!this.cachedTitleScrimGrad || this.cachedTitleScrimW !== vw) {
        const scrim = ctx.createLinearGradient(0, 0, vw * 0.72, 0);
        scrim.addColorStop(0, 'rgba(6, 7, 10, 0.82)');
        scrim.addColorStop(0.55, 'rgba(6, 7, 10, 0.42)');
        scrim.addColorStop(1, 'rgba(6, 7, 10, 0.08)');
        this.cachedTitleScrimGrad = scrim;
        this.cachedTitleScrimW = vw;
      }
      ctx.fillStyle = this.cachedTitleScrimGrad;
      ctx.fillRect(0, 0, vw, vh);
    }

    // Subtle ground ledge + original classic idling hero silhouette on right side facing ruins
    ctx.fillStyle = '#0d0e12';
    ctx.fillRect(0, vh - 86, vw, 90);
    ctx.fillStyle = '#262a33';
    ctx.fillRect(0, vh - 86, vw, 3);

    const hx = vw * 0.7;
    const hy = vh - 86 - 44;
    const flick = Math.sin(this.time * 5.2) * 8;
    const lg = ctx.createRadialGradient(hx + 16, hy + 28, 4, hx + 16, hy + 28, 175 + flick);
    lg.addColorStop(0, 'rgba(235, 206, 152, 0.28)');
    lg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(hx + 16, hy + 28, 175 + flick, 0, Math.PI * 2);
    ctx.fill();

    drawHero(
      ctx,
      hx,
      hy,
      24,
      44,
      1,
      { name: 'idle', frame: 0, timer: this.time },
      this.time,
      false,
      1.35,
      1.35,
      'ashen_blade',
      true
    );

    this.renderFogLayer(ctx, vw, 0.12, 0.22);
    this.renderWeather(ctx, vw);
  }

  private renderClosingEye(ctx: CanvasRenderingContext2D, cx: number, cy: number, open: number): void {
    ctx.save();
    ctx.translate(cx, cy);
    const w = 180;
    const h = Math.max(2, open * 68);
    ctx.beginPath();
    ctx.moveTo(-w, 0);
    ctx.quadraticCurveTo(0, -h * 1.4, w, 0);
    ctx.quadraticCurveTo(0, h * 1.4, -w, 0);
    ctx.closePath();
    ctx.fillStyle = '#d4dae2';
    ctx.fill();
    ctx.clip();
    // Iris & pupil
    ctx.fillStyle = '#384659';
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#090b0f';
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.beginPath();
    ctx.arc(-8, -8, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private renderFogLayer(ctx: CanvasRenderingContext2D, vw: number, speed: number, opacity: number): void {
    ctx.save();
    ctx.fillStyle = this.area.palette.fogColor;
    ctx.globalAlpha = opacity;
    const offset = (this.time * 28 * speed + this.camX * speed) % 520;
    for (let x = -520; x < vw + 520; x += 420) {
      ctx.beginPath();
      ctx.ellipse(x - offset, VIRTUAL_HEIGHT - 130, 320, 95, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private renderWeather(ctx: CanvasRenderingContext2D, vw: number): void {
    const w = this.mode === 'title' ? 'rain' : this.area.weather;
    if (w === 'none') return;
    ctx.save();
    if (w === 'rain' || w === 'heavyRain') {
      ctx.strokeStyle = w === 'heavyRain' ? 'rgba(182, 200, 222, 0.28)' : 'rgba(176, 194, 218, 0.18)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      const count = w === 'heavyRain' ? this.weatherDrops.length : 72;
      for (let i = 0; i < count; i++) {
        const d = this.weatherDrops[i];
        const rx = d.x % (vw + 80);
        ctx.moveTo(rx, d.y);
        ctx.lineTo(rx - 3, d.y + d.len);
      }
      ctx.stroke();
    } else if (w === 'ash') {
      ctx.fillStyle = 'rgba(220, 180, 152, 0.35)';
      for (let i = 0; i < 65; i++) {
        const d = this.weatherDrops[i];
        ctx.fillRect(d.x % vw, d.y, 2.5, 2.5);
      }
    } else {
      ctx.fillStyle = w === 'spores' ? 'rgba(186, 208, 178, 0.28)' : 'rgba(205, 218, 236, 0.24)';
      for (let i = 0; i < 42; i++) {
        const d = this.weatherDrops[i];
        ctx.fillRect(d.x % vw, d.y, 2, 2);
      }
    }
    ctx.restore();
  }

  private renderPrologueRoomArchitecture(ctx: CanvasRenderingContext2D, roomW: number, roomH: number): void {
    const floorY = 554;
    // Deep recessed gothic plaster wall backdrop (cached)
    if (!this.cachedPrologueWallGrad) {
      const wallG = ctx.createLinearGradient(0, 0, 0, floorY);
      wallG.addColorStop(0, '#0d1016');
      wallG.addColorStop(0.5, '#191f2b');
      wallG.addColorStop(1, '#12161f');
      this.cachedPrologueWallGrad = wallG;
    }
    ctx.fillStyle = this.cachedPrologueWallGrad;
    ctx.fillRect(0, 0, roomW, floorY);

    // Subtle striped aged damask wallpaper panels
    ctx.fillStyle = 'rgba(255, 255, 255, 0.025)';
    for (let wx = 42; wx < roomW - 42; wx += 48) {
      ctx.fillRect(wx, 68, 2, floorY - 190);
      ctx.fillRect(wx + 24, 68, 12, floorY - 190);
    }

    // Ceiling timber deck & exposed oak support rafters
    ctx.fillStyle = '#120e0c';
    ctx.fillRect(0, 0, roomW, 68);
    ctx.fillStyle = '#241c17';
    ctx.fillRect(0, 56, roomW, 12);
    for (let bx = 110; bx < roomW; bx += 220) {
      ctx.fillStyle = '#1a1310';
      ctx.fillRect(bx, 0, 32, 74);
      ctx.fillStyle = '#332620';
      ctx.fillRect(bx + 2, 62, 28, 6);
    }

    // Carved gothic wooden wainscoting & dado rail along lower wall
    const wainscotY = floorY - 126;
    ctx.fillStyle = '#201915';
    ctx.fillRect(0, wainscotY, roomW, 126);
    ctx.fillStyle = '#3a2c24';
    ctx.fillRect(0, wainscotY - 6, roomW, 10); // dado rail cap
    ctx.fillStyle = '#4e3c31';
    ctx.fillRect(0, wainscotY - 6, roomW, 2);
    for (let pxX = 56; pxX < roomW - 60; pxX += 92) {
      ctx.fillStyle = '#17120f';
      ctx.fillRect(pxX, wainscotY + 14, 72, 92);
      ctx.fillStyle = '#2b221c';
      ctx.fillRect(pxX + 4, wainscotY + 18, 64, 84);
    }

    // Baseboard moulding
    ctx.fillStyle = '#2e231c';
    ctx.fillRect(0, floorY - 14, roomW, 14);
    ctx.fillStyle = '#47362b';
    ctx.fillRect(0, floorY - 14, roomW, 2);

    // Hardwood floorboard deck with plank joints & moonlight reflection pools (cached)
    if (!this.cachedPrologueFloorGrad) {
      const fg = ctx.createLinearGradient(0, floorY, 0, roomH);
      fg.addColorStop(0, '#2e231c');
      fg.addColorStop(0.28, '#231a15');
      fg.addColorStop(1, '#120d0a');
      this.cachedPrologueFloorGrad = fg;
    }
    ctx.fillStyle = this.cachedPrologueFloorGrad;
    ctx.fillRect(0, floorY, roomW, roomH - floorY);
    for (let py = floorY + 20; py < roomH; py += 26) {
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.fillRect(0, py, roomW, 2);
      ctx.fillStyle = 'rgba(255,255,255,0.03)';
      ctx.fillRect(0, py + 2, roomW, 3);
    }
    // Perspective plank seam lines converging mildly toward center
    ctx.strokeStyle = 'rgba(0,0,0,0.38)';
    ctx.lineWidth = 2;
    for (let fx = 0; fx <= roomW; fx += 86) {
      ctx.beginPath();
      ctx.moveTo(fx, floorY);
      ctx.lineTo(fx + (fx - roomW / 2) * 0.24, roomH);
      ctx.stroke();
    }

    // Pale moonlit pool cast on floorboards directly under window (cached)
    if (!this.cachedProloguePoolGrad) {
      const poolG = ctx.createRadialGradient(620, floorY + 34, 18, 620, floorY + 46, 220);
      poolG.addColorStop(0, 'rgba(176, 204, 236, 0.22)');
      poolG.addColorStop(1, 'rgba(176, 204, 236, 0)');
      this.cachedProloguePoolGrad = poolG;
    }
    ctx.fillStyle = this.cachedProloguePoolGrad;
    ctx.beginPath();
    ctx.ellipse(620, floorY + 42, 220, 48, 0, 0, Math.PI * 2);
    ctx.fill();

    // Floating dust motes shimmering in moonlight beam
    ctx.fillStyle = 'rgba(220, 234, 248, 0.42)';
    for (let i = 0; i < 16; i++) {
      const mx = 520 + ((i * 39 + Math.sin(this.time * 0.7 + i) * 24) % 240);
      const my = 240 + ((i * 29 + this.time * 8) % 290);
      ctx.fillRect(mx, my, 2, 2);
    }

    // Framing left/right warm carved oak architectural pilasters
    ctx.fillStyle = '#1c1512';
    ctx.fillRect(-40, 0, 82, roomH);
    ctx.fillRect(roomW - 42, 0, 82, roomH);
    ctx.fillStyle = '#2d221c';
    ctx.fillRect(28, 0, 14, roomH);
    ctx.fillRect(roomW - 42, 0, 14, roomH);
    ctx.fillStyle = '#47362b';
    ctx.fillRect(40, 0, 3, floorY);
    ctx.fillRect(roomW - 43, 0, 3, floorY);
    ctx.fillStyle = '#15100d';
    ctx.fillRect(43, 0, 4, floorY);
    ctx.fillRect(roomW - 47, 0, 4, floorY);
  }

  public dispose(): void {
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    window.removeEventListener('keydown', this.handleKeyDownBound);
    window.removeEventListener('keyup', this.handleKeyUpBound);
    window.removeEventListener('blur', this.handleBlurBound);
    document.removeEventListener('visibilitychange', this.handleVisibilityBound);
    window.removeEventListener('gamepadconnected', this.handleGamepadConnectedBound);
    window.removeEventListener('gamepaddisconnected', this.handleGamepadDisconnectedBound);
    this.canvas.removeEventListener('mousedown', this.handleMouseDownBound);
    this.resizeObserver?.disconnect();
    this.audio.dispose();
  }
}

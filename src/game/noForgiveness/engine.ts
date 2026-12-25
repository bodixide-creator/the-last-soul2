import { AudioSystem } from '../audio';
import {
  PLAYER_PHYSICS,
  clampDt,
  rectsOverlap,
  resolveAxisCollisions,
  type SolidSurface,
} from '../physics';
import { getSpritePack, onSpritePackReady, type ExtractedFrame, type SpriteSheetPack } from '../spriteImages';
import { SharedGamepadPoller } from '../systems/gamepad';
import { classifyGamepadId, getInputGlyphs, type InputDeviceKind } from '../systems/inputGlyphs';
import type { GameSettings } from '../types';
import {
  loadNfSave,
  markNfStageUnlocked,
  saveNfSave,
} from './secretCode';
import { NF_STAGES } from './stages';
import {
  NF_AUDIO_LOGS,
  NF_POST_ENDING_GATE,
  NF_SCENES,
  PSYCH_PROFILES,
} from './story';
import type {
  AudioLogDef,
  ChoiceTone,
  NfActiveScene,
  NfBossDef,
  NfCharacterId,
  NfEnemyKind,
  NfPhaseMode,
  NfSnapshot,
  NfStageDef,
  NoForgivenessSave,
  SecretStageId,
} from './types';

interface NfEnemyRuntime {
  id: string;
  kind: NfEnemyKind;
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  hp: number;
  maxHp: number;
  facing: 1 | -1;
  patrolMinX: number;
  patrolMaxX: number;
  hitFlash: number;
  dead: boolean;
  vanishAlpha: number;
  attackTimer: number;
  windupTimer: number;
  lungeTimer: number;
  frozen: boolean;
}

interface NfBossRuntime {
  def: NfBossDef;
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  hp: number;
  phase: number;
  facing: 1 | -1;
  active: boolean;
  dead: boolean;
  hitFlash: number;
  attackTimer: number;
  windupTimer: number;
  isAttacking: boolean;
  flashQuoteTimer: number;
}

interface NfProjectile {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  fromPlayer: boolean;
  life: number;
  color: string;
}

interface MirrorEchoPoint {
  x: number;
  y: number;
  facing: 1 | -1;
}

interface RainDrop {
  x: number;
  y: number;
  len: number;
  speed: number;
}

interface BloodDrop {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
}

interface BloodDecal {
  x: number;
  y: number;
  w: number;
  h: number;
  alpha: number;
}

const VIRTUAL_W = 1280;
const VIRTUAL_H = 720;

const JUDGE_FLASH_QUOTES_EN = [
  '"I was tired."',
  '"You stopped listening."',
  '"10:15 — Missed Call."',
  '"Intention does not fix what broke."',
];

const JUDGE_FLASH_QUOTES_AR = [
  '"كنتُ مرهقًا."',
  '"لم تعد تصغي إليّ."',
  '"١٠:١٥ — مكالمة فائتة."',
  '"النيّة وحدها لا تُصلح ما انكسر."',
];

export class NoForgivenessEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private settings: GameSettings;
  private audio: AudioSystem;
  private sprites: SpriteSheetPack;
  private unsubSprites: () => void;
  private onSnapshot: (snap: NfSnapshot) => void;

  private save: NoForgivenessSave;
  private stage: NfStageDef;
  private phase: NfPhaseMode = 'opening_black';

  // Loop
  private rafId: number | null = null;
  private lastTs = 0;
  private time = 0;
  private hudTimer = 0;

  // Player state
  private px = 160;
  private py = 476;
  private pw = 24;
  private ph = 44;
  private pvx = 0;
  private pvy = 0;
  private onGround = false;
  private onWall: -1 | 0 | 1 = 0;
  private facing: 1 | -1 = 1;
  private hp = 100;
  private maxHp = 100;
  private jumpsUsed = 0;
  private invulnTimer = 0;
  private attackTimer = 0;
  private attackHitSet = new Set<string>();
  private dashTimer = 0;
  private dashCooldown = 0;
  private climbing = false;
  private stepTimer = 0;
  private lockInputTimer = 0;

  // Delayed mirror trail (Hospital Stage 1)
  private mirrorTrail: MirrorEchoPoint[] = [];

  // Camera
  private camX = 0;
  private camZoom = 1.0;
  private shakeTimer = 0;
  private shakeAmp = 0;

  // Entities & world flags
  private enemies: NfEnemyRuntime[] = [];
  private boss: NfBossRuntime | null = null;
  private projectiles: NfProjectile[] = [];
  private openGates = new Set<string>();
  private activatedInteract = new Set<string>();
  private crumbledPlatforms = new Set<number>();
  private schoolPuzzleProgress = 0;
  private vanishedFigures = new Set<string>();
  private pendingPostSceneId: string | null = null;
  private bossGateLocked = false;

  // Scene & narrative overlays
  private activeScene: NfActiveScene | null = null;
  private activeAudioLog: AudioLogDef | null = null;
  private openingTimer = 0;
  private openingBeepCount = 0;
  private psychCaption: string | null = null;
  private psychCaptionTimer = 0;
  private bannerTimer = 0;
  private toastText: string | null = null;
  private toastTimer = 0;
  private glitchIntensity = 0;
  private flashQuote: string | null = null;
  private flashQuoteTimer = 0;
  private elevatorTimer = 0;
  private elevatorMsg: string | null = null;
  private endingTimer = 0;
  private endingBreathTimer = 0;
  private endingStep = 0;
  private puzzleHint: string | null = null;
  private puzzleHintTimer = 0;

  // Atmospheric weather & brutal gore FX
  private rainDrops: RainDrop[] = [];
  private bloodDrops: BloodDrop[] = [];
  private bloodDecals: BloodDecal[] = [];
  private hitstopTimer = 0;
  private damageVignette = 0;

  // Input state
  private keys = new Set<string>();
  private virtualLeft = false;
  private virtualRight = false;
  private jumpQueued = false;
  private controllerConnected = false;
  private inputDevice: InputDeviceKind = 'keyboard';
  private gamepadPoller = new SharedGamepadPoller();
  private padMoveDir: -1 | 0 | 1 = 0;
  private padUpHeld = false;
  private padDownHeld = false;
  private parryTimer = 0;
  private parryCooldown = 0;
  private counterReadyTimer = 0;
  private parryRingTimer = 0;
  private slowMoTimer = 0;
  private counterText: { text: string; x: number; y: number; life: number; color: string } | null = null;

  constructor(
    canvas: HTMLCanvasElement,
    settings: GameSettings,
    initialStageId: SecretStageId | undefined,
    onSnapshot: (snap: NfSnapshot) => void
  ) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas2D context unavailable');
    this.ctx = ctx;
    this.settings = settings;
    this.audio = new AudioSystem(settings);
    this.audio.unlock();
    this.sprites = getSpritePack();
    this.unsubSprites = onSpritePackReady((pack) => {
      this.sprites = pack;
    });
    this.onSnapshot = onSnapshot;
    this.save = loadNfSave();

    const targetStage = initialStageId && NF_STAGES[initialStageId]
      ? initialStageId
      : this.save.currentStageId || 'nf_awakening';
    this.stage = NF_STAGES[targetStage];

    for (let i = 0; i < 95; i++) {
      this.rainDrops.push({
        x: Math.random() * VIRTUAL_W,
        y: Math.random() * VIRTUAL_H,
        len: 14 + Math.random() * 22,
        speed: 480 + Math.random() * 340,
      });
    }

    this.bindEvents();
    this.loadStage(targetStage, targetStage === 'nf_awakening' && !this.save.seenScenes.includes('s1_mara_intro'));
    this.resizeCanvas();
    this.lastTs = performance.now();
    this.loop(this.lastTs);
  }

  public applySettings(next: GameSettings): void {
    this.settings = next;
    this.audio.applySettings(next);
    this.emitSnapshot();
  }

  public toggleMute(): void {
    this.settings = { ...this.settings, muted: !this.settings.muted };
    this.audio.applySettings(this.settings);
    this.emitSnapshot();
  }

  public resume(): void {
    if (this.phase === 'paused') {
      this.phase = 'playing';
      this.emitSnapshot();
    }
  }

  public restartStage(): void {
    this.loadStage(this.stage.id, false);
  }

  public selectStage(stageId: SecretStageId): void {
    if (!NF_STAGES[stageId]) return;
    this.loadStage(stageId, false);
  }

  public setVirtualMove(dir: 'left' | 'right', down: boolean): void {
    if (dir === 'left') this.virtualLeft = down;
    else this.virtualRight = down;
  }

  public triggerVirtualAction(action: 'jump' | 'dash' | 'attack' | 'heavy' | 'interact' | 'pulse'): void {
    this.audio.unlock();
    if (this.phase === 'scene') {
      this.advanceScene();
      return;
    }
    if (this.phase === 'audiolog') {
      this.closeAudioLog();
      return;
    }
    if (action === 'jump') this.jumpQueued = true;
    else if (action === 'attack') this.tryAttack();
    else if (action === 'heavy') this.tryParry();
    else if (action === 'dash') this.tryDash();
    else if (action === 'interact') this.tryInteract();
  }

  public releaseVirtualJump(): void {
    if (this.pvy < -180) this.pvy *= 0.52;
  }

  public advanceScene(): void {
    if (!this.activeScene) return;
    const sc = this.activeScene;
    const line = sc.lines[sc.lineIndex];
    if (!line) {
      this.finishScene();
      return;
    }
    // If waiting for player choice selection, ignore plain advance
    if (sc.awaitingChoice && !sc.selectedReply) return;

    const fullText = sc.selectedReply
      ? (this.settings.language === 'ar' ? sc.selectedReply.ar : sc.selectedReply.en)
      : (this.settings.language === 'ar' ? line.ar : line.en);

    if (!sc.complete) {
      sc.charIndex = fullText.length;
      sc.complete = true;
      this.emitSnapshot();
      return;
    }

    // Check if this line presents branching choices
    if (!sc.selectedReply && line.choices && line.choices.length > 0 && !sc.awaitingChoice) {
      sc.awaitingChoice = true;
      this.emitSnapshot();
      return;
    }

    // Advance to next line
    sc.selectedReply = null;
    sc.awaitingChoice = false;
    sc.lineIndex += 1;
    if (sc.lineIndex >= sc.lines.length) {
      this.finishScene();
      return;
    }
    sc.charIndex = 0;
    sc.complete = false;
    this.onEnterLine(sc.lines[sc.lineIndex]);
    this.emitSnapshot();
  }

  public chooseDialogueOption(choiceId: string): void {
    if (!this.activeScene) return;
    const sc = this.activeScene;
    const line = sc.lines[sc.lineIndex];
    if (!line?.choices) return;
    const opt = line.choices.find((c) => c.id === choiceId);
    if (!opt) return;

    this.audio.playMenuClick(true);
    this.save.choiceHistory[opt.id] = opt.tone as ChoiceTone;
    saveNfSave(this.save);
    sc.selectedReply = {
      speaker: opt.replySpeaker,
      en: opt.replyEn,
      ar: opt.replyAr,
    };
    sc.awaitingChoice = false;
    sc.charIndex = 0;
    sc.complete = false;
    this.emitSnapshot();
  }

  public skipScene(): void {
    if (!this.activeScene) return;
    this.finishScene();
  }

  public closeAudioLog(): void {
    if (this.phase === 'audiolog') {
      this.activeAudioLog = null;
      this.phase = 'playing';
      this.audio.setTheme(this.stage.musicTheme);
      this.emitSnapshot();
    }
  }

  public openAudioLogById(logId: string): void {
    const found = NF_AUDIO_LOGS.find((l) => l.id === logId);
    if (!found) return;
    if (!this.save.collectedAudioLogs.includes(found.id)) return;
    this.activeAudioLog = found;
    this.phase = 'audiolog';
    this.audio.playGhostCue(true);
    this.emitSnapshot();
  }

  public loadStage(stageId: SecretStageId, playOpeningBlack = false): void {
    const def = NF_STAGES[stageId];
    this.stage = def;
    this.save = markNfStageUnlocked(stageId, def.psychStage);

    this.px = def.spawnX;
    this.py = def.spawnY;
    this.pvx = 0;
    this.pvy = 0;
    this.onGround = false;
    this.facing = 1;
    this.hp = this.maxHp;
    this.invulnTimer = 0.6;
    this.attackTimer = 0;
    this.dashTimer = 0;
    this.dashCooldown = 0;
    this.lockInputTimer = 0;
    this.climbing = false;
    this.mirrorTrail = [];
    this.projectiles = [];
    this.openGates.clear();
    this.activatedInteract.clear();
    this.crumbledPlatforms.clear();
    this.schoolPuzzleProgress = 0;
    this.vanishedFigures.clear();
    this.bossGateLocked = false;
    this.pendingPostSceneId = null;
    this.elevatorTimer = 0;
    this.elevatorMsg = null;
    this.activeAudioLog = null;
    this.activeScene = null;
    this.flashQuote = null;
    this.flashQuoteTimer = 0;
    this.puzzleHint = null;
    this.puzzleHintTimer = 0;
    this.bloodDrops = [];
    this.bloodDecals = [];
    this.hitstopTimer = 0;
    this.damageVignette = 0;

    // Spawn brutal Season 2 enemies
    this.enemies = def.enemies.map((sp) => ({
      id: sp.id,
      kind: sp.kind,
      x: sp.x,
      y: sp.y,
      w: sp.kind === 'prisoner' || sp.kind === 'furnace' ? 46 : sp.kind === 'classmate' ? 38 : 40,
      h: sp.kind === 'prisoner' || sp.kind === 'furnace' ? 68 : sp.kind === 'classmate' ? 42 : 62,
      vx: sp.kind === 'hollow_patient' ? 48 : sp.kind === 'classmate' ? 140 : 76,
      hp: sp.kind === 'prisoner' || sp.kind === 'furnace' ? 110 : 62,
      maxHp: sp.kind === 'prisoner' || sp.kind === 'furnace' ? 110 : 62,
      facing: -1,
      patrolMinX: sp.patrolMinX,
      patrolMaxX: sp.patrolMaxX,
      hitFlash: 0,
      dead: false,
      vanishAlpha: 1,
      attackTimer: 1.1 + Math.random() * 0.6,
      windupTimer: 0,
      lungeTimer: 0,
      frozen: false,
    }));

    // Spawn boss if stage has one
    if (def.boss) {
      this.boss = {
        def: def.boss,
        x: def.boss.spawnX,
        y: def.boss.spawnY,
        w: def.boss.id === 'the_final_judge' ? 68 : 74,
        h: def.boss.id === 'the_final_judge' ? 132 : 112,
        vx: 0,
        hp: def.boss.maxHp,
        phase: 1,
        facing: -1,
        active: false,
        dead: false,
        hitFlash: 0,
        attackTimer: 1.6,
        windupTimer: 0,
        isAttacking: false,
        flashQuoteTimer: 0,
      };
    } else {
      this.boss = null;
    }

    // Center camera immediately on spawn
    this.camX = Math.max(0, Math.min(def.width - VIRTUAL_W, this.px - VIRTUAL_W * 0.35));

    const psych = PSYCH_PROFILES[def.psychStage];
    this.psychCaption = this.settings.language === 'ar' ? psych.captionAr : psych.captionEn;
    this.psychCaptionTimer = playOpeningBlack ? 0 : 3.2;
    this.bannerTimer = playOpeningBlack ? 0 : 3.8;

    if (playOpeningBlack) {
      this.phase = 'opening_black';
      this.openingTimer = 0;
      this.openingBeepCount = 0;
      this.audio.silenceAllAudio();
    } else {
      this.phase = 'playing';
      this.audio.setTheme(def.musicTheme);
      this.audio.setAmbient(
        def.weather === 'rain' || def.weather === 'redRain' ? 'rain' : def.weather === 'fog' ? 'wind' : 'none'
      );
    }
    this.emitSnapshot();
  }

  private startScene(sceneId: string): void {
    const def = NF_SCENES[sceneId];
    if (!def) return;
    this.pvx = 0;
    this.activeScene = {
      sceneId,
      titleEn: def.titleEn,
      titleAr: def.titleAr,
      lines: def.lines,
      lineIndex: 0,
      charIndex: 0,
      complete: false,
      awaitingChoice: false,
      selectedReply: null,
    };
    this.phase = def.isEndingConfession ? 'ending_room' : 'scene';
    this.onEnterLine(def.lines[0]);
    this.emitSnapshot();
  }

  private onEnterLine(line: NfActiveScene['lines'][number]): void {
    if (line.silence) {
      this.audio.setTheme('silence');
    } else if (this.phase === 'scene' && this.stage.musicTheme !== 'silence') {
      this.audio.setTheme(this.stage.musicTheme);
    }
    if (line.lossOfControl === 'wallHit') {
      this.glitchIntensity = 0.65;
      this.addShake(0.38, 11);
      this.audio.playBossHeavySlam(false);
    } else if (line.lossOfControl === 'shudder') {
      this.glitchIntensity = 0.45;
      this.addShake(0.24, 6);
      this.audio.playGlitchBurst(0.18);
    } else if (line.lossOfControl === 'refuseMove') {
      this.lockInputTimer = 0.9;
      this.glitchIntensity = 0.55;
      this.audio.playGlitchBurst(0.24);
    }
  }

  private finishScene(): void {
    if (!this.activeScene) return;
    const endedId = this.activeScene.sceneId;
    if (!this.save.seenScenes.includes(endedId)) {
      this.save.seenScenes.push(endedId);
      saveNfSave(this.save);
    }
    this.activeScene = null;

    if (endedId === 'nf_ending_confession') {
      this.phase = 'ending_black';
      this.endingTimer = 0;
      this.endingStep = 0;
      this.audio.silenceAllAudio();
      this.emitSnapshot();
      return;
    }

    this.phase = 'playing';
    if (this.stage.musicTheme !== 'silence') {
      this.audio.setTheme(this.stage.musicTheme);
    }
    if (endedId === 's3_keeper_pre' && this.boss && !this.boss.dead) {
      this.audio.setTheme('nf_boss_keeper');
    } else if (endedId === 's8_judge_pre' && this.boss && !this.boss.dead) {
      this.audio.setTheme('nf_boss_judge');
    }
    this.emitSnapshot();
  }

  private showToast(msg: string, dur = 2.6): void {
    this.toastText = msg;
    this.toastTimer = dur;
    this.emitSnapshot();
  }

  private addShake(dur: number, amp = 7): void {
    if (!this.settings.screenShake) return;
    this.shakeTimer = Math.max(this.shakeTimer, dur);
    this.shakeAmp = Math.max(this.shakeAmp, amp);
  }

  private tryAttack(): void {
    if (this.phase !== 'playing' || this.attackTimer > 0 || this.lockInputTimer > 0) return;
    this.attackTimer = this.counterReadyTimer > 0 ? 0.22 : 0.28;
    this.attackHitSet.clear();
    this.audio.playSwing(this.counterReadyTimer > 0, 'ashen_blade');
  }

  private tryParry(): void {
    if (this.phase !== 'playing' || this.parryCooldown > 0 || this.lockInputTimer > 0) return;
    this.parryTimer = 0.22;
    this.parryCooldown = 0.48;
    this.audio.playSwing(false, 'mirror_shard');
    this.emitSnapshot();
  }

  private tryDash(): void {
    if (this.phase !== 'playing' || this.dashCooldown > 0 || this.lockInputTimer > 0) return;
    this.dashTimer = 0.19;
    this.dashCooldown = 0.68;
    this.invulnTimer = Math.max(this.invulnTimer, 0.24);
    this.pvx = this.facing * 520;
    this.pvy = 0;
    this.audio.playDash();
  }

  private triggerCounterSuccess(kind: 'parry' | 'dodge'): void {
    this.counterReadyTimer = 2.6;
    this.attackTimer = 0;
    this.parryRingTimer = 0.42;
    this.slowMoTimer = 0.34;
    this.hitstopTimer = 0.095;
    this.hp = Math.min(this.maxHp, this.hp + 8);
    this.invulnTimer = Math.max(this.invulnTimer, 0.45);
    this.addShake(0.22, 8);
    this.audio.playHit(true, 'bell_hammer');
    const isAr = this.settings.language === 'ar';
    this.counterText = {
      text: kind === 'parry' ? (isAr ? 'صدّ!' : 'PARRY!') : (isAr ? 'تفادٍ مثالي!' : 'PERFECT DODGE!'),
      x: this.px + this.pw / 2,
      y: this.py - 18,
      life: 0.9,
      color: kind === 'parry' ? '#f5d47a' : '#7ad6f5',
    };
    this.emitSnapshot();
  }

  private findNearbyInteract(): { type: 'interact' | 'log'; item: unknown } | null {
    const cx = this.px + this.pw / 2;
    const cy = this.py + this.ph / 2;
    for (const log of this.stage.audioLogs) {
      if (this.save.collectedAudioLogs.includes(log.id)) continue;
      if (Math.hypot(cx - log.x, cy - log.y) < 62) {
        return { type: 'log', item: log };
      }
    }
    for (const it of this.stage.interactables) {
      if (it.kind === 'door' && !it.isStageExit) continue;
      const ix = it.x + it.w / 2;
      const iy = it.y + it.h / 2;
      if (Math.hypot(cx - ix, cy - iy) < 68) {
        return { type: 'interact', item: it };
      }
    }
    return null;
  }

  private tryInteract(): void {
    if (this.phase !== 'playing') return;
    const near = this.findNearbyInteract();
    if (!near) return;

    if (near.type === 'log') {
      const log = near.item as AudioLogDef;
      if (!this.save.collectedAudioLogs.includes(log.id)) {
        this.save.collectedAudioLogs.push(log.id);
        saveNfSave(this.save);
      }
      this.activeAudioLog = log;
      this.phase = 'audiolog';
      this.audio.playGhostCue(true);
      this.emitSnapshot();
      return;
    }

    const it = near.item as NfStageDef['interactables'][number];
    if (it.sceneId) {
      this.startScene(it.sceneId);
      return;
    }
    if (it.kind === 'mirror') {
      this.glitchIntensity = 0.55;
      this.audio.playGlitchBurst(0.2);
      this.showToast(
        this.settings.language === 'ar'
          ? (it.revisitTextAr ?? 'تحرك الانعكاس بعد نصف ثانية.')
          : (it.revisitTextEn ?? 'The reflection moved half a second too late.')
      );
      return;
    }
    if (it.kind === 'wallText') {
      this.showToast(
        this.settings.language === 'ar'
          ? (it.revisitTextAr ?? '')
          : (it.revisitTextEn ?? '')
      );
      return;
    }
    if (it.kind === 'clock') {
      this.audio.playMedicalBeep();
      this.showToast(this.settings.language === 'ar' ? 'توقفت الساعة عند ١٠:١٥.' : 'Stopped at 10:15.');
      return;
    }
    if (it.kind === 'generator' || it.kind === 'lever' || it.kind === 'pump') {
      if (!this.activatedInteract.has(it.id)) {
        this.activatedInteract.add(it.id);
        if (it.unlocksGateId) this.openGates.add(it.unlocksGateId);
        this.audio.playDoor();
        this.addShake(0.2, 5);
        this.showToast(
          this.settings.language === 'ar' ? 'فُتح الباب.' : 'Power restored — path unlocked.'
        );
      }
      return;
    }
    if (it.kind === 'chalkboard' && it.puzzleOrder) {
      if (this.activatedInteract.has(it.id)) return;
      if (it.puzzleOrder === this.schoolPuzzleProgress + 1) {
        this.activatedInteract.add(it.id);
        this.schoolPuzzleProgress += 1;
        this.audio.playCheckpoint();
        if (this.schoolPuzzleProgress >= 3 && it.unlocksGateId) {
          this.openGates.add(it.unlocksGateId);
          this.showToast(this.settings.language === 'ar' ? 'اكتمل ترتيب الذاكرة.' : 'Memory order restored.');
        } else {
          this.puzzleHint = `${this.schoolPuzzleProgress} / 3`;
          this.puzzleHintTimer = 2.4;
          this.emitSnapshot();
        }
      } else {
        this.schoolPuzzleProgress = 0;
        for (const key of Array.from(this.activatedInteract)) {
          if (key.startsWith('sch_chalk_')) this.activatedInteract.delete(key);
        }
        this.audio.playGlitchBurst(0.16);
        this.showToast(this.settings.language === 'ar' ? 'الترتيب خاطئ... ابدأ من الأول.' : 'Wrong order... start from I.');
      }
      return;
    }
    if (it.isStageExit) {
      if (this.boss && !this.boss.dead) {
        this.showToast(this.settings.language === 'ar' ? 'عليك المواجهة أولًا.' : 'Face what stands ahead first.');
        return;
      }
      if (it.kind === 'elevator') {
        this.elevatorTimer = 2.4;
        this.elevatorMsg =
          this.settings.language === 'ar'
            ? NF_POST_ENDING_GATE.elevatorErrAr
            : NF_POST_ENDING_GATE.elevatorErrEn;
        this.audio.playGlitchBurst(0.28);
        this.addShake(0.35, 6);
        this.emitSnapshot();
        return;
      }
      if (this.stage.nextStageId) {
        this.loadStage(this.stage.nextStageId, false);
      }
    }
  }

  private getSolids(): SolidSurface[] {
    const out: SolidSurface[] = [];
    this.stage.platforms.forEach((p, idx) => {
      if (p.crumble && this.crumbledPlatforms.has(idx)) return;
      if (p.gateId && this.openGates.has(p.gateId)) return;
      if (p.bossGate && !this.bossGateLocked) return;

      let px = p.x;
      let py = p.y;
      if (p.moveAxis && p.moveRange && p.movePeriod) {
        const wave = Math.sin((this.time / p.movePeriod) * Math.PI * 2);
        if (p.moveAxis === 'y') py += wave * (p.moveRange * 0.5) - p.moveRange * 0.5;
        else px += wave * (p.moveRange * 0.5);
      }
      out.push({ x: px, y: py, w: p.w, h: p.h, oneWay: p.oneWay });
    });
    return out;
  }

  private bindEvents(): void {
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('gamepadconnected', this.handlePadConnect);
    window.addEventListener('gamepaddisconnected', this.handlePadDisconnect);
  }

  private handleResize = (): void => this.resizeCanvas();

  private handlePadConnect = (): void => {
    this.controllerConnected = true;
    this.emitSnapshot();
  };

  private handlePadDisconnect = (): void => {
    this.controllerConnected = false;
    this.emitSnapshot();
  };

  private resizeCanvas(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;
  }

  private handleKeyDown = (e: KeyboardEvent): void => {
    if (e.repeat && (e.code === 'Space' || e.code === 'KeyE' || e.code === 'Enter')) return;
    this.audio.unlock();
    this.keys.add(e.code);

    if (this.phase === 'opening_black') {
      if (e.code === 'Space' || e.code === 'Enter') {
        this.openingTimer = 99;
      }
      return;
    }

    if (e.code === 'Escape') {
      if (this.phase === 'playing') {
        this.phase = 'paused';
        this.emitSnapshot();
      } else if (this.phase === 'paused') {
        this.phase = 'playing';
        this.emitSnapshot();
      } else if (this.phase === 'audiolog') {
        this.closeAudioLog();
      }
      return;
    }

    if (this.phase === 'scene' || this.phase === 'ending_room') {
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE') {
        this.advanceScene();
      }
      return;
    }

    if (this.phase === 'audiolog') {
      // Space is reserved for cassette Play/Pause inside AudioTapePlayer; Escape closes the deck
      return;
    }

    if (this.phase === 'gameover') {
      if (e.code === 'Enter' || e.code === 'Space') this.restartStage();
      return;
    }

    if (this.phase !== 'playing') return;

    if (this.inputDevice !== 'keyboard') {
      this.inputDevice = 'keyboard';
    }
    if (e.code === 'Space' || e.code === 'KeyW' || e.code === 'ArrowUp') {
      const onLadder = this.isOverLadder();
      if (!onLadder) this.jumpQueued = true;
    }
    if (e.code === 'KeyJ' || e.code === 'KeyZ' || e.code === 'KeyF') this.tryAttack();
    if (e.code === 'KeyK' || e.code === 'KeyC') this.tryParry();
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyL' || e.code === 'KeyX') {
      this.tryDash();
    }
    if (e.code === 'KeyE') this.tryInteract();
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
    if (e.code === 'Space' && this.pvy < -180) {
      this.pvy *= 0.52;
    }
  };

  private isOverLadder(): boolean {
    const cx = this.px + this.pw / 2;
    const by = this.py + this.ph;
    return this.stage.ladders.some(
      (lad) => Math.abs(cx - (lad.x + 14)) < 24 && by >= lad.y - 6 && this.py <= lad.y + lad.h
    );
  }

  private loop = (ts: number): void => {
    const dt = clampDt((ts - this.lastTs) / 1000);
    this.lastTs = ts;
    this.update(dt);
    this.render();
    this.rafId = requestAnimationFrame(this.loop);
  };

  private spawnBloodBurst(x: number, y: number, count: number, dir: number, addPuddle = true): void {
    const colors = ['#7a0910', '#a8121a', '#c92028', '#52060b'];
    for (let i = 0; i < count; i++) {
      const spread = (Math.random() - 0.35) * 280;
      const vx = dir * (90 + Math.random() * 210) + spread * 0.45;
      const vy = -120 - Math.random() * 260;
      const life = 0.35 + Math.random() * 0.45;
      this.bloodDrops.push({
        x,
        y,
        vx,
        vy,
        size: 2.5 + Math.random() * 4.2,
        life,
        maxLife: life,
        color: colors[i % colors.length],
      });
    }
    if (addPuddle && this.bloodDecals.length < 64) {
      const groundY = this.stage.groundY;
      this.bloodDecals.push({
        x: x - 14 - Math.random() * 14,
        y: groundY - 1,
        w: 26 + Math.random() * 34,
        h: 4 + Math.random() * 4,
        alpha: 0.72 + Math.random() * 0.25,
      });
    }
  }

  private pollGamepad(): void {
    const gp = this.gamepadPoller.poll(this.settings.gamepadBindings);
    if (!gp.connected) {
      this.padMoveDir = 0;
      this.padUpHeld = false;
      this.padDownHeld = false;
      return;
    }
    const rawPads = typeof navigator !== 'undefined' && navigator.getGamepads ? navigator.getGamepads() : [];
    for (let i = 0; i < rawPads.length; i++) {
      const p = rawPads[i];
      if (p && p.connected) {
        this.inputDevice = classifyGamepadId(p.id || '');
        break;
      }
    }
    if (!this.controllerConnected) {
      this.controllerConnected = true;
      this.emitSnapshot();
    }
    this.padMoveDir = gp.moveDir;
    this.padUpHeld = gp.upHeld;
    this.padDownHeld = gp.downHeld;

    if (this.phase === 'opening_black') {
      if (gp.jumpPressed || gp.interactPressed || gp.pausePressed) this.openingTimer = 99;
      return;
    }
    if (this.phase === 'audiolog') {
      if (gp.interactPressed || gp.pausePressed) this.closeAudioLog();
      return;
    }
    if (this.phase === 'scene' || this.phase === 'ending_room') {
      if (gp.jumpPressed || gp.interactPressed) this.advanceScene();
      else if (gp.pausePressed && this.phase !== 'ending_room') this.skipScene();
      return;
    }
    if (this.phase === 'gameover') {
      if (gp.jumpPressed || gp.interactPressed) this.restartStage();
      return;
    }
    if (gp.pausePressed) {
      if (this.phase === 'playing') {
        this.phase = 'paused';
        this.emitSnapshot();
      } else if (this.phase === 'paused') {
        this.phase = 'playing';
        this.emitSnapshot();
      }
      return;
    }
    if (this.phase !== 'playing') return;
    if (gp.jumpPressed) this.jumpQueued = true;
    if (gp.attackPressed) this.tryAttack();
    if (gp.heavyPressed) this.tryParry();
    if (gp.dashPressed || gp.switchWeaponPressed) this.tryDash();
    if (gp.interactPressed) this.tryInteract();
  }

  private update(dt: number): void {
    const rawDt = dt;
    if (this.slowMoTimer > 0) {
      this.slowMoTimer = Math.max(0, this.slowMoTimer - rawDt);
      dt = rawDt * 0.45;
    }
    if (this.parryTimer > 0) this.parryTimer = Math.max(0, this.parryTimer - rawDt);
    if (this.parryCooldown > 0) this.parryCooldown = Math.max(0, this.parryCooldown - rawDt);
    if (this.counterReadyTimer > 0) this.counterReadyTimer = Math.max(0, this.counterReadyTimer - rawDt);
    if (this.parryRingTimer > 0) this.parryRingTimer = Math.max(0, this.parryRingTimer - rawDt);
    if (this.counterText) {
      this.counterText.life -= rawDt;
      this.counterText.y -= 28 * rawDt;
      if (this.counterText.life <= 0) this.counterText = null;
    }
    this.time += dt;
    this.pollGamepad();

    // Update crimson blood droplets even during hitstop for visceral punch
    for (let i = this.bloodDrops.length - 1; i >= 0; i--) {
      const d = this.bloodDrops[i];
      d.life -= dt;
      if (d.life <= 0) {
        this.bloodDrops.splice(i, 1);
        continue;
      }
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.vy += 880 * dt;
      if (d.y >= this.stage.groundY) {
        if (this.bloodDecals.length < 72 && Math.random() < 0.35) {
          this.bloodDecals.push({
            x: d.x - 4,
            y: this.stage.groundY - 1,
            w: 6 + Math.random() * 12,
            h: 3,
            alpha: 0.78,
          });
        }
        this.bloodDrops.splice(i, 1);
      }
    }

    if (this.hitstopTimer > 0) {
      this.hitstopTimer = Math.max(0, this.hitstopTimer - dt);
      if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      return;
    }

    if (this.glitchIntensity > 0) this.glitchIntensity = Math.max(0, this.glitchIntensity - dt * 1.4);
    if (this.damageVignette > 0) this.damageVignette = Math.max(0, this.damageVignette - dt * 1.8);
    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) this.toastText = null;
    }
    if (this.psychCaptionTimer > 0) {
      this.psychCaptionTimer -= dt;
      if (this.psychCaptionTimer <= 0) this.psychCaption = null;
    }
    if (this.bannerTimer > 0) this.bannerTimer = Math.max(0, this.bannerTimer - dt);
    if (this.puzzleHintTimer > 0) {
      this.puzzleHintTimer -= dt;
      if (this.puzzleHintTimer <= 0) this.puzzleHint = null;
    }
    if (this.flashQuoteTimer > 0) {
      this.flashQuoteTimer -= dt;
      if (this.flashQuoteTimer <= 0) this.flashQuote = null;
    }

    // Update rain particles
    for (const r of this.rainDrops) {
      r.y += r.speed * dt;
      r.x -= r.speed * 0.22 * dt;
      if (r.y > VIRTUAL_H + 30) {
        r.y = -20;
        r.x = Math.random() * (VIRTUAL_W + 220);
      }
    }

    // Opening black hospital beep sequence
    if (this.phase === 'opening_black') {
      this.openingTimer += dt;
      if (this.openingTimer >= 0.8 && this.openingBeepCount === 0) {
        this.openingBeepCount = 1;
        this.audio.playMedicalBeep();
      } else if (this.openingTimer >= 2.2 && this.openingBeepCount === 1) {
        this.openingBeepCount = 2;
        this.audio.playMedicalBeep();
      } else if (this.openingTimer >= 4.4) {
        this.phase = 'playing';
        this.audio.setTheme(this.stage.musicTheme);
        this.psychCaptionTimer = 3.2;
        this.bannerTimer = 3.8;
        this.emitSnapshot();
      }
      this.hudTimer += dt;
      if (this.hudTimer >= 0.12) {
        this.hudTimer = 0;
        this.emitSnapshot();
      }
      return;
    }

    // Ending fade to black & ambiguous breathing
    if (this.phase === 'ending_black') {
      this.endingTimer += dt;
      if (this.endingTimer >= 4.2 && this.endingStep === 0) {
        this.endingStep = 1;
        this.emitSnapshot();
      } else if (this.endingTimer >= 8.4) {
        this.phase = 'ending_title';
        this.save.completed = true;
        saveNfSave(this.save);
        this.emitSnapshot();
      }
      return;
    }
    if (this.phase === 'ending_title') {
      this.endingBreathTimer += dt;
      if (this.endingBreathTimer >= 3.6) {
        this.endingBreathTimer = 0;
        this.audio.playBreathing();
      }
      return;
    }

    // Typewriter advance for active scenes
    if ((this.phase === 'scene' || this.phase === 'ending_room') && this.activeScene) {
      const sc = this.activeScene;
      const line = sc.lines[sc.lineIndex];
      const full = sc.selectedReply
        ? (this.settings.language === 'ar' ? sc.selectedReply.ar : sc.selectedReply.en)
        : (this.settings.language === 'ar' ? line.ar : line.en);
      if (!sc.complete) {
        const speed = this.settings.dialogueSpeed === 'fast' ? 68 : this.settings.dialogueSpeed === 'slow' ? 24 : 42;
        const prevChars = Math.floor(sc.charIndex);
        sc.charIndex += speed * dt;
        const nextChars = Math.floor(sc.charIndex);
        if (nextChars > prevChars && nextChars % 3 === 0) {
          this.audio.playDialogueBlip(sc.selectedReply?.speaker ?? line.speaker);
        }
        if (sc.charIndex >= full.length) {
          sc.charIndex = full.length;
          sc.complete = true;
        }
      }
      if (this.lockInputTimer > 0) this.lockInputTimer -= dt;
      this.hudTimer += dt;
      if (this.hudTimer >= 0.05) {
        this.hudTimer = 0;
        this.emitSnapshot();
      }
      return;
    }

    if (this.phase !== 'playing') return;

    // Elevator transition countdown
    if (this.elevatorTimer > 0) {
      this.elevatorTimer -= dt;
      if (this.elevatorTimer <= 0 && this.stage.nextStageId) {
        this.elevatorMsg = null;
        this.loadStage(this.stage.nextStageId, false);
      }
      return;
    }

    // Trigger opening scene once player steps close in Stage 1
    if (
      this.stage.openingSceneId &&
      !this.save.seenScenes.includes(this.stage.openingSceneId) &&
      this.px >= 460
    ) {
      this.startScene(this.stage.openingSceneId);
      return;
    }

    // Player movement with psychological profile modulation
    const psych = PSYCH_PROFILES[this.stage.psychStage];
    const waterSlow = this.stage.waterLevelY && this.py + this.ph > this.stage.waterLevelY ? 0.78 : 1.0;
    const speed = PLAYER_PHYSICS.moveSpeed * psych.speedMult * waterSlow;

    const moveLeft = this.keys.has('KeyA') || this.keys.has('ArrowLeft') || this.virtualLeft || this.padMoveDir === -1;
    const moveRight = this.keys.has('KeyD') || this.keys.has('ArrowRight') || this.virtualRight || this.padMoveDir === 1;
    const moveUp = this.keys.has('KeyW') || this.keys.has('ArrowUp') || this.padUpHeld;
    const moveDown = this.keys.has('KeyS') || this.keys.has('ArrowDown') || this.padDownHeld;

    if (this.invulnTimer > 0) this.invulnTimer -= dt;
    if (this.dashCooldown > 0) this.dashCooldown -= dt;
    if (this.lockInputTimer > 0) this.lockInputTimer -= dt;

    if (this.dashTimer > 0) {
      this.dashTimer -= dt;
    } else if (this.lockInputTimer <= 0) {
      const dir = (moveRight ? 1 : 0) - (moveLeft ? 1 : 0);
      if (dir !== 0) {
        this.pvx = dir * speed;
        this.facing = dir as 1 | -1;
        if (this.onGround) {
          this.stepTimer += dt;
          if (this.stepTimer >= 0.32) {
            this.stepTimer = 0;
            this.audio.playFootstep(false);
          }
        }
      } else {
        this.pvx *= Math.pow(0.001, dt);
        if (Math.abs(this.pvx) < 4) this.pvx = 0;
      }
    } else {
      this.pvx = 0;
    }

    // Conveyor belt push
    if (this.onGround) {
      for (const p of this.stage.platforms) {
        if (p.conveyorVx && this.py + this.ph >= p.y - 3 && this.py + this.ph <= p.y + 8) {
          if (this.px + this.pw > p.x && this.px < p.x + p.w) {
            this.px += p.conveyorVx * dt;
          }
        }
      }
    }

    // Ladder climbing
    if (this.isOverLadder() && (moveUp || moveDown)) {
      this.climbing = true;
      this.pvy = (moveDown ? 1 : -1) * 165;
    } else if (this.climbing && !this.isOverLadder()) {
      this.climbing = false;
    } else if (this.climbing) {
      this.pvy = 0;
    }

    // Jumping
    if (this.jumpQueued) {
      this.jumpQueued = false;
      if (this.onGround || this.jumpsUsed < 2) {
        this.climbing = false;
        this.pvy = this.onGround ? PLAYER_PHYSICS.jumpVelocity : PLAYER_PHYSICS.doubleJumpVelocity;
        this.audio.playJump(!this.onGround);
        this.jumpsUsed = this.onGround ? 1 : 2;
        this.onGround = false;
      }
    }

    // Gravity (buoyant in flooded city water)
    if (!this.climbing && this.dashTimer <= 0) {
      const gravMult = this.stage.waterLevelY && this.py + this.ph > this.stage.waterLevelY ? 0.56 : 1.0;
      this.pvy = Math.min(PLAYER_PHYSICS.maxFallSpeed, this.pvy + PLAYER_PHYSICS.gravity * gravMult * dt);
    }

    // Axis collision resolution
    const body = {
      x: this.px,
      y: this.py,
      w: this.pw,
      h: this.ph,
      vx: this.pvx,
      vy: this.pvy,
      onGround: this.onGround,
      onWall: this.onWall,
    };
    resolveAxisCollisions(body, dt, this.getSolids(), this.stage.width, moveDown && this.onGround);
    this.px = body.x;
    this.py = body.y;
    this.pvx = body.vx;
    this.pvy = body.vy;
    this.onGround = body.onGround;
    this.onWall = body.onWall;
    if (this.onGround) this.jumpsUsed = 0;

    // Pit recovery
    if (this.py > this.stage.height + 80) {
      this.damagePlayer(20);
      this.px = this.stage.spawnX;
      this.py = this.stage.spawnY;
      this.pvx = 0;
      this.pvy = 0;
    }

    // Lock player inside active boss arena
    if (this.boss && this.boss.active && !this.boss.dead) {
      if (this.px < this.boss.def.arenaMinX) this.px = this.boss.def.arenaMinX;
      if (this.px + this.pw > this.boss.def.arenaMaxX) this.px = this.boss.def.arenaMaxX - this.pw;
    }

    // Record delayed mirror trail
    this.mirrorTrail.push({ x: this.px, y: this.py, facing: this.facing });
    if (this.mirrorTrail.length > 28) this.mirrorTrail.shift();

    // Background figures vanish when Kareem looks right at them
    for (const bf of this.stage.bgFigures) {
      if (!bf.vanishOnLook || this.vanishedFigures.has(bf.id)) continue;
      const dist = bf.x - this.px;
      if (Math.abs(dist) < 420 && Math.sign(dist) === this.facing) {
        this.vanishedFigures.add(bf.id);
      }
    }

    // Player attack hitbox
    if (this.attackTimer > 0) {
      this.attackTimer -= dt;
      const hitRect = {
        x: this.facing === 1 ? this.px + this.pw - 4 : this.px - 56,
        y: this.py - 8,
        w: 60,
        h: this.ph + 14,
      };
      const isCounter = this.counterReadyTimer > 0;
      const dmgMult = isCounter ? 2.2 : 1;
      for (const e of this.enemies) {
        if (e.dead || this.attackHitSet.has(e.id)) continue;
        if (rectsOverlap(hitRect, e)) {
          this.attackHitSet.add(e.id);
          e.hp -= Math.round(28 * dmgMult);
          e.hitFlash = 0.18;
          e.x += this.facing * (isCounter ? 26 : 12);
          if (isCounter) {
            this.counterReadyTimer = 0;
            this.counterText = {
              text: this.settings.language === 'ar' ? 'ضربة مرتدة!' : 'COUNTER!',
              x: e.x + e.w / 2,
              y: e.y - 12,
              life: 0.72,
              color: '#f5d47a',
            };
          }
          this.hitstopTimer = e.hp <= 0 ? 0.085 : isCounter ? 0.075 : 0.05;
          this.spawnBloodBurst(e.x + e.w / 2, e.y + e.h * 0.42, e.hp <= 0 ? 30 : isCounter ? 22 : 14, this.facing, true);
          this.audio.playHit(e.hp <= 0 || isCounter, isCounter ? 'bell_hammer' : 'ashen_blade');
          this.addShake(e.hp <= 0 || isCounter ? 0.24 : 0.12, e.hp <= 0 || isCounter ? 10 : 6);
          if (e.hp <= 0) {
            e.dead = true;
            this.glitchIntensity = Math.max(this.glitchIntensity, 0.22);
          }
        }
      }
      if (this.boss && this.boss.active && !this.boss.dead && !this.attackHitSet.has(this.boss.def.id)) {
        if (rectsOverlap(hitRect, this.boss)) {
          this.attackHitSet.add(this.boss.def.id);
          this.boss.hp -= Math.round(24 * dmgMult);
          this.boss.hitFlash = 0.16;
          if (isCounter) {
            this.counterReadyTimer = 0;
            this.counterText = {
              text: this.settings.language === 'ar' ? 'ضربة مرتدة!' : 'COUNTER!',
              x: this.boss.x + this.boss.w / 2,
              y: this.boss.y - 16,
              life: 0.75,
              color: '#f5d47a',
            };
          }
          this.hitstopTimer = isCounter ? 0.08 : 0.055;
          this.spawnBloodBurst(this.boss.x + this.boss.w / 2, this.boss.y + this.boss.h * 0.4, isCounter ? 24 : 16, this.facing, true);
          this.audio.playHit(isCounter, isCounter ? 'bell_hammer' : 'ashen_blade');
          this.addShake(isCounter ? 0.24 : 0.16, isCounter ? 10 : 7);
          if (this.boss.hp <= 0) this.onBossDefeated();
        }
      }
    }

    // Update harsh hazards
    for (const h of this.stage.hazards) {
      const period = h.period ?? 2.6;
      const phase = ((this.time / period) + (h.phase ?? 0)) % 1;
      const active = h.kind === 'steam' ? phase < 0.4 : true;
      if (active && rectsOverlap({ x: this.px, y: this.py, w: this.pw, h: this.ph }, h)) {
        this.damagePlayer(Math.max(18, Math.round(h.damage * 1.35)));
      }
    }

    // Update enemies
    this.updateEnemies(dt);

    // Update boss
    this.updateBoss(dt);

    // Update projectiles
    this.updateProjectiles(dt);

    // Smooth camera with subtle psychological zoom bias
    const targetCamX = Math.max(
      0,
      Math.min(this.stage.width - VIRTUAL_W, this.px - VIRTUAL_W * 0.42 + this.facing * 55)
    );
    this.camX += (targetCamX - this.camX) * Math.min(1, dt * 6);
    const targetZoom = this.boss?.active ? 0.96 : psych.zoomBias;
    this.camZoom += (targetZoom - this.camZoom) * Math.min(1, dt * 2.2);

    // Periodic HUD snapshot
    this.hudTimer += dt;
    if (this.hudTimer >= 0.08) {
      this.hudTimer = 0;
      this.emitSnapshot();
    }
  }

  private updateEnemies(dt: number): void {
    const pRect = { x: this.px, y: this.py, w: this.pw, h: this.ph };
    for (const e of this.enemies) {
      if (e.dead) continue;
      if (e.hitFlash > 0) e.hitFlash -= dt;
      if (e.attackTimer > 0) e.attackTimer -= dt;

      const dx = this.px - e.x;
      const dist = Math.abs(dx);
      const dir = (Math.sign(dx) || 1) as 1 | -1;

      if (e.lungeTimer > 0) {
        e.lungeTimer -= dt;
        const lungeSpd = e.kind === 'classmate' ? 380 : e.kind === 'prisoner' || e.kind === 'furnace' ? 230 : 300;
        e.x += e.facing * lungeSpd * dt;
      } else if (e.windupTimer > 0) {
        e.windupTimer -= dt;
        if (e.windupTimer <= 0) {
          e.lungeTimer = 0.24;
          e.attackTimer = e.kind === 'classmate' ? 1.45 : 1.95;
          this.audio.playSwing(true, 'ashen_blade');
        }
      } else if (e.kind === 'hollow_patient') {
        // Hollow Butcher stalks aggressively and lunges when close
        const playerLookingAt = Math.sign(e.x - this.px) === this.facing && dist < 520;
        e.frozen = playerLookingAt && dist > 165;
        if (!e.frozen && dist < 490) {
          e.facing = dir;
          if (dist < 145 && e.attackTimer <= 0) {
            e.windupTimer = 0.34;
          } else {
            e.x += dir * 132 * dt;
          }
        }
      } else if (e.kind === 'left_behind') {
        // Pale Shrieker weaves, phases slightly, then shrieks & rakes
        e.vanishAlpha = dist < 95 ? Math.max(0.32, e.vanishAlpha - dt * 1.8) : Math.min(1, e.vanishAlpha + dt * 1.8);
        if (dist < 320) {
          e.facing = dir;
          if (dist < 130 && e.attackTimer <= 0) {
            e.windupTimer = 0.32;
          } else {
            e.x += dir * 102 * dt;
          }
        } else {
          e.x += e.facing * 68 * dt;
          if (e.x < e.patrolMinX) e.facing = 1;
          if (e.x > e.patrolMaxX) e.facing = -1;
        }
      } else {
        // Iron Executioner / Blood Hound brutal patrol & lunge chase
        const chaseSpeed = e.kind === 'classmate' ? 168 : e.kind === 'prisoner' || e.kind === 'furnace' ? 98 : 112;
        if (dist < 340) {
          e.facing = dir;
          if (dist < (e.kind === 'classmate' ? 170 : 128) && e.attackTimer <= 0) {
            e.windupTimer = e.kind === 'prisoner' || e.kind === 'furnace' ? 0.48 : 0.3;
          } else {
            e.x += dir * chaseSpeed * dt;
          }
        } else {
          e.x += e.facing * 66 * dt;
          if (e.x < e.patrolMinX) e.facing = 1;
          if (e.x > e.patrolMaxX) e.facing = -1;
        }
      }

      if (e.vanishAlpha > 0.4 && rectsOverlap(pRect, e)) {
        const dmg = e.lungeTimer > 0 ? 24 : e.kind === 'prisoner' || e.kind === 'furnace' ? 22 : 17;
        this.damagePlayer(dmg);
      }
    }
  }

  private updateBoss(dt: number): void {
    const b = this.boss;
    if (!b || b.dead) return;
    if (b.hitFlash > 0) b.hitFlash -= dt;

    if (!b.active) {
      if (this.px >= b.def.triggerX) {
        b.active = true;
        this.bossGateLocked = true;
        this.audio.playBossRoar();
        this.addShake(0.35, 8);
        if (b.def.preSceneId && !this.save.seenScenes.includes(b.def.preSceneId)) {
          this.startScene(b.def.preSceneId);
        } else {
          this.audio.setTheme(b.def.id === 'the_final_judge' ? 'nf_boss_judge' : 'nf_boss_keeper');
        }
        this.emitSnapshot();
      }
      return;
    }

    const hpFrac = b.hp / b.def.maxHp;
    if (b.def.phases >= 3) {
      b.phase = hpFrac < 0.34 ? 3 : hpFrac < 0.68 ? 2 : 1;
    } else if (b.def.phases === 2) {
      b.phase = hpFrac < 0.5 ? 2 : 1;
    }

    // Final Judge Phase 3 pauses momentarily to flash memories of Kareem's life!
    if (b.def.id === 'the_final_judge' && b.phase === 3) {
      b.flashQuoteTimer -= dt;
      if (b.flashQuoteTimer <= 0) {
        b.flashQuoteTimer = 4.6;
        const pool = this.settings.language === 'ar' ? JUDGE_FLASH_QUOTES_AR : JUDGE_FLASH_QUOTES_EN;
        this.flashQuote = pool[Math.floor(Math.random() * pool.length)];
        this.flashQuoteTimer = 2.2;
        this.glitchIntensity = 0.35;
      }
    }

    const dx = this.px - b.x;
    b.facing = (dx >= 0 ? 1 : -1) as 1 | -1;

    b.attackTimer -= dt;
    if (b.attackTimer <= 0) {
      b.isAttacking = true;
      b.attackTimer = b.phase === 2 ? 1.55 : b.phase === 3 ? 2.1 : 1.9;
      // Fire ash/chain/ember memory shard volley
      const count = b.phase >= 2 ? 3 : 1;
      for (let i = 0; i < count; i++) {
        const speed = 260 + b.phase * 45 + i * 35;
        this.projectiles.push({
          x: b.x + b.w / 2,
          y: b.y + b.h * 0.45 + (i - 1) * 20,
          vx: b.facing * speed,
          vy: b.phase === 3 ? (Math.random() - 0.5) * 40 : 0,
          r: 8,
          fromPlayer: false,
          life: 3.0,
          color: b.def.id === 'the_final_judge' ? '#d46a6a' : b.def.id === 'the_consequence' ? '#d88248' : '#b4c0cc',
        });
      }
      this.audio.playProjectile(false);
    } else if (b.attackTimer > 0.6) {
      b.isAttacking = false;
      const moveSpd = b.def.id === 'the_keeper' ? 58 : b.def.id === 'the_final_judge' ? 66 : 74;
      b.x += b.facing * moveSpd * (b.phase === 2 ? 1.25 : 1) * dt;
      b.x = Math.max(b.def.arenaMinX + 12, Math.min(b.def.arenaMaxX - b.w - 12, b.x));
    }

    if (rectsOverlap({ x: this.px, y: this.py, w: this.pw, h: this.ph }, b)) {
      this.damagePlayer(16);
    }
  }

  private onBossDefeated(): void {
    const b = this.boss;
    if (!b) return;
    b.dead = true;
    b.active = false;
    this.bossGateLocked = false;
    this.addShake(0.45, 11);
    this.audio.playBossRoar();
    this.glitchIntensity = 0.5;

    if (this.stage.isFinalStage) {
      // Transition cleanly into the empty-room closing confession!
      this.audio.setTheme('nf_ending');
      this.startScene('nf_ending_confession');
      return;
    }

    if (b.def.postSceneId) {
      this.pendingPostSceneId = b.def.postSceneId;
      this.startScene(this.pendingPostSceneId);
    } else {
      this.audio.setTheme(this.stage.musicTheme);
      this.showToast(this.settings.language === 'ar' ? 'انفتح الطريق.' : 'The way opened.');
    }
    this.emitSnapshot();
  }

  private updateProjectiles(dt: number): void {
    const pRect = { x: this.px, y: this.py, w: this.pw, h: this.ph };
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;
      pr.life -= dt;
      if (pr.life <= 0) {
        this.projectiles.splice(i, 1);
        continue;
      }
      if (!pr.fromPlayer) {
        if (rectsOverlap(pRect, { x: pr.x - pr.r, y: pr.y - pr.r, w: pr.r * 2, h: pr.r * 2 })) {
          this.damagePlayer(14);
          this.projectiles.splice(i, 1);
        }
      }
    }
  }

  private damagePlayer(amount: number): void {
    if (this.phase !== 'playing') return;
    if (this.parryTimer > 0) {
      this.parryTimer = 0;
      this.triggerCounterSuccess('parry');
      return;
    }
    if (this.dashTimer > 0 && this.counterReadyTimer <= 0) {
      this.triggerCounterSuccess('dodge');
      return;
    }
    if (this.invulnTimer > 0) return;
    this.hp = Math.max(0, this.hp - amount);
    this.invulnTimer = 0.72;
    this.hitstopTimer = 0.05;
    this.damageVignette = 0.95;
    this.spawnBloodBurst(this.px + this.pw / 2, this.py + this.ph * 0.45, 22, -this.facing, true);
    this.addShake(0.32, 10);
    this.audio.playPlayerHurt();
    this.glitchIntensity = 0.42;
    if (this.hp <= 0) {
      this.phase = 'gameover';
      this.audio.setTheme('silence');
    }
    this.emitSnapshot();
  }

  // ==========================================================================
  // 2.5D PARALLAX RENDERING
  // ==========================================================================
  private render(): void {
    const ctx = this.ctx;
    const cw = this.canvas.width;
    const ch = this.canvas.height;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#050507';
    ctx.fillRect(0, 0, cw, ch);

    if (this.phase === 'opening_black' || this.phase === 'ending_black' || this.phase === 'ending_title') {
      ctx.restore();
      return;
    }

    const scale = Math.min(cw / VIRTUAL_W, ch / VIRTUAL_H);
    const ox = (cw - VIRTUAL_W * scale) / 2;
    const oy = (ch - VIRTUAL_H * scale) / 2;
    ctx.translate(ox, oy);
    ctx.scale(scale, scale);

    // Subtle narrative zoom + screen shake
    const shakeX = this.shakeTimer > 0 ? (Math.random() - 0.5) * this.shakeAmp * 2 : 0;
    const shakeY = this.shakeTimer > 0 ? (Math.random() - 0.5) * this.shakeAmp * 2 : 0;
    ctx.save();
    ctx.translate(VIRTUAL_W / 2 + shakeX, VIRTUAL_H / 2 + shakeY);
    ctx.scale(this.camZoom, this.camZoom);
    ctx.translate(-VIRTUAL_W / 2, -VIRTUAL_H / 2);

    this.drawBackdrop(ctx);

    ctx.save();
    ctx.translate(-this.camX, 0);

    this.drawWorldArchitecture(ctx);
    this.drawBackgroundFigures(ctx);
    this.drawDelayedMirror(ctx);
    this.drawInteractables(ctx);
    this.drawAudioLogs(ctx);
    this.drawPlatforms(ctx);
    this.drawBloodDecals(ctx);
    this.drawLadders(ctx);
    this.drawHazards(ctx);
    this.drawEnemies(ctx);
    this.drawBoss(ctx);
    this.drawPlayer(ctx);
    this.drawBloodDrops(ctx);
    this.drawProjectiles(ctx);

    // Flooded station water surface
    if (this.stage.waterLevelY) {
      ctx.fillStyle = 'rgba(26, 62, 92, 0.42)';
      ctx.fillRect(0, this.stage.waterLevelY, this.stage.width, this.stage.height - this.stage.waterLevelY);
      ctx.strokeStyle = 'rgba(130, 190, 230, 0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, this.stage.waterLevelY);
      ctx.lineTo(this.stage.width, this.stage.waterLevelY);
      ctx.stroke();
    }

    ctx.restore();

    // Weather particles (rain / red rain / embers)
    this.drawWeather(ctx);

    // Psychological tint wash & vignette
    const psych = PSYCH_PROFILES[this.stage.psychStage];
    ctx.fillStyle = psych.tintRgba;
    ctx.fillRect(0, 0, VIRTUAL_W, VIRTUAL_H);

    const vg = ctx.createRadialGradient(
      VIRTUAL_W / 2,
      VIRTUAL_H * 0.48,
      VIRTUAL_W * 0.24,
      VIRTUAL_W / 2,
      VIRTUAL_H * 0.5,
      VIRTUAL_W * 0.68
    );
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, `rgba(4,4,6,${psych.vignette})`);
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, VIRTUAL_W, VIRTUAL_H);

    // Visceral crimson hit & low-HP heartbeat vignette
    const lowHpPulse = this.hp < 40 ? (0.28 + Math.sin(this.time * 6.5) * 0.14) * (1 - this.hp / 45) : 0;
    const redAmt = Math.min(0.85, Math.max(this.damageVignette * 0.62, lowHpPulse));
    if (redAmt > 0.02) {
      const rg = ctx.createRadialGradient(
        VIRTUAL_W / 2,
        VIRTUAL_H * 0.5,
        VIRTUAL_W * 0.18,
        VIRTUAL_W / 2,
        VIRTUAL_H * 0.5,
        VIRTUAL_W * 0.72
      );
      rg.addColorStop(0, 'rgba(130,8,14,0)');
      rg.addColorStop(1, `rgba(145,10,18,${redAmt})`);
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, VIRTUAL_W, VIRTUAL_H);
    }

    // Rare dramatic glitch horizontal slices (never constant spam!)
    if (this.glitchIntensity > 0.05) {
      for (let i = 0; i < 6; i++) {
        const y = Math.random() * VIRTUAL_H;
        const h = 4 + Math.random() * 14;
        ctx.fillStyle = i % 2 === 0 ? `rgba(165, 42, 46, ${this.glitchIntensity * 0.28})` : `rgba(220, 220, 220, ${this.glitchIntensity * 0.14})`;
        ctx.fillRect(0, y, VIRTUAL_W, h);
      }
    }

    ctx.restore();
    ctx.restore();
  }

  private drawBackdrop(ctx: CanvasRenderingContext2D): void {
    const p = this.stage.palette;
    const grad = ctx.createLinearGradient(0, 0, 0, VIRTUAL_H);
    grad.addColorStop(0, p.skyTop);
    grad.addColorStop(1, p.skyBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIRTUAL_W, VIRTUAL_H);

    // High-craft generated backdrops with subtle parallax
    if (this.stage.backdropVariant === 'hospital' && this.sprites.nfBgHospital) {
      ctx.save();
      ctx.globalAlpha = 0.62;
      const offset = -(this.camX * 0.16) % VIRTUAL_W;
      ctx.drawImage(this.sprites.nfBgHospital, offset, 0, VIRTUAL_W, VIRTUAL_H);
      ctx.drawImage(this.sprites.nfBgHospital, offset + VIRTUAL_W, 0, VIRTUAL_W, VIRTUAL_H);
      ctx.restore();
      return;
    }

    if (this.stage.backdropVariant === 'cathedral' && this.sprites.nfBgCathedral) {
      ctx.save();
      ctx.globalAlpha = 0.85;
      const offset = -(this.camX * 0.14) % VIRTUAL_W;
      ctx.drawImage(this.sprites.nfBgCathedral, offset, 0, VIRTUAL_W, VIRTUAL_H);
      ctx.drawImage(this.sprites.nfBgCathedral, offset + VIRTUAL_W, 0, VIRTUAL_W, VIRTUAL_H);
      ctx.restore();
      return;
    }

    // Distinct architectural procedural 2.5D parallax silhouettes for Stages 2–7
    const par = -(this.camX * 0.2);
    ctx.save();
    if (this.stage.backdropVariant === 'neighborhood') {
      for (let i = 0; i < 14; i++) {
        const bx = ((i * 220 + par) % (VIRTUAL_W + 320)) - 120;
        const bh = 210 + (i % 3) * 75;
        ctx.fillStyle = i % 2 === 0 ? '#0f131b' : '#141923';
        ctx.fillRect(bx, this.stage.groundY - bh, 175, bh);
        // Dark windows (rare faint warm glow)
        for (let r = 0; r < 3; r++) {
          ctx.fillStyle = (i + r) % 7 === 0 ? 'rgba(180,150,105,0.22)' : '#090b10';
          ctx.fillRect(bx + 26, this.stage.groundY - bh + 34 + r * 54, 34, 34);
          ctx.fillRect(bx + 108, this.stage.groundY - bh + 34 + r * 54, 34, 34);
        }
      }
    } else if (this.stage.backdropVariant === 'prison') {
      for (let i = 0; i < 12; i++) {
        const bx = ((i * 190 + par) % (VIRTUAL_W + 280)) - 80;
        ctx.fillStyle = '#181313';
        ctx.fillRect(bx, 0, 26, this.stage.groundY);
        ctx.strokeStyle = 'rgba(120,62,54,0.25)';
        ctx.lineWidth = 3;
        ctx.strokeRect(bx + 42, 120, 110, 220);
      }
    } else if (this.stage.backdropVariant === 'factory') {
      // Massive slow interlocking gears
      ctx.strokeStyle = 'rgba(92,58,44,0.42)';
      ctx.lineWidth = 14;
      for (let i = 0; i < 4; i++) {
        const gx = ((i * 390 + par * 0.8) % (VIRTUAL_W + 300));
        const gy = 260 + (i % 2) * 90;
        ctx.save();
        ctx.translate(gx, gy);
        ctx.rotate(this.time * (i % 2 === 0 ? 0.25 : -0.22));
        ctx.beginPath();
        ctx.arc(0, 0, 96, 0, Math.PI * 2);
        ctx.stroke();
        for (let k = 0; k < 8; k++) {
          ctx.rotate(Math.PI / 4);
          ctx.fillStyle = 'rgba(92,58,44,0.42)';
          ctx.fillRect(-10, -112, 20, 24);
        }
        ctx.restore();
      }
    } else if (this.stage.backdropVariant === 'school') {
      for (let i = 0; i < 8; i++) {
        const wx = ((i * 220 + par) % (VIRTUAL_W + 220)) - 40;
        ctx.fillStyle = 'rgba(225,218,185,0.08)';
        ctx.fillRect(wx, 110, 90, 210);
        ctx.fillStyle = '#26231c';
        ctx.fillRect(wx + 42, 110, 6, 210);
        ctx.fillRect(wx, 210, 90, 6);
      }
    } else if (this.stage.backdropVariant === 'drowned') {
      for (let i = 0; i < 12; i++) {
        const bx = ((i * 180 + par) % (VIRTUAL_W + 240)) - 60;
        ctx.save();
        ctx.translate(bx, this.stage.groundY);
        ctx.rotate(i % 2 === 0 ? 0.06 : -0.05);
        ctx.fillStyle = '#0c1622';
        ctx.fillRect(0, -320, 120, 320);
        ctx.restore();
      }
    } else if (this.stage.backdropVariant === 'forest') {
      for (let i = 0; i < 16; i++) {
        const tx = ((i * 120 + par) % (VIRTUAL_W + 200)) - 60;
        ctx.fillStyle = i % 2 === 0 ? '#0b0a0e' : '#121017';
        ctx.fillRect(tx, 0, 28 + (i % 3) * 14, this.stage.groundY);
      }
    }
    ctx.restore();
  }

  private drawWorldArchitecture(ctx: CanvasRenderingContext2D): void {
    // Volumetric light shafts for 2.5D depth
    const light = this.stage.palette.light;
    ctx.fillStyle = light;
    for (let x = 260; x < this.stage.width; x += 680) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 120, 0);
      ctx.lineTo(x + 260, this.stage.groundY);
      ctx.lineTo(x + 60, this.stage.groundY);
      ctx.closePath();
      ctx.fill();
    }
  }

  private drawDelayedMirror(ctx: CanvasRenderingContext2D): void {
    if (this.stage.id !== 'nf_awakening') return;
    const mirror = this.stage.interactables.find((it) => it.kind === 'mirror');
    if (!mirror || this.mirrorTrail.length < 18) return;
    const echo = this.mirrorTrail[0];
    ctx.save();
    // Base pedestal shadow on floor
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(mirror.x + mirror.w / 2, mirror.y + mirror.h + 2, mirror.w * 0.72, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    // Glass interior clip
    ctx.beginPath();
    ctx.rect(mirror.x + 5, mirror.y + 5, mirror.w - 10, mirror.h - 10);
    ctx.clip();
    const glassGrad = ctx.createLinearGradient(mirror.x, mirror.y, mirror.x + mirror.w, mirror.y + mirror.h);
    glassGrad.addColorStop(0, 'rgba(110, 142, 168, 0.34)');
    glassGrad.addColorStop(0.5, 'rgba(28, 38, 48, 0.62)');
    glassGrad.addColorStop(1, 'rgba(65, 86, 108, 0.32)');
    ctx.fillStyle = glassGrad;
    ctx.fillRect(mirror.x, mirror.y, mirror.w, mirror.h);
    // Delayed ghostly silhouette inside the mirror glass
    const heroFrame = this.sprites.hero[0];
    if (heroFrame) {
      ctx.globalAlpha = 0.62;
      ctx.drawImage(
        heroFrame.canvas,
        mirror.x + 6 + (echo.facing === 1 ? 2 : -2),
        mirror.y + 24,
        36,
        60
      );
      ctx.globalAlpha = 1;
    }
    // Diagonal mirror sheen streaks & hairline crack
    ctx.fillStyle = 'rgba(220, 235, 250, 0.14)';
    ctx.beginPath();
    ctx.moveTo(mirror.x + 2, mirror.y + 18);
    ctx.lineTo(mirror.x + 18, mirror.y + 2);
    ctx.lineTo(mirror.x + 30, mirror.y + 2);
    ctx.lineTo(mirror.x + 2, mirror.y + 34);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(215, 228, 240, 0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(mirror.x + mirror.w - 8, mirror.y + 12);
    ctx.lineTo(mirror.x + mirror.w - 22, mirror.y + 30);
    ctx.lineTo(mirror.x + mirror.w - 14, mirror.y + 42);
    ctx.stroke();
    ctx.restore();
  }

  private drawBackgroundFigures(ctx: CanvasRenderingContext2D): void {
    for (const bf of this.stage.bgFigures) {
      if (this.vanishedFigures.has(bf.id)) continue;
      ctx.save();
      ctx.globalAlpha = bf.vanishOnLook ? 0.36 : 0.72;
      this.drawCharacterSprite(ctx, bf.character, bf.x, bf.y, -1, 'idle');
      ctx.restore();
    }
  }

  private drawCharacterSprite(
    ctx: CanvasRenderingContext2D,
    charId: NfCharacterId,
    x: number,
    bottomY: number,
    facing: 1 | -1,
    pose: string
  ): void {
    let frame: ExtractedFrame | undefined;
    if (charId === 'mara') {
      if (pose === 'turn') frame = this.sprites.nfCharacters[3];
      else if (pose === 'talk') frame = this.sprites.nfCharacters[1];
      else if (pose === 'cold') frame = this.sprites.nfCastAnim[0];
      else if (pose === 'tired') frame = this.sprites.nfCastAnim[1];
      else frame = this.sprites.nfCharacters[0];
    } else if (charId === 'witness') {
      frame = pose === 'lean' ? this.sprites.nfCharacters[5] : this.sprites.nfCharacters[4];
    } else if (charId === 'child') {
      frame = pose === 'point'
        ? this.sprites.nfCastAnim[2]
        : pose === 'reach'
        ? this.sprites.nfCharacters[7]
        : this.sprites.nfCharacters[6];
    } else if (charId === 'mother_echo') {
      frame = pose === 'reach'
        ? this.sprites.nfCastAnim[5]
        : pose === 'bow'
        ? this.sprites.nfCastAnim[6]
        : pose === 'glitch'
        ? this.sprites.nfCastAnim[7]
        : this.sprites.nfCastAnim[4];
    }

    const bob = Math.sin(this.time * 2.1 + x * 0.01) * 1.5;
    // Soft grounded contact shadow so characters never float
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.beginPath();
    ctx.ellipse(x, bottomY + 1, charId === 'child' ? 16 : 22, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    if (frame && frame.w > 4) {
      const targetH = charId === 'child' ? 66 : charId === 'witness' ? 98 : 88;
      const targetW = (frame.w / frame.h) * targetH;
      ctx.save();
      ctx.translate(x, bottomY + bob);
      ctx.scale(facing, 1);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(frame.canvas, -targetW / 2, -targetH, targetW, targetH);
      ctx.restore();
    } else {
      ctx.fillStyle = charId === 'witness' ? '#24201c' : '#4a4e54';
      ctx.fillRect(x - 14, bottomY - 76, 28, 76);
    }
  }

  private drawPlatforms(ctx: CanvasRenderingContext2D): void {
    this.stage.platforms.forEach((p, idx) => {
      if (p.crumble && this.crumbledPlatforms.has(idx)) return;
      if (p.gateId && this.openGates.has(p.gateId)) return;
      if (p.bossGate && !this.bossGateLocked) return;

      let px = p.x;
      let py = p.y;
      if (p.moveAxis && p.moveRange && p.movePeriod) {
        const wave = Math.sin((this.time / p.movePeriod) * Math.PI * 2);
        if (p.moveAxis === 'y') py += wave * (p.moveRange * 0.5) - p.moveRange * 0.5;
        else px += wave * (p.moveRange * 0.5);
      }

      if (p.gateId || p.bossGate) {
        ctx.fillStyle = '#1b1d22';
        ctx.fillRect(px, py, p.w, p.h);
        ctx.strokeStyle = this.stage.palette.accent;
        ctx.lineWidth = 2;
        ctx.strokeRect(px + 1, py + 1, p.w - 2, p.h - 2);
        return;
      }

      ctx.fillStyle = p.kind === 'conveyor' ? '#2b2421' : this.stage.palette.groundFill;
      ctx.fillRect(px, py, p.w, p.h);

      // Architectural tile / masonry detailing on thick ground slabs & upper walkways
      if (p.h >= 60) {
        // Upper beveled floor curb + wet sheen highlight
        ctx.fillStyle = this.stage.palette.groundTop;
        ctx.fillRect(px, py, p.w, 8);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
        ctx.fillRect(px, py, p.w, 2);
        // Dark baseboard molding strip
        ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
        ctx.fillRect(px, py + 8, p.w, 6);
        // Running-bond stone / tiled corridor substructure
        const startCol = Math.max(px, Math.floor(this.camX / 64) * 64);
        const endCol = Math.min(px + p.w, this.camX + VIRTUAL_W + 64);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
        ctx.lineWidth = 1;
        for (let ty = py + 18; ty < Math.min(py + p.h, VIRTUAL_H); ty += 34) {
          const rowShift = ((Math.floor((ty - py) / 34) % 2) * 32);
          ctx.beginPath();
          ctx.moveTo(startCol, ty);
          ctx.lineTo(endCol, ty);
          ctx.stroke();
          for (let tx = startCol - rowShift; tx < endCol; tx += 64) {
            if (tx >= px && tx <= px + p.w) {
              ctx.beginPath();
              ctx.moveTo(tx, ty);
              ctx.lineTo(tx, Math.min(ty + 34, py + p.h));
              ctx.stroke();
            }
          }
        }
        // Heavy structural sub-floor pilasters beneath the walkway
        ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
        for (let ax = Math.max(px, Math.floor(this.camX / 220) * 220); ax < endCol; ax += 220) {
          ctx.fillRect(ax + 12, py + 24, 18, p.h - 24);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.035)';
          ctx.fillRect(ax + 12, py + 24, 2, p.h - 24);
          ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
        }
        // Ambient depth darkening toward the bottom edge
        const floorShade = ctx.createLinearGradient(0, py + 14, 0, Math.min(py + p.h, VIRTUAL_H + 10));
        floorShade.addColorStop(0, 'rgba(0, 0, 0, 0)');
        floorShade.addColorStop(1, 'rgba(3, 3, 5, 0.72)');
        ctx.fillStyle = floorShade;
        ctx.fillRect(startCol, py + 14, Math.max(0, endCol - startCol), p.h - 14);
      } else {
        // Elevated walkway girder & rivets
        ctx.fillStyle = p.kind === 'crumble' ? '#5e4238' : this.stage.palette.groundTop;
        ctx.fillRect(px, py, p.w, 6);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
        ctx.fillRect(px, py + p.h - 4, p.w, 4);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.09)';
        for (let rx = px + 14; rx < px + p.w - 10; rx += 42) {
          ctx.fillRect(rx, py + 9, 4, 4);
        }
      }

      if (p.conveyorVx) {
        const dir = Math.sign(p.conveyorVx);
        const shift = ((this.time * p.conveyorVx) % 24 + 24) % 24;
        ctx.fillStyle = '#d05b3b';
        for (let cx = px + shift; cx < px + p.w - 10; cx += 24) {
          ctx.fillRect(cx, py + 9, 8, 3);
        }
        void dir;
      }
    });
  }

  private drawLadders(ctx: CanvasRenderingContext2D): void {
    for (const lad of this.stage.ladders) {
      // Subtle cast shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
      ctx.fillRect(lad.x + 3, lad.y, 4, lad.h);
      ctx.fillRect(lad.x + 27, lad.y, 4, lad.h);
      // Weathered steel rails
      ctx.fillStyle = '#6f6b64';
      ctx.fillRect(lad.x, lad.y, 4, lad.h);
      ctx.fillRect(lad.x + 24, lad.y, 4, lad.h);
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      ctx.fillRect(lad.x, lad.y, 1, lad.h);
      ctx.fillRect(lad.x + 24, lad.y, 1, lad.h);
      for (let ry = lad.y + 16; ry < lad.y + lad.h; ry += 22) {
        ctx.fillStyle = '#222124';
        ctx.fillRect(lad.x + 2, ry + 2, 24, 2);
        ctx.fillStyle = '#878178';
        ctx.fillRect(lad.x, ry, 28, 3);
      }
    }
  }

  private drawInteractables(ctx: CanvasRenderingContext2D): void {
    for (const it of this.stage.interactables) {
      if (it.kind === 'npc' && it.character) {
        this.drawCharacterSprite(ctx, it.character, it.x + it.w / 2, it.y + it.h, -1, 'idle');
      } else if (it.kind === 'mirror') {
        // Gothic freestanding iron-framed mirror
        ctx.fillStyle = '#1d1f24';
        ctx.fillRect(it.x - 4, it.y + it.h - 6, it.w + 8, 8);
        ctx.fillRect(it.x + 2, it.y - 8, it.w - 4, 10);
        ctx.strokeStyle = '#535d66';
        ctx.lineWidth = 5;
        ctx.strokeRect(it.x, it.y, it.w, it.h);
        ctx.strokeStyle = '#8b99a6';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(it.x + 2, it.y + 2, it.w - 4, it.h - 4);
      } else if (it.kind === 'generator' || it.kind === 'pump') {
        const on = this.activatedInteract.has(it.id);
        ctx.fillStyle = on ? '#3a4a3f' : '#2a2d33';
        ctx.fillRect(it.x, it.y, it.w, it.h);
        ctx.fillStyle = on ? '#9ee09c' : '#a83636';
        ctx.fillRect(it.x + 10, it.y + 12, 10, 10);
      } else if (it.kind === 'lever') {
        const on = this.activatedInteract.has(it.id);
        ctx.fillStyle = '#3a3430';
        ctx.fillRect(it.x + 12, it.y + it.h - 14, 20, 14);
        ctx.strokeStyle = on ? '#d4b483' : '#9a403a';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(it.x + 22, it.y + it.h - 12);
        ctx.lineTo(it.x + (on ? 38 : 6), it.y + 14);
        ctx.stroke();
      } else if (it.kind === 'chalkboard') {
        const done = this.activatedInteract.has(it.id);
        ctx.fillStyle = done ? '#28362e' : '#1b211d';
        ctx.fillRect(it.x, it.y, it.w, it.h);
        ctx.strokeStyle = '#6c5a44';
        ctx.lineWidth = 4;
        ctx.strokeRect(it.x, it.y, it.w, it.h);
        ctx.fillStyle = '#dcd7c9';
        ctx.font = 'bold 16px Cinzel, Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText(it.puzzleOrder === 1 ? 'I' : it.puzzleOrder === 2 ? 'II' : 'III', it.x + it.w / 2, it.y + 42);
      } else if (it.kind === 'clock') {
        // Wall-mounted iron bracket & post so clock never floats freely
        const cx = it.x + it.w / 2;
        const cy = it.y + it.h / 2;
        ctx.fillStyle = '#25282e';
        ctx.fillRect(cx - 2, 0, 4, it.y);
        ctx.fillStyle = '#3d424a';
        ctx.fillRect(cx - 7, it.y - 6, 14, 8);
        // Beveled clock casing
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.beginPath();
        ctx.arc(cx + 2, cy + 3, it.w / 2 + 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#181a1f';
        ctx.beginPath();
        ctx.arc(cx, cy, it.w / 2 + 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#737982';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = '#24272d';
        ctx.beginPath();
        ctx.arc(cx, cy, it.w / 2, 0, Math.PI * 2);
        ctx.fill();
        // Subtle 10:15 crimson glow rim
        ctx.strokeStyle = 'rgba(176, 78, 74, 0.35)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = '#e0d6c2';
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('10:15', cx, cy + 4);
      } else if (it.kind === 'phone') {
        ctx.fillStyle = '#1b1d24';
        ctx.fillRect(it.x + 12, it.y + 20, 18, 68);
        ctx.fillStyle = Math.sin(this.time * 5) > 0 ? '#a83c3c' : '#4a2020';
        ctx.fillRect(it.x + 16, it.y + 26, 10, 10);
      } else if (it.kind === 'photo') {
        ctx.fillStyle = '#5c4e3e';
        ctx.fillRect(it.x, it.y, it.w, it.h - 24);
        ctx.fillStyle = '#22201c';
        ctx.fillRect(it.x + 4, it.y + 4, it.w - 8, it.h - 32);
        ctx.strokeStyle = '#a83a3a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(it.x + 10, it.y + 10);
        ctx.lineTo(it.x + it.w - 10, it.y + it.h - 38);
        ctx.stroke();
      } else if (it.kind === 'door' || it.kind === 'elevator') {
        ctx.fillStyle = '#17191f';
        ctx.fillRect(it.x, it.y, it.w, it.h);
        ctx.strokeStyle = this.stage.palette.accent;
        ctx.lineWidth = 3;
        ctx.strokeRect(it.x, it.y, it.w, it.h);
        ctx.fillStyle = this.stage.palette.accent;
        ctx.globalAlpha = 0.2 + 0.14 * Math.sin(this.time * 3);
        ctx.fillRect(it.x + 4, it.y + 4, it.w - 8, it.h - 8);
        ctx.globalAlpha = 1;
      }
    }
  }

  private drawAudioLogs(ctx: CanvasRenderingContext2D): void {
    for (const log of this.stage.audioLogs) {
      if (this.save.collectedAudioLogs.includes(log.id)) continue;
      const bob = Math.sin(this.time * 3.5 + log.x) * 4;
      const pulse = 1 + Math.sin(this.time * 4) * 0.18;
      ctx.strokeStyle = 'rgba(196, 72, 72, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(log.x, log.y + bob, 16 * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(180, 62, 62, 0.24)';
      ctx.beginPath();
      ctx.arc(log.x, log.y + bob, 14, 0, Math.PI * 2);
      ctx.fill();
      // Cassette body
      ctx.fillStyle = '#e0d8c8';
      ctx.fillRect(log.x - 9, log.y - 6 + bob, 18, 12);
      ctx.fillStyle = '#332f32';
      ctx.fillRect(log.x - 7, log.y - 4 + bob, 14, 6);
      ctx.fillStyle = '#a83636';
      ctx.fillRect(log.x - 5, log.y - 2 + bob, 3, 3);
      ctx.fillRect(log.x + 2, log.y - 2 + bob, 3, 3);
    }
  }

  private drawHazards(ctx: CanvasRenderingContext2D): void {
    for (const h of this.stage.hazards) {
      const period = h.period ?? 2.8;
      const phase = ((this.time / period) + (h.phase ?? 0)) % 1;
      if (h.kind === 'steam') {
        if (phase < 0.36) {
          ctx.fillStyle = `rgba(215, 210, 200, ${0.42 * (1 - phase / 0.36)})`;
          ctx.fillRect(h.x, h.y, h.w, h.h);
        }
      } else if (h.kind === 'chain') {
        ctx.fillStyle = '#4e4844';
        ctx.fillRect(h.x + 8, h.y, 10, h.h);
      } else if (h.kind === 'glitch') {
        ctx.fillStyle = `rgba(170, 48, 48, ${0.28 + Math.random() * 0.28})`;
        ctx.fillRect(h.x, h.y, h.w, h.h);
      } else {
        ctx.fillStyle = '#6c6862';
        for (let sx = h.x; sx < h.x + h.w; sx += 14) {
          ctx.beginPath();
          ctx.moveTo(sx, h.y + h.h);
          ctx.lineTo(sx + 7, h.y);
          ctx.lineTo(sx + 14, h.y + h.h);
          ctx.closePath();
          ctx.fill();
        }
      }
    }
  }

  private drawBloodDecals(ctx: CanvasRenderingContext2D): void {
    for (const d of this.bloodDecals) {
      ctx.fillStyle = `rgba(110, 8, 16, ${d.alpha})`;
      ctx.fillRect(d.x, d.y, d.w, d.h);
      ctx.fillStyle = `rgba(165, 22, 30, ${d.alpha * 0.55})`;
      ctx.fillRect(d.x + 2, d.y, d.w * 0.6, 2);
    }
  }

  private drawBloodDrops(ctx: CanvasRenderingContext2D): void {
    for (const d of this.bloodDrops) {
      ctx.globalAlpha = Math.max(0, d.life / d.maxLife);
      ctx.fillStyle = d.color;
      ctx.fillRect(d.x - d.size * 0.5, d.y - d.size * 0.5, d.size, d.size);
    }
    ctx.globalAlpha = 1;
  }

  private drawEnemies(ctx: CanvasRenderingContext2D): void {
    const legacyIndex: Record<NfEnemyKind, number> = {
      hollow_patient: 0,
      left_behind: 1,
      prisoner: 2,
      classmate: 3,
      furnace: 4,
      drowned: 5,
      remembered: 6,
    };
    const stalkers = this.sprites.nfEnemiesStalkers;
    const heavy = this.sprites.nfEnemiesHeavy;

    for (const e of this.enemies) {
      if (e.dead) continue;

      // Pick crisp 4-frame animated cohesive monster sheet matching the hero art style!
      let frame: ExtractedFrame | undefined;
      let baseDh = e.h + 24;
      const walkStep = Math.floor(this.time * 7) % 2;

      if (e.kind === 'hollow_patient' && stalkers.length >= 4) {
        // Row 0: Hollow Butcher (0=idle, 1=stalk, 2=cleaver raise, 3=bloody lunge arc)
        const idx = e.lungeTimer > 0 ? 3 : e.windupTimer > 0 ? 2 : e.frozen ? 0 : walkStep;
        frame = stalkers[idx];
        baseDh = 92;
      } else if (e.kind === 'left_behind' && stalkers.length >= 8) {
        // Row 1: Pale Shrieker Wraith (4=hoverA, 5=hoverB, 6=shriek windup, 7=crimson rake)
        const idx = e.lungeTimer > 0 ? 7 : e.windupTimer > 0 ? 6 : 4 + walkStep;
        frame = stalkers[idx];
        baseDh = 88;
      } else if ((e.kind === 'prisoner' || e.kind === 'furnace') && heavy.length >= 4) {
        // Row 0: Iron Executioner Brute (0=idle, 1=march, 2=axe raise, 3=crimson slam arc)
        const idx = e.lungeTimer > 0 ? 3 : e.windupTimer > 0 ? 2 : walkStep;
        frame = heavy[idx];
        baseDh = 104;
      } else if (heavy.length >= 8) {
        // Row 1: Blood Hound Crawler (4=stalk, 5=bound, 6=gather, 7=leaping bite)
        const idx = e.lungeTimer > 0 ? 7 : e.windupTimer > 0 ? 6 : 4 + walkStep;
        frame = heavy[idx];
        baseDh = 68;
      } else {
        frame = this.sprites.nfEnemies[legacyIndex[e.kind]];
      }

      ctx.save();
      ctx.globalAlpha = e.vanishAlpha;
      // Ground contact shadow
      ctx.fillStyle = 'rgba(0,0,0,0.48)';
      ctx.beginPath();
      ctx.ellipse(e.x + e.w / 2, e.y + e.h + 1, e.w * 0.62, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.translate(e.x + e.w / 2, e.y + e.h);
      ctx.scale(e.facing, 1);
      if (frame && frame.w > 4) {
        const useCanvas = e.hitFlash > 0 && frame.flashCanvas ? frame.flashCanvas : frame.canvas;
        const dw = (frame.w / frame.h) * baseDh;
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(useCanvas, -dw / 2, -baseDh, dw, baseDh);
      } else {
        ctx.fillStyle = e.hitFlash > 0 ? '#f0ece0' : '#4a4a50';
        ctx.fillRect(-e.w / 2, -e.h, e.w, e.h);
      }
      ctx.restore();

      // Tiny overhead crimson HP bar when injured
      if (e.hp < e.maxHp) {
        const bw = 42;
        const bx = e.x + e.w / 2 - bw / 2;
        const by = e.y - 26;
        ctx.fillStyle = 'rgba(10, 6, 8, 0.85)';
        ctx.fillRect(bx - 1, by - 1, bw + 2, 6);
        ctx.fillStyle = '#c4242c';
        ctx.fillRect(bx, by, Math.max(0, bw * (e.hp / e.maxHp)), 4);
      }
    }
  }

  private drawBoss(ctx: CanvasRenderingContext2D): void {
    const b = this.boss;
    if (!b || b.dead) return;

    // Pick cohesive 4-frame dark-fantasy boss sheet (idle, walk, windup, crimson cleave)
    let frame: ExtractedFrame | undefined;
    const motionIdx = b.isAttacking ? (b.attackTimer > 0.25 ? 2 : 3) : Math.floor(this.time * 4.5) % 2;
    const wardens = this.sprites.nfBossesWardens;
    const sovereigns = this.sprites.nfBossesSovereigns;

    if (b.def.id === 'the_abandoned' && wardens.length >= 4) {
      frame = wardens[motionIdx];
    } else if (b.def.id === 'the_keeper' && wardens.length >= 8) {
      frame = wardens[4 + motionIdx];
    } else if (b.def.id === 'the_consequence' && sovereigns.length >= 4) {
      frame = sovereigns[motionIdx];
    } else if (b.def.id === 'the_final_judge' && sovereigns.length >= 8) {
      frame = sovereigns[4 + motionIdx];
    } else {
      let frameIdx = 6;
      if (b.def.id === 'the_abandoned') frameIdx = b.isAttacking ? 1 : 0;
      else if (b.def.id === 'the_keeper') frameIdx = b.isAttacking ? 3 : 2;
      else if (b.def.id === 'the_consequence') frameIdx = b.isAttacking ? 5 : 4;
      frame = this.sprites.nfBosses[frameIdx];
    }

    ctx.save();
    // Menacing crimson shadow pool under boss
    ctx.fillStyle = 'rgba(0,0,0,0.52)';
    ctx.beginPath();
    ctx.ellipse(b.x + b.w / 2, b.y + b.h + 2, 46, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Attack telegraph crimson aura
    if (b.isAttacking && b.attackTimer > 0.25) {
      const aura = ctx.createRadialGradient(
        b.x + b.w / 2,
        b.y + b.h * 0.45,
        12,
        b.x + b.w / 2,
        b.y + b.h * 0.45,
        118
      );
      aura.addColorStop(0, 'rgba(220, 42, 48, 0.36)');
      aura.addColorStop(1, 'rgba(220, 42, 48, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(b.x + b.w / 2, b.y + b.h * 0.45, 118, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.translate(b.x + b.w / 2, b.y + b.h);
    ctx.scale(b.facing, 1);
    if (frame && frame.w > 4) {
      const useCanvas = b.hitFlash > 0 && frame.flashCanvas ? frame.flashCanvas : frame.canvas;
      const dh = b.def.id === 'the_final_judge' ? 196 : 162;
      const dw = (frame.w / frame.h) * dh;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(useCanvas, -dw / 2, -dh, dw, dh);
    } else {
      ctx.fillStyle = '#3a2222';
      ctx.fillRect(-b.w / 2, -b.h, b.w, b.h);
    }
    ctx.restore();
  }

  private drawPlayer(ctx: CanvasRenderingContext2D): void {
    if (this.invulnTimer > 0 && Math.floor(this.invulnTimer * 18) % 2 === 0) return;
    const psych = PSYCH_PROFILES[this.stage.psychStage];
    const moving = Math.abs(this.pvx) > 12 && this.onGround;
    const loco = this.sprites.heroV2Locomotion;
    const acts = this.sprites.heroV2Actions;
    let frame: ExtractedFrame | undefined;
    if (this.attackTimer > 0) {
      frame = acts[6] ?? this.sprites.hero[7];
    } else if (!this.onGround) {
      frame = this.pvy < 0 ? (acts[2] ?? this.sprites.hero[4]) : (acts[3] ?? this.sprites.hero[5]);
    } else if (moving) {
      if (loco.length >= 4) {
        frame = loco[Math.floor(this.time * 9) % 4];
      } else {
        const walkFrames = this.sprites.heroWalk.length >= 2 ? this.sprites.heroWalk : [this.sprites.hero[1], this.sprites.hero[2]];
        frame = walkFrames[Math.floor(this.time * 10) % walkFrames.length];
      }
    } else {
      frame = acts[1] ?? acts[0] ?? this.sprites.hero[0];
    }

    ctx.save();
    // Subtle warm lantern rim & grounded shadow for Kareem
    if (this.onGround) {
      ctx.fillStyle = 'rgba(0,0,0,0.48)';
      ctx.beginPath();
      ctx.ellipse(this.px + this.pw / 2, this.py + this.ph + 1, 18, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    const lanternGlow = ctx.createRadialGradient(
      this.px + this.pw / 2 + this.facing * 8,
      this.py + this.ph - 24,
      4,
      this.px + this.pw / 2 + this.facing * 8,
      this.py + this.ph - 24,
      78
    );
    lanternGlow.addColorStop(0, 'rgba(215, 165, 95, 0.16)');
    lanternGlow.addColorStop(1, 'rgba(215, 165, 95, 0)');
    ctx.fillStyle = lanternGlow;
    ctx.beginPath();
    ctx.arc(this.px + this.pw / 2 + this.facing * 8, this.py + this.ph - 24, 78, 0, Math.PI * 2);
    ctx.fill();
    ctx.translate(this.px + this.pw / 2, this.py + this.ph);
    ctx.scale(this.facing, 1);
    // Subtle psychological posture slump as Kareem weakens emotionally
    ctx.rotate(psych.postureLean);

    if (frame && frame.w > 4) {
      const dh = 62;
      const dw = (frame.w / frame.h) * dh;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(frame.canvas, -dw / 2, -dh, dw, dh);
    } else {
      ctx.fillStyle = '#24262b';
      ctx.fillRect(-12, -44, 24, 44);
    }

    // Crisp weapon slash arc (gold-crimson when Counter Ready!)
    if (this.attackTimer > 0.08) {
      ctx.strokeStyle = this.counterReadyTimer > 0 ? '#f7d87a' : '#dfd8ca';
      ctx.lineWidth = this.counterReadyTimer > 0 ? 6 : 4;
      ctx.beginPath();
      ctx.arc(20, -28, this.counterReadyTimer > 0 ? 44 : 34, -0.95, 0.95);
      ctx.stroke();
    }

    // Parry stance shield crescent
    if (this.parryTimer > 0) {
      ctx.strokeStyle = 'rgba(245, 212, 122, 0.92)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(16, -30, 30, -1.1, 1.1);
      ctx.stroke();
    }
    ctx.restore();

    // Expanding parry/perfect-dodge counter ring & floating text
    if (this.parryRingTimer > 0) {
      const p = 1 - this.parryRingTimer / 0.42;
      ctx.save();
      ctx.strokeStyle = `rgba(245, 212, 122, ${Math.max(0, 0.9 * (1 - p))})`;
      ctx.lineWidth = 4 * (1 - p * 0.5);
      ctx.beginPath();
      ctx.arc(this.px + this.pw / 2, this.py + this.ph * 0.45, 18 + p * 84, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    if (this.counterText) {
      ctx.save();
      ctx.font = 'bold 18px "Cinzel", "Cairo", sans-serif';
      ctx.textAlign = 'center';
      ctx.globalAlpha = Math.max(0, Math.min(1, this.counterText.life * 2));
      ctx.fillStyle = '#080608';
      ctx.fillText(this.counterText.text, this.counterText.x + 1, this.counterText.y + 1);
      ctx.fillStyle = this.counterText.color;
      ctx.fillText(this.counterText.text, this.counterText.x, this.counterText.y);
      ctx.restore();
    }
  }

  private drawProjectiles(ctx: CanvasRenderingContext2D): void {
    for (const pr of this.projectiles) {
      ctx.fillStyle = pr.color;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, pr.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawWeather(ctx: CanvasRenderingContext2D): void {
    if (this.stage.weather === 'rain' || this.stage.weather === 'redRain') {
      ctx.strokeStyle =
        this.stage.weather === 'redRain'
          ? 'rgba(175, 48, 52, 0.34)'
          : 'rgba(165, 185, 210, 0.28)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (const r of this.rainDrops) {
        ctx.moveTo(r.x, r.y);
        ctx.lineTo(r.x - r.len * 0.22, r.y + r.len);
      }
      ctx.stroke();
    } else if (this.stage.weather === 'embers') {
      ctx.fillStyle = 'rgba(225, 110, 60, 0.55)';
      for (let i = 0; i < 24; i++) {
        const ex = (i * 64 + this.time * 28) % VIRTUAL_W;
        const ey = (VIRTUAL_H - ((this.time * 42 + i * 51) % VIRTUAL_H));
        ctx.fillRect(ex, ey, 3, 3);
      }
    }
  }

  private emitSnapshot(): void {
    const lang = this.settings.language;
    const near = this.phase === 'playing' ? this.findNearbyInteract() : null;
    let promptHint: NfSnapshot['promptHint'] = null;
    const glyphs = getInputGlyphs(this.inputDevice);
    if (near) {
      if (near.type === 'log') {
        const log = near.item as AudioLogDef;
        promptHint = { label: lang === 'ar' ? log.titleAr : log.titleEn, key: glyphs.interact };
      } else {
        const it = near.item as NfStageDef['interactables'][number];
        promptHint = { label: lang === 'ar' ? it.labelAr : it.labelEn, key: glyphs.interact };
      }
    }

    const totalLogs = NF_AUDIO_LOGS.length;
    const collectedLogs = this.save.collectedAudioLogs.length;

    const openingLines = this.phase === 'opening_black'
      ? [lang === 'ar' ? NF_POST_ENDING_GATE.openingBlackAr : NF_POST_ENDING_GATE.openingBlackEn]
      : [];

    this.onSnapshot({
      phase: this.phase,
      stageId: this.stage.id,
      stageIndex: this.stage.index,
      stageTitle: lang === 'ar' ? this.stage.titleAr : this.stage.titleEn,
      stageSubtitle: lang === 'ar' ? this.stage.subtitleAr : this.stage.subtitleEn,
      hp: Math.round(this.hp),
      maxHp: this.maxHp,
      psychCaption: this.psychCaption,
      psychCaptionAlpha: this.psychCaptionTimer > 0 ? Math.min(1, this.psychCaptionTimer / 0.8) : 0,
      bannerText: this.bannerTimer > 0 ? (lang === 'ar' ? this.stage.titleAr : this.stage.titleEn) : null,
      bannerSub: this.bannerTimer > 0 ? (lang === 'ar' ? this.stage.subtitleAr : this.stage.subtitleEn) : null,
      bannerAlpha: this.bannerTimer > 0 ? Math.min(1, this.bannerTimer / 0.9) : 0,
      promptHint,
      boss: this.boss && this.boss.active && !this.boss.dead
        ? {
            id: this.boss.def.id,
            name: lang === 'ar' ? this.boss.def.nameAr : this.boss.def.nameEn,
            hp: Math.max(0, Math.round(this.boss.hp)),
            maxHp: this.boss.def.maxHp,
            phase: this.boss.phase,
            maxPhases: this.boss.def.phases,
          }
        : null,
      activeScene: this.activeScene ? { ...this.activeScene } : null,
      activeAudioLog: this.activeAudioLog,
      collectedLogsCount: collectedLogs,
      collectedAudioLogIds: [...this.save.collectedAudioLogs],
      totalLogsCount: totalLogs,
      flashQuote: this.flashQuote,
      openingLines,
      endingStep: this.endingStep,
      glitchIntensity: this.glitchIntensity,
      toastText: this.toastText,
      unlockedStages: this.save.unlockedStages,
      lang,
      muted: this.settings.muted,
      isElevatorMessage: this.elevatorMsg,
      puzzleHint: this.puzzleHint,
      controllerConnected: this.controllerConnected,
      inputDevice: this.inputDevice,
      counterReady: this.counterReadyTimer > 0,
      parryActive: this.parryTimer > 0,
    });
  }

  public dispose(): void {
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('gamepadconnected', this.handlePadConnect);
    window.removeEventListener('gamepaddisconnected', this.handlePadDisconnect);
    this.unsubSprites();
    this.audio.dispose();
  }
}

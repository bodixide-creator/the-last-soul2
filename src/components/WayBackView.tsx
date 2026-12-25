import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { UI_STRINGS } from '../game/localization';
import { getSpritePack } from '../game/spriteImages';
import { drawHero, drawLadder } from '../game/sprites';
import {
  DEFAULT_FEEL_CONFIG,
  createFeelActor,
  finalizeFeelStep,
  sliceChromaGridSheet,
  stepHorizontalAndJump,
} from '../game/systems/characterFeel';
import { SharedGamepadPoller } from '../game/systems/gamepad';
import { UnifiedDialogueBox } from './UnifiedDialogueBox';
import type { GameSettings, HudSnapshot, PlayerAnimState } from '../game/types';
import {
  WAY_BACK_AMBIENT_SHEET,
  WAY_BACK_BRIDGE_BG,
  WAY_BACK_CAFE_BG,
  WAY_BACK_KEEPSAKES_SHEET,
  WAY_BACK_STAGES,
  WAY_BACK_YOUSSEF_MOTION_SHEET,
  loadWayBackProgress,
  saveWayBackProgress,
  type WayBackKeepsake,
  type WayBackStageId,
} from '../game/wayBack/data';
import { MobileControls } from './MobileControls';

export type ExternalSfxKind =
  | 'footstep'
  | 'footstepRun'
  | 'jump'
  | 'land'
  | 'pickup'
  | 'door'
  | 'dialogue'
  | 'chime';

interface WayBackViewProps {
  settings: GameSettings;
  muted?: boolean;
  onToggleMute?: () => void;
  onStageChange?: (stageId: WayBackStageId) => void;
  onPlaySfx?: (kind: ExternalSfxKind) => void;
  onExitToTitle: () => void;
  onEnterMuseumPreview: () => void;
}

interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

const KEEPSAKE_INDEX: Record<WayBackKeepsake['kind'], number> = {
  cup: 0,
  note: 1,
  paper: 2,
  flower: 3,
  key: 4,
  postcard: 5,
};

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawStonePlatform(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  kind: 'cobble' | 'terrace' | 'bridge' | 'stone',
  isElevated: boolean
) {
  if (kind === 'terrace' || kind === 'stone') {
    // Detailed dark timber & carved stone balcony platform matching Part I aesthetic
    ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
    ctx.fillRect(x + 4, y + h, w - 8, 8);
    ctx.fillStyle = kind === 'terrace' ? '#3d2a1e' : '#323844';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = kind === 'terrace' ? '#7a593b' : '#6c7686';
    ctx.fillRect(x, y, w, 5);
    ctx.fillStyle = kind === 'terrace' ? '#b89460' : '#a6b0bf';
    ctx.fillRect(x, y, w, 2);
    // Decorative brackets/corbels underneath
    ctx.fillStyle = kind === 'terrace' ? '#261a12' : '#20252e';
    for (let bx = x + 16; bx < x + w - 20; bx += 44) {
      ctx.fillRect(bx, y + 7, 10, h - 9);
      ctx.fillRect(bx + 2, y + h, 6, 8);
    }
    if (isElevated) {
      // Subtle iron balcony railing posts along rear edge
      ctx.fillStyle = 'rgba(30, 28, 32, 0.58)';
      ctx.fillRect(x + 2, y - 22, w - 4, 2);
      for (let rx = x + 6; rx < x + w - 4; rx += 22) {
        ctx.fillRect(rx, y - 22, 2, 22);
      }
    }
    return;
  }

  // Cobble street / coastal stone bridge surface with full-depth carved masonry courses
  ctx.fillStyle = kind === 'bridge' ? '#1c212b' : '#201b17';
  ctx.fillRect(x, y, w, h);
  // Warm sunlit top kerbstone edge
  ctx.fillStyle = kind === 'bridge' ? '#7a8392' : '#9c8669';
  ctx.fillRect(x, y, w, 7);
  ctx.fillStyle = kind === 'bridge' ? '#c8b89b' : '#d8c095';
  ctx.fillRect(x, y, w, 2);
  // Individual carved stone courses all the way down to bottom of viewport
  const rows = Math.max(4, Math.ceil((h - 10) / 18));
  for (let row = 0; row < rows; row++) {
    const ry = y + 10 + row * 18;
    const offset = row % 2 === 0 ? 0 : 20;
    const shade = Math.min(1, row / 10);
    for (let sx = x + offset; sx < x + w; sx += 44) {
      const seed = ((sx * 13 + row * 29) & 7) - 3;
      const bw = Math.min(41, x + w - sx - 1);
      if (bw <= 2) continue;
      if (kind === 'bridge') {
        const base = Math.round(52 - shade * 20 + seed * 2);
        ctx.fillStyle = `rgb(${base - 4}, ${base + 2}, ${base + 12})`;
      } else {
        const base = Math.round(64 - shade * 26 + seed * 2);
        ctx.fillStyle = `rgb(${base + 6}, ${base - 4}, ${base - 12})`;
      }
      ctx.fillRect(sx + 1, ry, bw, 15);
      // Warm rim highlight on upper courses
      if (row < 3) {
        ctx.fillStyle =
          kind === 'bridge'
            ? `rgba(205, 218, 240, ${0.14 - row * 0.03})`
            : `rgba(255, 224, 168, ${0.16 - row * 0.04})`;
        ctx.fillRect(sx + 1, ry, bw, 2);
      }
      // Occasional subtle moss speck near upper mortar joints
      if (row > 0 && row < 5 && ((sx + row * 7) % 13 === 0)) {
        ctx.fillStyle = kind === 'bridge' ? 'rgba(74, 96, 86, 0.35)' : 'rgba(92, 108, 66, 0.3)';
        ctx.fillRect(sx + 4, ry + 13, 10, 3);
      }
    }
  }
  // Subtle recessed dark arches beneath bridge/street retaining wall for architectural depth
  if (h >= 120) {
    const span = kind === 'bridge' ? 190 : 220;
    for (let ax = x + 48; ax + 116 < x + w; ax += span) {
      ctx.fillStyle = 'rgba(10, 12, 18, 0.36)';
      ctx.beginPath();
      ctx.arc(ax + 58, y + h, 52, Math.PI, 0);
      ctx.fill();
      ctx.strokeStyle =
        kind === 'bridge' ? 'rgba(148, 162, 184, 0.16)' : 'rgba(218, 186, 132, 0.12)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(ax + 58, y + h, 54, Math.PI, 0);
      ctx.stroke();
    }
  }
  // Gentle bottom anchor gradient blending masonry into frame edge
  const botGrad = ctx.createLinearGradient(0, y + 60, 0, y + h);
  botGrad.addColorStop(0, 'rgba(0,0,0,0)');
  botGrad.addColorStop(1, 'rgba(10, 9, 12, 0.58)');
  ctx.fillStyle = botGrad;
  ctx.fillRect(x, y + 60, w, Math.max(0, h - 60));
}

export const WayBackView: React.FC<WayBackViewProps> = ({
  settings,
  muted = false,
  onToggleMute,
  onStageChange,
  onPlaySfx,
  onExitToTitle,
  onEnterMuseumPreview,
}) => {
  const ui = UI_STRINGS[settings.language];
  const isAr = settings.language === 'ar';
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [stageId, setStageId] = useState<WayBackStageId>('cafe');
  const [keepsakePopup, setKeepsakePopup] = useState<WayBackKeepsake | null>(null);
  const [dialogueState, setDialogueState] = useState<{
    speaker: string;
    text: string;
    idx: number;
    lines: Array<{ speaker: 'hero' | 'friend'; en: string; ar: string }>;
  } | null>(null);
  const [prompt, setPrompt] = useState<string | null>(null);
  const [collectedIds, setCollectedIds] = useState<string[]>(
    () => loadWayBackProgress().collectedKeepsakes
  );
  const [bannerAlpha, setBannerAlpha] = useState(1);
  const [playerMapPct, setPlayerMapPct] = useState(6);

  const stageRef = useRef(stageId);
  stageRef.current = stageId;
  const popupRef = useRef<WayBackKeepsake | null>(keepsakePopup);
  popupRef.current = keepsakePopup;
  const dialogueRef = useRef(dialogueState);
  dialogueRef.current = dialogueState;
  const museumCbRef = useRef(onEnterMuseumPreview);
  museumCbRef.current = onEnterMuseumPreview;
  const stageChangeCbRef = useRef(onStageChange);
  stageChangeCbRef.current = onStageChange;
  const sfxCbRef = useRef(onPlaySfx);
  sfxCbRef.current = onPlaySfx;
  const interactCbRef = useRef<(() => void) | null>(null);
  const virtualMoveRef = useRef<{ dir: -1 | 0 | 1; down: boolean; up: boolean }>({
    dir: 0,
    down: false,
    up: false,
  });
  const virtualJumpRef = useRef(false);
  const virtualJumpHeldRef = useRef(false);
  const lastPctRef = useRef(6);

  useEffect(() => {
    setBannerAlpha(1);
    stageChangeCbRef.current?.(stageId);
    const t = window.setTimeout(() => setBannerAlpha(0), 2800);
    return () => window.clearTimeout(t);
  }, [stageId]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pack = getSpritePack();
    let disposed = false;
    let cafeBg: HTMLImageElement | null = null;
    let bridgeBg: HTMLImageElement | null = null;
    let youssefFrames: HTMLCanvasElement[] = [];
    let ambientFrames: HTMLCanvasElement[] = [];
    let keepsakeFrames: HTMLCanvasElement[] = [];

    void loadImage(WAY_BACK_CAFE_BG).then((img) => {
      if (!disposed) cafeBg = img;
    });
    void loadImage(WAY_BACK_BRIDGE_BG).then((img) => {
      if (!disposed) bridgeBg = img;
    });
    void loadImage(WAY_BACK_YOUSSEF_MOTION_SHEET).then((img) => {
      if (!disposed && img) {
        // 3x3 full-body head-to-boot sprite sheet (9 distinct expressive frames)
        youssefFrames = sliceChromaGridSheet(img, 3, 3, 9);
      }
    });
    void loadImage(WAY_BACK_AMBIENT_SHEET).then((img) => {
      if (!disposed && img) {
        // 2x2 sheet: [0] gull up, [1] gull down, [2] wooden bistro table, [3] ornate coastal lantern
        ambientFrames = sliceChromaGridSheet(img, 2, 2, 4);
      }
    });
    void loadImage(WAY_BACK_KEEPSAKES_SHEET).then((img) => {
      if (!disposed && img) {
        // Sheet generated as 3x3 with the 6 unique icons cleanly placed in rows 0 and 1
        keepsakeFrames = sliceChromaGridSheet(img, 3, 3, 6);
      }
    });

    let rafId = 0;
    let lastTs = performance.now();
    let time = 0;
    let progress = loadWayBackProgress();
    let litLamps = new Set<number>();
    const dust: DustMote[] = [];

    const spawnDust = (x: number, y: number, count: number, color = '#e8d8ba') => {
      for (let i = 0; i < count; i++) {
        dust.push({
          x: x + (Math.random() - 0.5) * 16,
          y: y - 2,
          vx: (Math.random() - 0.5) * 70,
          vy: -20 - Math.random() * 55,
          life: 0.35 + Math.random() * 0.25,
          maxLife: 0.6,
          size: 2 + Math.floor(Math.random() * 2),
          color,
        });
      }
    };

    const startStage = WAY_BACK_STAGES[stageRef.current];
    const actor = createFeelActor(startStage.spawnX, startStage.spawnY, 32, 46);
    let climbing = false;
    let playerAnim: PlayerAnimState = { name: 'idle', frame: 0, timer: 0 };
    let camX = 0;
    let lastStage = stageRef.current;
    let exitOpenTimer = 0;
    let exitingTo: WayBackStageId | 'museum_preview' | null = null;
    const keys = new Set<string>();
    const justPressed = new Set<string>();

    const onKeyDown = (e: KeyboardEvent) => {
      const code = e.code;
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(code)) {
        e.preventDefault();
      }
      if (!keys.has(code)) justPressed.add(code);
      keys.add(code);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keys.delete(e.code);
    };
    const onBlur = () => {
      keys.clear();
      justPressed.clear();
      virtualMoveRef.current = { dir: 0, down: false, up: false };
      virtualJumpHeldRef.current = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
    };
    resize();
    window.addEventListener('resize', resize);

    const advanceDialogue = () => {
      const cur = dialogueRef.current;
      const stage = WAY_BACK_STAGES[stageRef.current];
      if (!cur || !stage.npc) {
        setDialogueState(null);
        return;
      }
      const nextIdx = cur.idx + 1;
      if (nextIdx >= cur.lines.length) {
        setDialogueState(null);
        return;
      }
      const ln = cur.lines[nextIdx];
      sfxCbRef.current?.('dialogue');
      setDialogueState({
        speaker:
          ln.speaker === 'friend'
            ? isAr
              ? stage.npc.nameAr
              : stage.npc.nameEn
            : isAr
            ? 'كريم'
            : 'Karim',
        text: isAr ? ln.ar : ln.en,
        idx: nextIdx,
        lines: cur.lines,
      });
    };

    const padPoller = new SharedGamepadPoller();

    const tick = (now: number) => {
      if (disposed) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      time += dt;
      const gp = padPoller.poll(settings.gamepadBindings);

      const stage = WAY_BACK_STAGES[stageRef.current];
      if (lastStage !== stageRef.current) {
        lastStage = stageRef.current;
        actor.x = stage.spawnX;
        actor.y = stage.spawnY;
        actor.vx = 0;
        actor.vy = 0;
        actor.scaleX = 1;
        actor.scaleY = 1;
        climbing = false;
        camX = 0;
        litLamps = new Set<number>();
        exitOpenTimer = 0;
        exitingTo = null;
      }

      const scale = canvas.height / 720;
      const vw = canvas.width / scale;

      // Update dust particles
      for (let i = dust.length - 1; i >= 0; i--) {
        const p = dust[i];
        p.life -= dt;
        if (p.life <= 0) {
          dust.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 80 * dt;
      }

      // Transition animation stepping through doorway
      if (exitingTo) {
        exitOpenTimer += dt;
        actor.vx = 75;
        actor.x += actor.vx * dt;
        playerAnim = { name: 'walk', frame: Math.floor(time * 7) % 8, timer: time };
        if (exitOpenTimer > 0.72) {
          const target = exitingTo;
          exitingTo = null;
          exitOpenTimer = 0;
          if (target === 'bridge') {
            setStageId('bridge');
          } else {
            museumCbRef.current();
          }
        }
      } else if (popupRef.current) {
        if (
          justPressed.has('Space') ||
          justPressed.has('Enter') ||
          justPressed.has('KeyE') ||
          justPressed.has('Escape') ||
          gp.jumpPressed ||
          gp.interactPressed ||
          gp.pausePressed
        ) {
          sfxCbRef.current?.('dialogue');
          setKeepsakePopup(null);
        }
        justPressed.clear();
      } else if (dialogueRef.current) {
        if (
          justPressed.has('Space') ||
          justPressed.has('Enter') ||
          justPressed.has('KeyE') ||
          gp.jumpPressed ||
          gp.interactPressed
        ) {
          advanceDialogue();
        }
        justPressed.clear();
      } else {
        const v = virtualMoveRef.current;
        const moveL = keys.has('KeyA') || keys.has('ArrowLeft') || v.dir === -1 || gp.moveDir === -1;
        const moveR = keys.has('KeyD') || keys.has('ArrowRight') || v.dir === 1 || gp.moveDir === 1;
        const holdU = keys.has('KeyW') || keys.has('ArrowUp') || v.up || gp.upHeld;
        const holdD = keys.has('KeyS') || keys.has('ArrowDown') || v.down || gp.downHeld;
        const running = keys.has('ShiftLeft') || keys.has('ShiftRight') || gp.dashHeld;
        const dir = ((moveR ? 1 : 0) - (moveL ? 1 : 0)) as -1 | 0 | 1;

        if (virtualJumpRef.current) {
          justPressed.add('Space');
          virtualJumpRef.current = false;
        }
        const jumpJust = justPressed.has('Space') || gp.jumpPressed;
        const jumpHeld = keys.has('Space') || virtualJumpHeldRef.current || gp.jumpHeld;

        const nearLadder = stage.ladders.find(
          (l) =>
            Math.abs(actor.x + actor.w / 2 - (l.x + 18)) < 26 &&
            actor.y + actor.h >= l.topY - 8 &&
            actor.y + actor.h <= l.bottomY + 12
        );
        if (nearLadder && (holdU || (holdD && actor.y + actor.h < nearLadder.bottomY - 6))) {
          climbing = true;
          actor.x = nearLadder.x + 18 - actor.w / 2;
        }

        if (climbing && nearLadder) {
          const climbDir = (holdD ? 1 : 0) - (holdU ? 1 : 0);
          actor.vx = 0;
          actor.vy = climbDir * 175;
          actor.y += actor.vy * dt;
          if (actor.y + actor.h <= nearLadder.topY) {
            actor.y = nearLadder.topY - actor.h;
            climbing = false;
            actor.onGround = true;
          } else if (actor.y + actor.h >= nearLadder.bottomY) {
            actor.y = nearLadder.bottomY - actor.h;
            climbing = false;
            actor.onGround = true;
          }
          if (jumpJust) {
            climbing = false;
            actor.vy = -440;
            sfxCbRef.current?.('jump');
          }
          playerAnim = { name: 'climb', frame: Math.floor(time * 6) % 2, timer: time };
        } else {
          climbing = false;
          const jumpRes = stepHorizontalAndJump(
            actor,
            { dir, running, jumpJustPressed: jumpJust, jumpHeld },
            dt,
            DEFAULT_FEEL_CONFIG
          );
          if (jumpRes.jumped) {
            spawnDust(actor.x + actor.w / 2, actor.y + actor.h, 6);
            sfxCbRef.current?.('jump');
          }

          const preVy = actor.vy;
          actor.x = Math.max(24, Math.min(stage.width - actor.w - 24, actor.x + actor.vx * dt));
          const prevBottom = actor.y + actor.h;
          actor.y += actor.vy * dt;
          actor.onGround = false;
          for (const pl of stage.platforms) {
            if (
              actor.x + actor.w > pl.x + 2 &&
              actor.x < pl.x + pl.w - 2 &&
              actor.vy >= 0 &&
              prevBottom <= pl.y + 12 &&
              actor.y + actor.h >= pl.y
            ) {
              actor.y = pl.y - actor.h;
              actor.vy = 0;
              actor.onGround = true;
            }
          }
          if (actor.y > 760) {
            actor.x = Math.max(stage.spawnX, actor.x - 160);
            actor.y = 430;
            actor.vy = 0;
          }

          const fin = finalizeFeelStep(actor, preVy, dt, DEFAULT_FEEL_CONFIG);
          if (fin.landed) {
            spawnDust(actor.x + actor.w / 2, actor.y + actor.h, 8);
            sfxCbRef.current?.('land');
          }
          if (fin.footstep) {
            sfxCbRef.current?.(running ? 'footstepRun' : 'footstep');
          }

          const moving = Math.abs(actor.vx) > 22;
          playerAnim = {
            name: !actor.onGround
              ? actor.vy < 0
                ? 'jump'
                : 'fall'
              : moving
              ? running && Math.abs(actor.vx) > 260
                ? 'run'
                : 'walk'
              : 'idle',
            frame: !actor.onGround
              ? 0
              : moving
              ? Math.floor(actor.animTime * (running ? 11 : 8)) % 8
              : Math.floor(time * 2.2) % 4,
            timer: time,
          };
        }

        // Update compact stage map marker
        const nextPct = Math.round(((actor.x + actor.w / 2) / stage.width) * 100);
        if (nextPct !== lastPctRef.current) {
          lastPctRef.current = nextPct;
          setPlayerMapPct(nextPct);
        }

        // Light harbor lamps along Coastal Bridge as Karim passes
        if (stage.id === 'bridge') {
          for (let lx = 260; lx < stage.width - 200; lx += 280) {
            if (Math.abs(actor.x - lx) < 130 && !litLamps.has(lx)) {
              litLamps.add(lx);
              spawnDust(lx + 4, 412, 7, '#ffeaad');
            }
          }
        }

        // Contextual interactions
        const px = actor.x + actor.w / 2;
        const py = actor.y + actor.h;
        let nextPrompt: string | null = null;
        let interactAction: (() => void) | null = null;

        for (const k of stage.keepsakes) {
          if (Math.hypot(px - k.x, py - k.y) < 68) {
            nextPrompt = `${isAr ? 'E — تفقّد:' : 'E — Inspect:'} ${isAr ? k.titleAr : k.titleEn}`;
            interactAction = () => {
              sfxCbRef.current?.('pickup');
              if (!progress.collectedKeepsakes.includes(k.id)) {
                progress = {
                  ...progress,
                  collectedKeepsakes: [...progress.collectedKeepsakes, k.id],
                };
                saveWayBackProgress(progress);
                setCollectedIds(progress.collectedKeepsakes);
                spawnDust(k.x, k.y - 20, 14, '#f5d282');
              }
              setKeepsakePopup(k);
            };
            break;
          }
        }

        if (!interactAction && stage.npc && Math.hypot(px - stage.npc.x, py - stage.npc.y) < 88) {
          nextPrompt = `${isAr ? 'E — تحدّث إلى' : 'E — Speak with'} ${
            isAr ? stage.npc.nameAr : stage.npc.nameEn
          }`;
          interactAction = () => {
            sfxCbRef.current?.('dialogue');
            const allCafeFound = stage.keepsakes.every((k) =>
              progress.collectedKeepsakes.includes(k.id)
            );
            const activeLines =
              allCafeFound && stage.npc!.allCollectedLines
                ? stage.npc!.allCollectedLines
                : stage.npc!.lines;
            const first = activeLines[0];
            setDialogueState({
              speaker:
                first.speaker === 'friend'
                  ? isAr
                    ? stage.npc!.nameAr
                    : stage.npc!.nameEn
                  : isAr
                  ? 'كريم'
                  : 'Karim',
              text: isAr ? first.ar : first.en,
              idx: 0,
              lines: activeLines,
            });
          };
        }

        if (!interactAction && Math.hypot(px - (stage.exitX + 36), py - (stage.exitY + 128)) < 98) {
          nextPrompt =
            stage.nextStage === 'bridge'
              ? isAr
                ? 'E — تابع نحو جسر الساحل'
                : 'E — Walk to The Coastal Bridge'
              : isAr
              ? 'E — ادخل متحف الذكريات'
              : 'E — Enter The Memory Museum';
          interactAction = () => {
            sfxCbRef.current?.('door');
            if (!progress.completedStages.includes(stage.id)) {
              progress = {
                ...progress,
                completedStages: [...progress.completedStages, stage.id],
              };
              saveWayBackProgress(progress);
            }
            exitingTo = stage.nextStage;
            exitOpenTimer = 0;
          };
        }

        interactCbRef.current = interactAction;
        setPrompt(nextPrompt);
        if ((justPressed.has('KeyE') || gp.interactPressed) && interactAction) {
          interactAction();
        }
        justPressed.clear();
      }

      // Smooth damped camera with subtle facing lead
      const lead = actor.facing * 42;
      const targetCam = Math.max(0, Math.min(stage.width - vw, actor.x + lead - vw * 0.44));
      camX += (targetCam - camX) * (1 - Math.exp(-6.5 * dt));

      // ===== RENDER COHESIVE PAINTERLY PIXEL-ART WORLD =====
      ctx.save();
      ctx.scale(scale, scale);
      ctx.imageSmoothingEnabled = false;

      // Sky base
      const sky = ctx.createLinearGradient(0, 0, 0, 720);
      sky.addColorStop(0, stage.skyTop);
      sky.addColorStop(0.55, stage.skyMid);
      sky.addColorStop(1, stage.skyHorizon);
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, vw, 720);

      // Single seamless panoramic backdrop pan (ONE golden sunrise & ONE lighthouse — zero mirror seam!)
      const activeBg = stage.id === 'cafe' ? cafeBg : bridgeBg;
      if (activeBg) {
        const scrollSpan = Math.max(1, stage.width - vw);
        const scrollFrac = Math.max(0, Math.min(1, camX / scrollSpan));
        const extraPan = 320;
        const drawW = Math.max(vw + extraPan, 1280 + extraPan);
        const drawH = 720;
        const maxOffset = Math.max(0, drawW - vw);
        const bgX = -Math.round(scrollFrac * maxOffset);
        ctx.drawImage(activeBg, bgX, 0, drawW, drawH);
      }

      // Soft warm atmospheric haze harmonizing background & foreground gameplay readability
      const haze = ctx.createLinearGradient(0, 320, 0, 560);
      haze.addColorStop(0, 'rgba(248, 224, 178, 0)');
      haze.addColorStop(1, stage.id === 'cafe' ? 'rgba(24, 18, 16, 0.28)' : 'rgba(18, 22, 34, 0.30)');
      ctx.fillStyle = haze;
      ctx.fillRect(0, 320, vw, 240);

      // Gentle diagonal golden sunbeams
      for (let i = 0; i < 2; i++) {
        const sx = vw * (0.28 + i * 0.42) + Math.sin(time * 0.32 + i * 2) * 20;
        const beam = ctx.createLinearGradient(sx, 0, sx + 120, 620);
        beam.addColorStop(0, stage.id === 'cafe' ? 'rgba(255, 236, 186, 0.10)' : 'rgba(255, 214, 152, 0.08)');
        beam.addColorStop(1, 'rgba(255, 236, 186, 0)');
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.moveTo(sx, 0);
        ctx.lineTo(sx + 110, 0);
        ctx.lineTo(sx + 250, 680);
        ctx.lineTo(sx + 90, 680);
        ctx.closePath();
        ctx.fill();
      }

      // ===== WORLD SPACE =====
      ctx.save();
      ctx.translate(-Math.round(camX), 0);

      // Bridge ornate coastal wrought-iron lanterns anchored to the exact deck surface beneath each x
      const torchFrames = pack.torchFrames;
      const lanternSprite = ambientFrames[3];
      if (stage.id === 'bridge') {
        for (let lx = 260; lx < stage.width - 200; lx += 280) {
          const deck = stage.platforms.find(
            (pl) => pl.kind === 'bridge' && lx >= pl.x + 12 && lx <= pl.x + pl.w - 12
          );
          if (!deck) continue;
          const baseY = deck.y;
          const poleTopY = baseY - 68;
          const lit = litLamps.has(lx);
          const flick = 0.92 + Math.sin(time * 7.5 + lx) * 0.08;
          if (lit) {
            const lg = ctx.createRadialGradient(lx + 4, poleTopY - 18, 4, lx + 4, poleTopY - 18, 108 * flick);
            lg.addColorStop(0, 'rgba(255, 224, 142, 0.56)');
            lg.addColorStop(0.45, 'rgba(255, 192, 98, 0.16)');
            lg.addColorStop(1, 'rgba(255, 210, 128, 0)');
            ctx.fillStyle = lg;
            ctx.beginPath();
            ctx.arc(lx + 4, poleTopY - 18, 108 * flick, 0, Math.PI * 2);
            ctx.fill();
          }

          // Ornate wrought-iron lamppost pedestal & pole
          ctx.fillStyle = '#1b1f27';
          ctx.fillRect(lx - 5, baseY - 7, 16, 7);
          ctx.fillRect(lx - 2, baseY - 16, 10, 9);
          ctx.fillRect(lx + 1, poleTopY, 4, baseY - 16 - poleTopY);
          ctx.fillStyle = '#363f50';
          ctx.fillRect(lx - 3, poleTopY + 12, 12, 3);
          ctx.fillRect(lx - 4, poleTopY, 14, 3);

          if (lanternSprite) {
            const lh = 44;
            const lw = Math.round(lanternSprite.width * (lh / lanternSprite.height));
            ctx.save();
            if (!lit) {
              ctx.globalAlpha = 0.58;
              ctx.filter = 'brightness(0.48) saturate(0.3)';
            }
            ctx.drawImage(
              lanternSprite,
              Math.round(lx + 3 - lw / 2),
              Math.round(poleTopY + 2 - lh),
              lw,
              lh
            );
            ctx.restore();
            // Add delicate animated torch flame overlay from Part I when lit for shared world cohesion
            if (lit && torchFrames && torchFrames.length > 0) {
              const tf = torchFrames[Math.floor(time * 9 + lx * 0.05) % torchFrames.length];
              if (tf && tf.h > 8) {
                ctx.save();
                ctx.globalAlpha = 0.28 * flick;
                ctx.drawImage(tf.canvas, lx - 5, poleTopY - 32, 16, 22);
                ctx.restore();
              }
            }
          } else {
            // Fallback lantern housing
            ctx.fillStyle = '#1b1f27';
            ctx.fillRect(lx - 6, poleTopY - 21, 18, 3);
            ctx.fillRect(lx - 3, poleTopY - 24, 12, 3);
            ctx.fillRect(lx + 2, poleTopY - 28, 2, 4);
            ctx.fillRect(lx - 5, poleTopY - 8, 16, 2);
            ctx.fillStyle = lit ? '#ffeaad' : 'rgba(196, 162, 112, 0.36)';
            ctx.fillRect(lx - 4, poleTopY - 18, 14, 10);
            ctx.fillStyle = '#1b1f27';
            ctx.fillRect(lx + 2, poleTopY - 18, 2, 10);
          }
        }
      }

      // Crafted platforms
      for (const pl of stage.platforms) {
        drawStonePlatform(ctx, pl.x, pl.y, pl.w, pl.h, pl.kind, pl.y < 460);
      }

      // Ladders
      for (const l of stage.ladders) {
        drawLadder(
          ctx,
          {
            id: `wb_l_${l.x}`,
            x: l.x,
            w: 36,
            topY: l.topY,
            bottomY: l.bottomY,
            style: stage.id === 'cafe' ? 'wood' : 'iron',
          },
          time
        );
      }

      // Ornate keepsakes with real generated pixel-art icons
      for (const k of stage.keepsakes) {
        const done = progress.collectedKeepsakes.includes(k.id);
        const bob = Math.sin(time * 2.8 + k.x * 0.02) * 3;
        const pulse = 0.5 + Math.sin(time * 3.4 + k.x) * 0.5;
        if (!done) {
          const kg = ctx.createRadialGradient(k.x, k.y - 28, 3, k.x, k.y - 28, 42 + pulse * 8);
          kg.addColorStop(0, 'rgba(255, 224, 144, 0.45)');
          kg.addColorStop(1, 'rgba(255, 224, 144, 0)');
          ctx.fillStyle = kg;
          ctx.beginPath();
          ctx.arc(k.x, k.y - 28, 50, 0, Math.PI * 2);
          ctx.fill();
        }
        // Small carved antique plinth beneath keepsake
        ctx.fillStyle = '#2d2219';
        ctx.fillRect(k.x - 14, k.y - 10, 28, 10);
        ctx.fillStyle = '#a8844c';
        ctx.fillRect(k.x - 16, k.y - 12, 32, 3);

        const iconIdx = KEEPSAKE_INDEX[k.kind];
        const sprite = keepsakeFrames[iconIdx];
        if (sprite) {
          const size = 34;
          const aspect = sprite.width / Math.max(1, sprite.height);
          const dw = aspect >= 1 ? size : Math.round(size * aspect);
          const dh = aspect >= 1 ? Math.round(size / aspect) : size;
          ctx.save();
          if (done) ctx.globalAlpha = 0.48;
          ctx.drawImage(sprite, Math.round(k.x - dw / 2), Math.round(k.y - 16 - dh + bob), dw, dh);
          ctx.restore();
        } else {
          ctx.fillStyle = done ? '#7c828c' : '#f5d282';
          ctx.fillRect(k.x - 9, k.y - 28 + bob, 18, 14);
        }
      }

      // Friend NPC (Youssef) in Café — full-body 9-frame pixel-art motion sheet + pixel-art bistro table!
      if (stage.npc) {
        const nx = stage.npc.x;
        const ny = stage.npc.y;
        const distX = Math.abs(actor.x + actor.w / 2 - nx);
        const playerNear = distX < 120;
        const playerApproaching = distX >= 120 && distX < 280;
        const facingLeft = actor.x + actor.w / 2 < nx;
        const allCafeCollected = stage.keepsakes.every((k) =>
          progress.collectedKeepsakes.includes(k.id)
        );

        let frameIdx = 0;
        if (dialogueRef.current) {
          // Animated expressive conversation cycle: laugh (6), nod (7), point (8), coffee (4)
          const cycle = [6, 7, 4, 6, 8, 7];
          frameIdx = cycle[Math.floor(time * 0.95) % cycle.length];
        } else if (allCafeCollected && playerNear) {
          // Proudly points east toward the coastal bridge
          frameIdx = Math.floor(time * 0.75) % 3 === 0 ? 6 : 8;
        } else if (playerApproaching) {
          // Waves cheerfully as Karim walks into sight
          frameIdx = Math.floor(time * 4.5) % 2 === 0 ? 2 : 3;
        } else if (playerNear) {
          // Warm smile, coffee hold, gentle nod
          const nearCycle = [6, 4, 5, 4, 0, 1];
          frameIdx = nearCycle[Math.floor(time * 0.8) % nearCycle.length];
        } else {
          // Calm ambient breathing/coffee-sipping/scarf-sway loop
          const idleCycle = [0, 1, 0, 4, 4, 5, 4, 1];
          frameIdx = idleCycle[Math.floor(time * 0.7) % idleCycle.length];
        }

        const yf = youssefFrames[frameIdx] ?? youssefFrames[0];

        // Soft warm contact shadow under Youssef
        ctx.fillStyle = 'rgba(0,0,0,0.42)';
        ctx.beginPath();
        ctx.ellipse(nx, ny + 2, 26, 6, 0, 0, Math.PI * 2);
        ctx.fill();

        if (yf) {
          const drawH = 74;
          const drawW = Math.round(yf.width * (drawH / yf.height));
          const breathe = 1 + Math.sin(time * 2.2) * 0.012;
          ctx.save();
          ctx.translate(nx, ny + 2);
          ctx.scale(facingLeft ? -1 : 1, breathe);
          ctx.drawImage(yf, -Math.round(drawW / 2), -drawH, drawW, drawH);
          ctx.restore();

          // Small subtle name tag when Karim steps close
          if (playerNear && !dialogueRef.current) {
            ctx.font = '600 11px serif';
            ctx.textAlign = 'center';
            ctx.fillStyle = '#f5e4bc';
            ctx.fillText(isAr ? stage.npc.nameAr : stage.npc.nameEn, nx, ny - drawH - 10);
          }
        }

        // Pixel-art wooden café bistro table positioned cleanly on Youssef's right side so both steaming cups stay framed
        const tx = nx + 56;
        const tableSprite = ambientFrames[2];
        if (tableSprite) {
          const th = 52;
          const tw = Math.round(tableSprite.width * (th / tableSprite.height));
          ctx.fillStyle = 'rgba(0,0,0,0.34)';
          ctx.beginPath();
          ctx.ellipse(tx, ny + 2, Math.round(tw * 0.42), 5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.drawImage(tableSprite, Math.round(tx - tw / 2), Math.round(ny + 2 - th), tw, th);
          // Delicate animated steam wisps drifting up from both cups
          const s1 = Math.sin(time * 3.1) * 2;
          const s2 = Math.sin(time * 2.6 + 1.4) * 2;
          ctx.fillStyle = 'rgba(255, 248, 232, 0.36)';
          ctx.fillRect(Math.round(tx - 10 + s1), Math.round(ny - th - 6 - ((time * 12) % 8)), 2, 5);
          ctx.fillRect(Math.round(tx + 9 + s2), Math.round(ny - th - 5 - (((time + 0.5) * 12) % 8)), 2, 5);
        } else {
          ctx.fillStyle = '#3b2619';
          ctx.fillRect(tx - 18, ny - 30, 36, 5);
          ctx.fillStyle = '#25170e';
          ctx.fillRect(tx - 2, ny - 25, 4, 25);
          ctx.fillRect(tx - 10, ny - 3, 20, 3);
        }
      }

      // Unified T4 themed exit doorway (reusing doorsAct2 dawn rooftop arch!)
      const ex = stage.exitX;
      const ey = stage.exitY;
      const openAmt = exitingTo ? Math.min(1, exitOpenTimer / 0.45) : 0;
      const eg = ctx.createRadialGradient(ex + 36, ey + 64, 8, ex + 36, ey + 64, 128 + openAmt * 55);
      eg.addColorStop(0, `rgba(255, 240, 198, ${0.42 + openAmt * 0.45})`);
      eg.addColorStop(1, 'rgba(255, 240, 198, 0)');
      ctx.fillStyle = eg;
      ctx.beginPath();
      ctx.arc(ex + 36, ey + 64, 128 + openAmt * 55, 0, Math.PI * 2);
      ctx.fill();

      const doorFrame = pack.doorsAct2[stage.id === 'cafe' ? 2 : 3] ?? pack.doorsAct2[2];
      if (doorFrame && doorFrame.h > 8) {
        const targetH = 148;
        const dw = Math.round(doorFrame.w * (targetH / doorFrame.h));
        ctx.drawImage(doorFrame.canvas, Math.round(ex + 36 - dw / 2), ey + 128 - targetH, dw, targetH);
      } else {
        ctx.fillStyle = '#3f2e22';
        ctx.fillRect(ex - 8, ey - 8, 88, 136);
        ctx.fillStyle = '#fff3cf';
        ctx.fillRect(ex, ey, 72, 128);
      }

      // Soft contact shadow directly under Karim
      ctx.fillStyle = 'rgba(0,0,0,0.42)';
      ctx.beginPath();
      ctx.ellipse(actor.x + actor.w / 2, actor.y + actor.h + 2, 16 * actor.scaleX, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      // Unified T1 Hero (Karim) with shared squash-and-stretch + calm idle breathing!
      const heroIdleBreath =
        playerAnim.name === 'idle' ? 1 + Math.sin(time * 2.4) * 0.015 : 1;
      ctx.save();
      ctx.translate(actor.x + actor.w / 2, actor.y + actor.h);
      ctx.scale(actor.scaleX, actor.scaleY * heroIdleBreath);
      drawHero(
        ctx,
        -actor.w / 2,
        -actor.h,
        actor.w,
        actor.h,
        actor.facing,
        playerAnim,
        time,
        false,
        1,
        1,
        'ashen_blade'
      );
      ctx.restore();

      // Jump/landing/lamp dust particles
      for (const p of dust) {
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      }
      ctx.globalAlpha = 1;

      ctx.restore();

      // Sunlit drifting motes + real animated flapping coastal seagull sprites over open sea sky
      const gullUp = ambientFrames[0];
      const gullDown = ambientFrames[1];
      const gullCount = stage.id === 'bridge' ? 5 : 0;
      for (let i = 0; i < 16; i++) {
        const mx = ((i * 170 + time * (18 + (i % 3) * 9)) % (vw + 90)) - 45;
        const my =
          i < gullCount
            ? 68 + i * 36 + Math.sin(time * 1.5 + i * 1.8) * 14
            : 70 + ((i * 53) % 420) + Math.sin(time * 1.4 + i) * 14;
        if (i < gullCount) {
          const gf = Math.floor(time * 4.2 + i * 1.3) % 2 === 0 ? gullUp : gullDown;
          if (gf) {
            const gh = stage.id === 'bridge' ? 22 + (i % 2) * 8 : 16;
            const gw = Math.round(gf.width * (gh / gf.height));
            ctx.save();
            ctx.globalAlpha = stage.id === 'bridge' ? 0.92 : 0.72;
            ctx.drawImage(gf, Math.round(mx - gw / 2), Math.round(my - gh / 2), gw, gh);
            ctx.restore();
          } else {
            const wing = Math.sin(time * 7 + i * 2) * 4;
            ctx.strokeStyle = 'rgba(30, 34, 48, 0.55)';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(mx - 7, my + wing);
            ctx.quadraticCurveTo(mx - 2, my - 3, mx, my);
            ctx.quadraticCurveTo(mx + 2, my - 3, mx + 7, my + wing);
            ctx.stroke();
          }
        } else {
          ctx.fillStyle = 'rgba(255, 242, 206, 0.52)';
          ctx.fillRect(Math.round(mx), Math.round(my), 2, 2);
        }
      }

      // Subtle atmospheric vignette matching Part I & Museum
      const vig = ctx.createRadialGradient(vw / 2, 360, 290, vw / 2, 360, Math.max(vw, 720) * 0.72);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(6, 8, 14, 0.42)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, vw, 720);

      // Smooth fade-out during doorway step-through
      if (exitingTo) {
        const fadeA = Math.min(1, Math.max(0, (exitOpenTimer - 0.25) / 0.45));
        ctx.fillStyle = `rgba(12, 10, 10, ${fadeA})`;
        ctx.fillRect(0, 0, vw, 720);
      }

      ctx.restore();
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('resize', resize);
    };
  }, [isAr]);

  const stage = WAY_BACK_STAGES[stageId];
  const collectedCount = collectedIds.length;

  return (
    <div className="fixed inset-0 z-40 bg-[#0b0d13] select-none overflow-hidden" dir={isAr ? 'rtl' : 'ltr'}>
      <canvas ref={canvasRef} data-testid="wayback-canvas" className="block w-full h-full game-canvas-pixel" />

      {/* Unified Gothic HUD matching Part I & Memory Museum (zero backdrop-blur over Canvas2D) */}
      <div className="pointer-events-none fixed inset-x-0 top-0 flex items-start justify-between gap-3 px-4 sm:px-6 py-4">
        <div className="border border-[#c9b99b]/35 bg-[#0e1016]/88 px-4 py-2 text-[#f0e6d2] shadow-lg">
          <div className="text-[10px] tracking-[0.22em] text-[#c9b99b]">
            {isAr ? 'الفصل الثاني · طريق العودة' : 'Part II · The Way Back'}
          </div>
          <div className="font-display-auto text-base font-semibold">
            {isAr ? stage.titleAr : stage.titleEn}
          </div>
        </div>

        {/* Compact Stage Progress Bar (matches Part I GameHud!) */}
        <div className="hidden md:flex flex-col items-center pt-2 shrink-0">
          <div
            data-testid="wayback-stage-bar"
            dir="ltr"
            className="relative w-48 lg:w-60 h-2 bg-[#090b10]/78 border border-[#c9b99b]/32"
          >
            {stage.keepsakes.map((k) => {
              const done = collectedIds.includes(k.id);
              return (
                <span
                  key={k.id}
                  className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-[1px]"
                  style={{
                    left: `${(k.x / stage.width) * 100}%`,
                    width: done ? 3 : 5,
                    height: done ? 3 : 5,
                    backgroundColor: done ? 'rgba(242,201,107,0.3)' : '#f2c96b',
                  }}
                />
              );
            })}
            {stage.npc && (
              <span
                className="absolute -top-0.5 -bottom-0.5 w-[3px] -translate-x-1/2 bg-[#9ec4e6]"
                style={{ left: `${(stage.npc.x / stage.width) * 100}%` }}
              />
            )}
            <span
              className="absolute -top-1 -bottom-1 w-[3px] -translate-x-1/2 bg-[#e0c27d]"
              style={{ left: `${(stage.exitX / stage.width) * 100}%` }}
            />
            <span
              className="absolute top-1/2 w-2.5 h-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-[#f7f3ea] border border-[#0b0e14]"
              style={{ left: `${Math.max(1, Math.min(99, playerMapPct))}%` }}
            />
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <span className="text-xs font-mono tabular-nums text-[#e6d5b2] px-2.5 py-1.5 border border-[#c9b99b]/28 bg-[#0e1016]/85">
            {isAr ? `التذكارات ${collectedCount}/6` : `Keepsakes ${collectedCount}/6`}
          </span>
          <button
            type="button"
            onClick={() => setStageId(stageId === 'cafe' ? 'bridge' : 'cafe')}
            className="border border-[#c9b99b]/35 bg-[#0e1016]/88 hover:bg-[#1e1a15] px-3 py-1.5 text-xs text-[#f0e6d2] cursor-pointer transition-colors"
          >
            {stageId === 'cafe' ? (isAr ? 'الجسر ←' : 'Bridge →') : isAr ? 'المقهى' : 'Café'}
          </button>
          <button
            type="button"
            onClick={onEnterMuseumPreview}
            className="border border-[#d6b97c]/55 bg-[#2a2114]/92 hover:bg-[#3a2d1b] px-3 py-1.5 text-xs font-medium text-[#fff0c8] cursor-pointer transition-colors"
          >
            {isAr ? 'متحف الذكريات' : 'Memory Museum'}
          </button>
          {onToggleMute && (
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? ui.soundUnmuteLabel : ui.soundMuteLabel}
              className="border border-[#c9b99b]/35 bg-[#0e1016]/88 hover:bg-[#1e1a15] p-1.5 text-[#f0e6d2] cursor-pointer transition-colors"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          )}
          <button
            type="button"
            onClick={onExitToTitle}
            className="border border-[#d6cfc2]/25 bg-[#0e1016]/88 hover:bg-[#191c24] px-3 py-1.5 text-xs text-[#dcd7cd] cursor-pointer transition-colors"
          >
            {isAr ? 'القائمة' : 'Menu'}
          </button>
        </div>
      </div>

      {/* Transient gothic stage title banner */}
      <div
        className="pointer-events-none fixed inset-x-0 top-20 flex justify-center transition-opacity duration-700"
        style={{ opacity: bannerAlpha }}
      >
        <div className="border border-[#c9b99b]/28 bg-[#0b0d12]/78 px-7 py-2.5 text-center">
          <div className="font-display-auto text-2xl text-[#f4ecdc]">
            {isAr ? stage.titleAr : stage.titleEn}
          </div>
          <div className="text-xs text-[#c9bfa9] mt-1">
            {isAr ? stage.subtitleAr : stage.subtitleEn}
          </div>
        </div>
      </div>

      {/* Contextual prompt */}
      {prompt && !keepsakePopup && !dialogueState && (
        <div className="pointer-events-none fixed inset-x-0 bottom-12 flex justify-center">
          <button
            type="button"
            onClick={() => interactCbRef.current?.()}
            className="pointer-events-auto border border-[#d6b97c]/55 bg-[#0e1016]/90 hover:bg-[#231d15] px-5 py-2 text-sm text-[#f4e4c1] shadow-lg cursor-pointer transition-colors"
          >
            {prompt}
          </button>
        </div>
      )}

      {/* Gothic Keepsake lore popup */}
      {keepsakePopup && (
        <div
          className="fixed inset-0 flex items-center justify-center bg-black/62 p-4"
          onClick={() => setKeepsakePopup(null)}
        >
          <div
            className="max-w-md w-full soul-frame p-6 text-[#f0e6d2]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-[11px] tracking-[0.2em] text-[#d6b97c] mb-1">
              {isAr ? 'تذكار' : 'Keepsake'}
            </div>
            <h3 className="font-display-auto text-xl font-semibold mb-3">
              {isAr ? keepsakePopup.titleAr : keepsakePopup.titleEn}
            </h3>
            <p className="text-sm leading-relaxed text-[#cfc6b6] mb-5">
              {isAr ? keepsakePopup.textAr : keepsakePopup.textEn}
            </p>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setKeepsakePopup(null)}
                className="border border-[#d6b97c]/55 bg-[#2a2217] hover:bg-[#3a2e1f] px-5 py-1.5 text-sm text-[#f4e4c1] cursor-pointer transition-colors"
              >
                {isAr ? 'إغلاق' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Unified Ornate Gothic Dialogue Box matching Part I & Season 2 */}
      {dialogueState && (() => {
        const isKarim = dialogueState.speaker === (isAr ? 'كريم' : 'Karim');
        const pack = getSpritePack();
        const portrait = isKarim ? pack.heroPortraitUrl : undefined;
        const accent = isKarim ? '#e6dfc8' : '#d6b97c';
        const handleAdvance = () => {
          const cur = dialogueState;
          const st = WAY_BACK_STAGES[stageId];
          if (!st.npc) return setDialogueState(null);
          const nextIdx = cur.idx + 1;
          if (nextIdx >= cur.lines.length) {
            setDialogueState(null);
          } else {
            const ln = cur.lines[nextIdx];
            sfxCbRef.current?.('dialogue');
            setDialogueState({
              speaker:
                ln.speaker === 'friend'
                  ? isAr
                    ? st.npc.nameAr
                    : st.npc.nameEn
                  : isAr
                  ? 'كريم'
                  : 'Karim',
              text: isAr ? ln.ar : ln.en,
              idx: nextIdx,
              lines: cur.lines,
            });
          }
        };
        return (
          <div className="fixed inset-x-0 bottom-8 flex justify-center px-4 pointer-events-none">
            <UnifiedDialogueBox
              speaker={dialogueState.speaker}
              speakerColor={accent}
              portraitSpeakerId={isKarim ? 'karim' : 'youssef'}
              portraitUrl={portrait}
              text={dialogueState.text}
              complete
              lang={settings.language}
              pageLabel={`${dialogueState.idx + 1} / ${dialogueState.lines.length}`}
              onAdvance={handleAdvance}
              testId="wayback-dialogue-box"
            />
          </div>
        );
      })()}

      {/* Controls hint */}
      <div className="pointer-events-none fixed bottom-3 inset-x-0 text-center text-[11px] text-[#d8ccb4]/78">
        {isAr
          ? 'A/D الحركة · Shift الجري · W/S السلالم · Space القفز · E التفاعل'
          : 'A/D Move · Shift Run · W/S Ladders · Space Jump · E Interact'}
      </div>

      {/* Reusable touch controls for phones & tablets */}
      <MobileControls
        hud={
          {
            mode: keepsakePopup || dialogueState ? 'paused' : 'playing',
            areaId: 'prologue',
            areaIndex: stage.index,
            hp: 100,
            maxHp: 100,
            ghostHp: 100,
            soul: 0,
            maxSoul: 100,
            objectiveKey: 'objectiveFindSoul',
            areaBannerText: null,
            areaBannerSub: null,
            areaBannerAlpha: 0,
            promptHint: prompt ? { text: prompt, key: 'E' } : null,
            boss: null,
            dialogue: null,
            cutscene: null,
            memoryPopup: null,
            chestPopup: null,
            collectedMemories: [],
            defeatedBosses: [],
            playtimeSeconds: 0,
            progressPercent: 0,
            damageTaken: 0,
            enemiesDefeated: 0,
            introPhase: null,
            endingPhase: null,
            canContinue: false,
            deathReasonKey: 'deathSlain',
            toastText: null,
            soulPulseCooldown: 0,
            dashCooldown: 1,
            unlockedWeapons: ['ashen_blade'],
            activeWeaponId: 'ashen_blade',
            activePuzzleStatus: null,
            controllerConnected: false,
            isPlayStationController: false,
            soulsCollected: 0,
            lanternBonusDamage: 0,
            canMend: false,
            openedChests: [],
            encounteredEnemies: [],
            defeatedEnemyCounts: {},
          } as HudSnapshot
        }
        lang={settings.language}
        setting={settings.showTouchControls ?? 'auto'}
        layout={settings.touchLayout}
        onMove={(dir, down, up) => {
          virtualMoveRef.current = { dir, down, up: Boolean(up) };
        }}
        onAction={(action) => {
          if (action === 'jump') {
            virtualJumpRef.current = true;
            virtualJumpHeldRef.current = true;
          }
          if (action === 'interact') interactCbRef.current?.();
        }}
        onReleaseJump={() => {
          virtualJumpHeldRef.current = false;
        }}
      />
    </div>
  );
};

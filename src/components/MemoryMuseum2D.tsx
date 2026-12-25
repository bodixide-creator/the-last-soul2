import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Award, Music, Volume2, VolumeX, X } from 'lucide-react';
import { UI_STRINGS } from '../game/localization';
import { SOUNDTRACK_SCORES, type MusicThemeId } from '../game/soundtrack';
import { getSpritePack } from '../game/spriteImages';
import { drawHero } from '../game/sprites';
import { loadAllSaveSlots } from '../game/storage';
import {
  DEFAULT_FEEL_CONFIG,
  createFeelActor,
  finalizeFeelStep,
  stepHorizontalAndJump,
} from '../game/systems/characterFeel';
import { SharedGamepadPoller } from '../game/systems/gamepad';
import { evaluateAchievements } from '../game/systems/achievements';
import { ALL_CHESTS } from '../game/systems/chests';
import { BESTIARY_ENTRIES } from '../game/systems/bestiary';
import { MUSIC_METADATA, computeThemeLoopSeconds } from '../game/systems/musicMeta';
import { loadWayBackProgress } from '../game/wayBack/data';
import {
  MUSEUM_EXHIBITS,
  MUSEUM_FLOOR_Y,
  MUSEUM_GALLERY_BG,
  MUSEUM_WIDTH_2D,
  getMasteredExhibitIds,
  type MuseumExhibit,
} from '../game/wayBack/museumData';
import type { GameSettings, HudSnapshot, PlayerAnimState } from '../game/types';
import { MobileControls } from './MobileControls';
import type { ExternalSfxKind } from './WayBackView';

interface MemoryMuseum2DProps {
  settings: GameSettings;
  muted?: boolean;
  onToggleMute?: () => void;
  onPlaySfx?: (kind: ExternalSfxKind) => void;
  onSelectTrack?: (theme: MusicThemeId) => void;
  onBackToWayBack: () => void;
  onExitToTitle: () => void;
}

const TORCH_XS = [138, 458, 800, 1126, 1434, 1760, 2102, 2422];
const FRAME_W = 192;
const FRAME_H = 118;
const FRAME_TOP_Y = 264;

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawOrnateFrame(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  art: HTMLImageElement | null,
  isNear: boolean,
  isMastered: boolean,
  time: number,
  accentHex: string
) {
  const pulse = 0.5 + Math.sin(time * 3.2) * 0.5;

  // Soft wall shadow beneath frame
  ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
  ctx.fillRect(x - 10, y - 6, w + 24, h + 22);

  // Brass picture sconce mounted above frame
  const sx = x + w / 2;
  const sy = y - 24;
  ctx.fillStyle = '#3b2b1e';
  ctx.fillRect(sx - 6, sy - 4, 12, 10);
  ctx.fillStyle = '#9c783c';
  ctx.fillRect(sx - 26, sy + 2, 52, 8);
  ctx.fillStyle = isNear ? '#fff4c8' : '#f2d38a';
  ctx.fillRect(sx - 20, sy + 9, 40, 3);

  // Warm wall light wash spilling onto painting
  const wash = ctx.createRadialGradient(sx, sy + 14, 6, sx, y + h * 0.45, w * 0.92);
  wash.addColorStop(0, isNear ? `rgba(255, 232, 168, ${0.34 + pulse * 0.14})` : 'rgba(255, 224, 152, 0.16)');
  wash.addColorStop(1, 'rgba(255, 224, 152, 0)');
  ctx.fillStyle = wash;
  ctx.fillRect(x - 58, sy, w + 116, h + 96);

  // Outer carved dark walnut border
  ctx.fillStyle = '#2d1e15';
  ctx.fillRect(x - 11, y - 11, w + 22, h + 22);
  // Gilded inner pixel bevel
  ctx.fillStyle = isNear ? '#e5be6d' : '#ab8644';
  ctx.fillRect(x - 7, y - 7, w + 14, h + 14);
  ctx.fillStyle = '#4e3522';
  ctx.fillRect(x - 4, y - 4, w + 8, h + 8);
  // Dark museum mat
  ctx.fillStyle = '#141114';
  ctx.fillRect(x - 2, y - 2, w + 4, h + 4);

  // Corner brass rosettes (pixel-crisp)
  ctx.fillStyle = '#d9b366';
  ctx.fillRect(x - 10, y - 10, 5, 5);
  ctx.fillRect(x + w + 5, y - 10, 5, 5);
  ctx.fillRect(x - 10, y + h + 5, 5, 5);
  ctx.fillRect(x + w + 5, y + h + 5, 5, 5);

  // Authentic painted scene from The Last Soul
  if (art) {
    ctx.drawImage(art, x, y, w, h);
    // Subtle dark museum glass vignette
    const vig = ctx.createRadialGradient(x + w / 2, y + h / 2, h * 0.25, x + w / 2, y + h / 2, w * 0.62);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(10, 8, 12, 0.36)');
    ctx.fillStyle = vig;
    ctx.fillRect(x, y, w, h);
  } else {
    ctx.fillStyle = '#1d1f29';
    ctx.fillRect(x, y, w, h);
  }

  // Highlight border & small brass nameplate underneath
  if (isNear) {
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 8, y - 8, w + 16, h + 16);
  }
  ctx.fillStyle = '#2d2016';
  ctx.fillRect(sx - 34, y + h + 16, 68, 14);
  ctx.fillStyle = isNear ? '#e8c474' : '#9c7d42';
  ctx.fillRect(sx - 31, y + h + 18, 62, 10);
  ctx.fillStyle = '#332418';
  ctx.fillRect(sx - 24, y + h + 22, 48, 2);

  // Glowing golden "Mastered" wax/brass seal earned from real campaign saves
  if (isMastered) {
    const sealX = x + w - 8;
    const sealY = y + h - 8;
    const sGlow = ctx.createRadialGradient(sealX, sealY, 2, sealX, sealY, 24 + pulse * 6);
    sGlow.addColorStop(0, `rgba(255, 224, 128, ${0.72 + pulse * 0.2})`);
    sGlow.addColorStop(1, 'rgba(255, 198, 92, 0)');
    ctx.fillStyle = sGlow;
    ctx.beginPath();
    ctx.arc(sealX, sealY, 30, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#5c3c12';
    ctx.beginPath();
    ctx.arc(sealX, sealY, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2c96b';
    ctx.beginPath();
    ctx.arc(sealX, sealY, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff5cf';
    ctx.fillRect(sealX - 1, sealY - 4, 2, 8);
    ctx.fillRect(sealX - 4, sealY - 1, 8, 2);
  }

  // Subtle floor marker light beneath painting when Karim is close
  if (isNear) {
    const fm = ctx.createRadialGradient(sx, MUSEUM_FLOOR_Y + 6, 4, sx, MUSEUM_FLOOR_Y + 6, 72);
    fm.addColorStop(0, `rgba(255, 224, 152, ${0.28 + pulse * 0.14})`);
    fm.addColorStop(1, 'rgba(255, 224, 152, 0)');
    ctx.fillStyle = fm;
    ctx.beginPath();
    ctx.ellipse(sx, MUSEUM_FLOOR_Y + 6, 72, 18, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

export const MemoryMuseum2D: React.FC<MemoryMuseum2DProps> = ({
  settings,
  muted = false,
  onToggleMute,
  onPlaySfx,
  onSelectTrack,
  onBackToWayBack,
  onExitToTitle,
}) => {
  const ui = UI_STRINGS[settings.language];
  const isAr = settings.language === 'ar';
  const saves = useMemo(() => loadAllSaveSlots(), []);
  const wayBackProg = useMemo(() => loadWayBackProgress(), []);
  const masteredIds = useMemo(() => getMasteredExhibitIds(saves), [saves]);
  const chronicleStats = useMemo(() => {
    const bosses = new Set<string>();
    const chests = new Set<string>();
    const bestiary = new Set<string>();
    for (const s of saves) {
      if (!s) continue;
      for (const b of s.defeatedBosses ?? []) {
        bosses.add(b);
        bestiary.add(b);
      }
      for (const c of s.openedChests ?? []) chests.add(c);
      for (const e of s.encounteredEnemies ?? []) bestiary.add(e);
    }
    const ach = evaluateAchievements(saves, wayBackProg);
    return {
      bosses: bosses.size,
      chests: chests.size,
      bestiary: bestiary.size,
      keepsakes: wayBackProg.collectedKeepsakes.length,
      achievements: ach.filter((a) => a.unlocked).length,
      totalAchievements: ach.length,
    };
  }, [saves, wayBackProg]);
  const masteredRef = useRef(masteredIds);
  masteredRef.current = masteredIds;
  const sfxRef = useRef(onPlaySfx);
  sfxRef.current = onPlaySfx;
  const backCbRef = useRef(onBackToWayBack);
  backCbRef.current = onBackToWayBack;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [activeExhibit, setActiveExhibit] = useState<MuseumExhibit | null>(null);
  const [nearestExhibit, setNearestExhibit] = useState<MuseumExhibit | null>(null);
  const [nearChronicle, setNearChronicle] = useState(false);
  const [chronicleOpen, setChronicleOpen] = useState(false);
  const [nearExitDoor, setNearExitDoor] = useState(false);
  const [bannerAlpha, setBannerAlpha] = useState(1);
  const [jukeboxOpen, setJukeboxOpen] = useState(false);
  const [activeTrackId, setActiveTrackId] = useState<MusicThemeId>('memory_museum');
  const [playerMapPct, setPlayerMapPct] = useState(10);
  const virtualDirRef = useRef<-1 | 0 | 1>(0);
  const virtualJumpRef = useRef(false);
  const virtualJumpHeldRef = useRef(false);
  const jukeboxList = useMemo(() => Object.values(MUSIC_METADATA), []);

  const activeRef = useRef<MuseumExhibit | null>(null);
  activeRef.current = activeExhibit;
  const nearRef = useRef<MuseumExhibit | null>(null);
  nearRef.current = nearestExhibit;
  const chronicleOpenRef = useRef(false);
  chronicleOpenRef.current = chronicleOpen;
  const nearChronicleRef = useRef(false);
  nearChronicleRef.current = nearChronicle;
  const nearExitRef = useRef(false);
  nearExitRef.current = nearExitDoor;
  const walkTargetXRef = useRef<number | null>(null);
  const autoInspectRef = useRef<string | null>(null);
  const lastPctRef = useRef(10);

  useEffect(() => {
    const t = window.setTimeout(() => setBannerAlpha(0), 2800);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Ensure unified T1 hero sheets & animated torches are loaded even if entered straight from Title
    const pack = getSpritePack();

    let bgImg: HTMLImageElement | null = null;
    const artImgs = new Map<string, HTMLImageElement | null>();
    let disposed = false;

    void loadImage(MUSEUM_GALLERY_BG).then((img) => {
      if (!disposed) bgImg = img;
    });
    for (const ex of MUSEUM_EXHIBITS) {
      void loadImage(ex.artSrc).then((img) => {
        if (!disposed) artImgs.set(ex.id, img);
      });
    }

    const player = createFeelActor(256, MUSEUM_FLOOR_Y - 54, 36, 54);
    player.onGround = true;
    let playerAnim: PlayerAnimState = { name: 'idle', frame: 0, timer: 0 };

    let camX = 0;
    let time = 0;
    let lastTs = performance.now();
    let rafId = 0;
    let currentScale = 1;

    const keys = new Set<string>();
    const justPressed = new Set<string>();

    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (!keys.has(e.code)) justPressed.add(e.code);
      keys.add(e.code);
    };
    const onKeyUp = (e: KeyboardEvent) => keys.delete(e.code);
    const onBlur = () => {
      keys.clear();
      justPressed.clear();
      virtualDirRef.current = 0;
      virtualJumpHeldRef.current = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);

    const onPointerDown = (e: PointerEvent) => {
      if (activeRef.current || chronicleOpenRef.current) return;
      const rect = canvas.getBoundingClientRect();
      const worldX = (e.clientX - rect.left) / (currentScale / Math.min(window.devicePixelRatio || 1, 2)) + camX;
      const worldY = (e.clientY - rect.top) / (currentScale / Math.min(window.devicePixelRatio || 1, 2));

      // Click on centerpiece chronicle pedestal
      if (Math.abs(worldX - 1280) < 62 && worldY > MUSEUM_FLOOR_Y - 140) {
        walkTargetXRef.current = 1280;
        autoInspectRef.current = '__chronicle__';
        return;
      }

      // Check direct click on any framed painting
      for (const ex of MUSEUM_EXHIBITS) {
        const fx = ex.x2d - FRAME_W / 2 - 12;
        if (
          worldX >= fx &&
          worldX <= fx + FRAME_W + 24 &&
          worldY >= FRAME_TOP_Y - 24 &&
          worldY <= FRAME_TOP_Y + FRAME_H + 34
        ) {
          walkTargetXRef.current = ex.x2d;
          autoInspectRef.current = ex.id;
          return;
        }
      }
      // Click on floor walks Karim smoothly there
      walkTargetXRef.current = Math.max(80, Math.min(MUSEUM_WIDTH_2D - 80, worldX));
      autoInspectRef.current = null;
    };
    canvas.addEventListener('pointerdown', onPointerDown);

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
    };
    resize();
    window.addEventListener('resize', resize);

    const padPoller = new SharedGamepadPoller();

    const tick = (now: number) => {
      if (disposed) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      time += dt;
      const gp = padPoller.poll(settings.gamepadBindings);

      currentScale = canvas.height / 720;
      const vw = canvas.width / currentScale;

      // Modal controls
      if (activeRef.current || chronicleOpenRef.current) {
        if (
          justPressed.has('Escape') ||
          justPressed.has('KeyE') ||
          justPressed.has('Enter') ||
          justPressed.has('Space') ||
          gp.jumpPressed ||
          gp.interactPressed ||
          gp.pausePressed
        ) {
          sfxRef.current?.('dialogue');
          setActiveExhibit(null);
          setChronicleOpen(false);
        }
        justPressed.clear();
        player.vx = 0;
        playerAnim = { name: 'idle', frame: Math.floor(time * 2) % 4, timer: time };
      } else {
        const moveL = keys.has('KeyA') || keys.has('ArrowLeft') || virtualDirRef.current === -1 || gp.moveDir === -1;
        const moveR = keys.has('KeyD') || keys.has('ArrowRight') || virtualDirRef.current === 1 || gp.moveDir === 1;
        const running = keys.has('ShiftLeft') || keys.has('ShiftRight') || gp.dashHeld;
        let dir = ((moveR ? 1 : 0) - (moveL ? 1 : 0)) as -1 | 0 | 1;
        if (virtualJumpRef.current) {
          justPressed.add('Space');
          virtualJumpRef.current = false;
        }
        const jumpJust = justPressed.has('Space') || gp.jumpPressed;
        const jumpHeld = keys.has('Space') || virtualJumpHeldRef.current || gp.jumpHeld;

        if (dir !== 0) {
          walkTargetXRef.current = null;
          autoInspectRef.current = null;
        } else if (walkTargetXRef.current !== null) {
          const diff = walkTargetXRef.current - (player.x + player.w / 2);
          if (Math.abs(diff) < 16) {
            const inspectId = autoInspectRef.current;
            walkTargetXRef.current = null;
            autoInspectRef.current = null;
            if (inspectId === '__chronicle__') {
              sfxRef.current?.('chime');
              setChronicleOpen(true);
            } else if (inspectId) {
              const found = MUSEUM_EXHIBITS.find((m) => m.id === inspectId);
              if (found) {
                sfxRef.current?.('chime');
                setActiveExhibit(found);
              }
            }
          } else {
            dir = (Math.sign(diff) as -1 | 1);
          }
        }

        const feelCfg = { ...DEFAULT_FEEL_CONFIG, walkSpeed: 215, runSpeed: 315, jumpVel: -460 };
        const jumpRes = stepHorizontalAndJump(
          player,
          { dir, running, jumpJustPressed: jumpJust, jumpHeld },
          dt,
          feelCfg
        );
        if (jumpRes.jumped) sfxRef.current?.('jump');

        const preVy = player.vy;
        player.x = Math.max(44, Math.min(MUSEUM_WIDTH_2D - player.w - 44, player.x + player.vx * dt));
        player.y += player.vy * dt;
        if (player.y + player.h >= MUSEUM_FLOOR_Y) {
          player.y = MUSEUM_FLOOR_Y - player.h;
          player.vy = 0;
          player.onGround = true;
        } else {
          player.onGround = false;
        }
        const fin = finalizeFeelStep(player, preVy, dt, feelCfg);
        if (fin.landed) sfxRef.current?.('land');
        if (fin.footstep) sfxRef.current?.(running ? 'footstepRun' : 'footstep');

        const moving = Math.abs(player.vx) > 20;
        playerAnim = {
          name: !player.onGround
            ? player.vy < 0
              ? 'jump'
              : 'fall'
            : moving
            ? running && Math.abs(player.vx) > 240
              ? 'run'
              : 'walk'
            : 'idle',
          frame: !player.onGround
            ? 0
            : moving
            ? Math.floor(player.animTime * (running ? 11 : 8)) % 8
            : Math.floor(time * 2.2) % 4,
          timer: time,
        };

        const px = player.x + player.w / 2;
        const pct = Math.round((px / MUSEUM_WIDTH_2D) * 100);
        if (pct !== lastPctRef.current) {
          lastPctRef.current = pct;
          setPlayerMapPct(pct);
        }

        // Check left return door (x=96) and centerpiece chronicle pedestal (x=1280)
        const atExit = Math.abs(px - 96) < 68;
        if (atExit !== nearExitRef.current) setNearExitDoor(atExit);
        const atChron = Math.abs(px - 1280) < 76;
        if (atChron !== nearChronicleRef.current) setNearChronicle(atChron);

        // Find nearest exhibit
        let closest: MuseumExhibit | null = null;
        let bestDist = 112;
        for (const ex of MUSEUM_EXHIBITS) {
          const d = Math.abs(px - ex.x2d);
          if (d < bestDist) {
            bestDist = d;
            closest = ex;
          }
        }
        if (closest?.id !== nearRef.current?.id) {
          setNearestExhibit(closest);
        }
        if (justPressed.has('KeyE') || justPressed.has('Enter') || gp.interactPressed) {
          if (atExit) {
            sfxRef.current?.('door');
            backCbRef.current();
          } else if (atChron) {
            sfxRef.current?.('chime');
            setChronicleOpen(true);
          } else if (closest) {
            sfxRef.current?.('chime');
            setActiveExhibit(closest);
          }
        }
        justPressed.clear();
      }

      // Smooth damped camera tracking Karim across the gallery hall
      const maxCam = Math.max(0, MUSEUM_WIDTH_2D - vw);
      const targetCam = Math.max(0, Math.min(maxCam, player.x + player.w / 2 - vw * 0.44));
      camX += (targetCam - camX) * (1 - Math.exp(-6.0 * dt));

      // ===== RENDER 100% COHESIVE 2D PIXEL-ART GALLERY =====
      ctx.save();
      ctx.scale(currentScale, currentScale);
      ctx.imageSmoothingEnabled = false;

      // Deep twilight base behind gallery backdrop
      ctx.fillStyle = '#0c0f16';
      ctx.fillRect(0, 0, vw, 720);

      ctx.save();
      ctx.translate(-Math.round(camX), 0);

      // Seamless 2-panel pixel-art gothic gallery background (cool moonlight left -> warm morning dawn right)
      if (bgImg) {
        const panelW = 1280;
        // First panel: moonlight left -> mid warmth
        ctx.drawImage(bgImg, 0, 0, panelW, 720);
        // Second panel: seamless continuation glowing brightly into dawn
        ctx.save();
        ctx.translate(panelW * 2, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(bgImg, 0, 0, panelW, 720);
        ctx.restore();
        // Smooth center blend seam gradient so the two halves flow like one continuous hall
        const seam = ctx.createLinearGradient(panelW - 180, 0, panelW + 180, 0);
        seam.addColorStop(0, 'rgba(218, 178, 128, 0)');
        seam.addColorStop(0.5, 'rgba(218, 178, 128, 0.24)');
        seam.addColorStop(1, 'rgba(218, 178, 128, 0)');
        ctx.fillStyle = seam;
        ctx.fillRect(panelW - 180, 0, 360, 720);
        // Gentle golden dawn wash warming the eastern end of the gallery
        const dawnWash = ctx.createLinearGradient(1500, 0, MUSEUM_WIDTH_2D, 0);
        dawnWash.addColorStop(0, 'rgba(255, 210, 140, 0)');
        dawnWash.addColorStop(1, 'rgba(255, 210, 140, 0.16)');
        ctx.fillStyle = dawnWash;
        ctx.fillRect(1500, 0, MUSEUM_WIDTH_2D - 1500, 720);
      }

      // Animated pixel-art wall torches on pillars between exhibits (reusing game's torchFrames!)
      const torchFrames = pack.torchFrames;
      for (let i = 0; i < TORCH_XS.length; i++) {
        const tx = TORCH_XS[i];
        const ty = 342;
        const flick = 0.85 + Math.sin(time * 9 + i * 2.1) * 0.12 + Math.cos(time * 15 + i) * 0.05;
        const glow = ctx.createRadialGradient(tx, ty - 16, 4, tx, ty - 16, 118 * flick);
        glow.addColorStop(0, 'rgba(255, 206, 118, 0.34)');
        glow.addColorStop(0.5, 'rgba(232, 142, 62, 0.12)');
        glow.addColorStop(1, 'rgba(232, 142, 62, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(tx, ty - 16, 118 * flick, 0, Math.PI * 2);
        ctx.fill();

        if (torchFrames && torchFrames.length > 0) {
          const tf = torchFrames[Math.floor(time * 9.5 + i * 1.7) % torchFrames.length];
          if (tf && tf.h > 8) {
            const targetH = 62;
            const dw = Math.round(tf.w * (targetH / tf.h));
            ctx.drawImage(tf.canvas, Math.round(tx - dw / 2), Math.round(ty - targetH + 14), dw, targetH);
            continue;
          }
        }
        // Fallback iron sconce bracket & pixel flame while sheet finishes loading
        ctx.fillStyle = '#2c241d';
        ctx.fillRect(tx - 3, ty - 12, 6, 28);
        ctx.fillStyle = '#ffbe55';
        ctx.fillRect(tx - 5, ty - 22, 10, 10);
        ctx.fillStyle = '#fff0b3';
        ctx.fillRect(tx - 3, ty - 20, 6, 6);
      }

      // 6 ornate antique pixel-art frames displaying real scenes from The Last Soul
      for (const ex of MUSEUM_EXHIBITS) {
        drawOrnateFrame(
          ctx,
          Math.round(ex.x2d - FRAME_W / 2),
          FRAME_TOP_Y,
          FRAME_W,
          FRAME_H,
          artImgs.get(ex.id) ?? null,
          nearRef.current?.id === ex.id,
          masteredRef.current.has(ex.id),
          time,
          ex.accentHex
        );
      }

      // Low deep-crimson woven runner carpet along the hardwood floor
      ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
      ctx.fillRect(88, MUSEUM_FLOOR_Y + 12, MUSEUM_WIDTH_2D - 176, 8);
      ctx.fillStyle = '#4f1e26';
      ctx.fillRect(92, MUSEUM_FLOOR_Y - 2, MUSEUM_WIDTH_2D - 184, 15);
      ctx.fillStyle = '#b9934c';
      ctx.fillRect(92, MUSEUM_FLOOR_Y, MUSEUM_WIDTH_2D - 184, 2);
      ctx.fillRect(92, MUSEUM_FLOOR_Y + 9, MUSEUM_WIDTH_2D - 184, 2);

      // Physical return doorway on far left (reusing Part I T4 doorway sprite!)
      const retDoor = pack.doorsAct2[2];
      if (retDoor && retDoor.h > 8) {
        const th = 148;
        const dw = Math.round(retDoor.w * (th / retDoor.h));
        ctx.drawImage(retDoor.canvas, Math.round(96 - dw / 2), MUSEUM_FLOOR_Y - th + 4, dw, th);
      }

      // Centerpiece Illuminated Chronicle Pedestal right at x=1280 bridging the gallery seam!
      const cPulse = 0.5 + Math.sin(time * 2.4) * 0.5;
      const cGlow = ctx.createRadialGradient(1280, MUSEUM_FLOOR_Y - 78, 8, 1280, MUSEUM_FLOOR_Y - 78, 128 + cPulse * 22);
      cGlow.addColorStop(0, `rgba(248, 214, 134, ${nearChronicleRef.current ? 0.56 : 0.36})`);
      cGlow.addColorStop(1, 'rgba(248, 214, 134, 0)');
      ctx.fillStyle = cGlow;
      ctx.beginPath();
      ctx.arc(1280, MUSEUM_FLOOR_Y - 78, 150, 0, Math.PI * 2);
      ctx.fill();

      // Contact shadow & stepped walnut/stone pedestal
      ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
      ctx.beginPath();
      ctx.ellipse(1280, MUSEUM_FLOOR_Y + 3, 38, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#231911';
      ctx.fillRect(1248, MUSEUM_FLOOR_Y - 10, 64, 10);
      ctx.fillStyle = '#362619';
      ctx.fillRect(1258, MUSEUM_FLOOR_Y - 56, 44, 46);
      // Fluted vertical carving highlights
      ctx.fillStyle = '#4e3724';
      ctx.fillRect(1263, MUSEUM_FLOOR_Y - 52, 4, 38);
      ctx.fillRect(1278, MUSEUM_FLOOR_Y - 52, 4, 38);
      ctx.fillRect(1293, MUSEUM_FLOOR_Y - 52, 4, 38);
      // Draped crimson velvet runner with gold fringe
      ctx.fillStyle = '#6c1f24';
      ctx.fillRect(1268, MUSEUM_FLOOR_Y - 56, 24, 32);
      ctx.fillStyle = '#c49d56';
      ctx.fillRect(1268, MUSEUM_FLOOR_Y - 26, 24, 3);
      // Gold cornice lectern top
      ctx.fillStyle = '#c49d56';
      ctx.fillRect(1246, MUSEUM_FLOOR_Y - 62, 68, 7);
      ctx.fillStyle = '#f2d99a';
      ctx.fillRect(1246, MUSEUM_FLOOR_Y - 62, 68, 2);

      // Angled open leather-bound Chronicle folio hovering gently over lectern
      const bookBob = Math.sin(time * 2.5) * 3;
      const by = Math.round(MUSEUM_FLOOR_Y - 94 + bookBob);
      ctx.fillStyle = '#422915';
      ctx.beginPath();
      ctx.moveTo(1254, by + 4);
      ctx.lineTo(1280, by + 8);
      ctx.lineTo(1306, by + 4);
      ctx.lineTo(1308, by + 20);
      ctx.lineTo(1280, by + 24);
      ctx.lineTo(1252, by + 20);
      ctx.closePath();
      ctx.fill();
      // Left & right warm parchment pages
      ctx.fillStyle = '#ead9b5';
      ctx.beginPath();
      ctx.moveTo(1257, by + 6);
      ctx.lineTo(1279, by + 9);
      ctx.lineTo(1279, by + 21);
      ctx.lineTo(1256, by + 18);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#e0cca3';
      ctx.beginPath();
      ctx.moveTo(1281, by + 9);
      ctx.lineTo(1303, by + 6);
      ctx.lineTo(1304, by + 18);
      ctx.lineTo(1281, by + 21);
      ctx.closePath();
      ctx.fill();
      // Subtle inked script lines & gold center spine
      ctx.fillStyle = 'rgba(72, 48, 28, 0.55)';
      for (let li = 0; li < 3; li++) {
        ctx.fillRect(1261, by + 10 + li * 3, 14, 1);
        ctx.fillRect(1285, by + 10 + li * 3, 14, 1);
      }
      ctx.fillStyle = '#b98d44';
      ctx.fillRect(1279, by + 9, 2, 13);

      // Soft contact shadow directly under Karim
      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.beginPath();
      ctx.ellipse(player.x + player.w / 2, MUSEUM_FLOOR_Y + 2, 20 * player.scaleX, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Warm subtle lantern aura following Karim across the hall
      const lAura = ctx.createRadialGradient(
        player.x + player.w / 2 + player.facing * 12,
        player.y + player.h * 0.55,
        8,
        player.x + player.w / 2,
        player.y + player.h * 0.55,
        142
      );
      lAura.addColorStop(0, 'rgba(255, 224, 156, 0.28)');
      lAura.addColorStop(1, 'rgba(255, 224, 156, 0)');
      ctx.fillStyle = lAura;
      ctx.beginPath();
      ctx.arc(player.x + player.w / 2, player.y + player.h * 0.55, 142, 0, Math.PI * 2);
      ctx.fill();

      // ===== REAL UNIFIED T1 PIXEL-ART HERO (KARIM) WITH SQUASH & STRETCH =====
      ctx.save();
      ctx.translate(player.x + player.w / 2, player.y + player.h);
      ctx.scale(player.scaleX, player.scaleY);
      drawHero(
        ctx,
        -player.w / 2,
        -player.h,
        player.w,
        player.h,
        player.facing,
        playerAnim,
        time,
        false,
        1,
        1,
        'ashen_blade'
      );
      ctx.restore();

      // Atmospheric slanted golden dust motes drifting across the hall
      for (let i = 0; i < 36; i++) {
        const mx = (i * 79 + time * (10 + (i % 4) * 4)) % MUSEUM_WIDTH_2D;
        const my = 120 + ((i * 53 + Math.sin(time * 0.9 + i) * 28) % 460);
        const warm = mx > 1100;
        ctx.fillStyle = warm ? 'rgba(255, 232, 168, 0.52)' : 'rgba(182, 205, 235, 0.36)';
        ctx.fillRect(Math.round(mx), Math.round(my), i % 3 === 0 ? 3 : 2, i % 3 === 0 ? 3 : 2);
      }

      ctx.restore();

      // Subtle atmospheric bottom & edge vignette matching main game
      const vig = ctx.createRadialGradient(vw / 2, 360, 260, vw / 2, 360, Math.max(vw, 720) * 0.72);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(5, 7, 12, 0.58)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, vw, 720);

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
      canvas.removeEventListener('pointerdown', onPointerDown);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 bg-[#0b0d13] select-none overflow-hidden" dir={isAr ? 'rtl' : 'ltr'}>
      <canvas ref={canvasRef} data-testid="museum-2d-canvas" className="block w-full h-full game-canvas-pixel" />

      {/* Minimal Gothic Header */}
      <div className="pointer-events-none fixed inset-x-0 top-0 flex items-start justify-between px-6 py-4">
        <div className="border border-[#c9b99b]/35 bg-[#0e1016]/85 px-4 py-2 text-[#f0e6d2] shadow-lg">
          <div className="text-[10px] tracking-[0.22em] text-[#c9b99b]">
            {isAr ? 'الفصل الثاني · رواق الذكريات' : 'Part II · Gallery Hall'}
          </div>
          <div className="font-display-auto text-base font-semibold">
            {isAr ? 'متحف الذكريات' : 'The Memory Museum'}
          </div>
        </div>

        {/* Compact Museum Hall Map Bar */}
        <div className="hidden md:flex flex-col items-center pt-2 shrink-0">
          <div
            data-testid="museum-stage-bar"
            dir="ltr"
            className="relative w-48 lg:w-64 h-2 bg-[#090b10]/78 border border-[#c9b99b]/32"
          >
            <span
              className="absolute -top-1 -bottom-1 w-[3px] -translate-x-1/2 bg-[#e0c27d]"
              style={{ left: `${(96 / MUSEUM_WIDTH_2D) * 100}%` }}
            />
            {MUSEUM_EXHIBITS.map((ex) => {
              const mastered = masteredIds.has(ex.id);
              return (
                <span
                  key={ex.id}
                  className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
                  style={{
                    left: `${(ex.x2d / MUSEUM_WIDTH_2D) * 100}%`,
                    width: mastered ? 5 : 4,
                    height: mastered ? 5 : 4,
                    backgroundColor: mastered ? '#f2c96b' : '#9ec4e6',
                  }}
                />
              );
            })}
            <span
              className="absolute -top-1 -bottom-1 w-[4px] -translate-x-1/2 bg-[#f5e6c8]"
              style={{ left: `${(1280 / MUSEUM_WIDTH_2D) * 100}%` }}
            />
            <span
              className="absolute top-1/2 w-2.5 h-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-[#f7f3ea] border border-[#0b0e14]"
              style={{ left: `${Math.max(1, Math.min(99, playerMapPct))}%` }}
            />
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-2.5">
          <button
            type="button"
            data-testid="museum-jukebox-btn"
            onClick={() => setJukeboxOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 border border-[#c9b99b]/35 bg-[#0e1016]/88 hover:bg-[#1e1a15] px-3 py-1.5 text-xs text-[#f0e6d2] cursor-pointer transition-colors"
          >
            <Music className="w-3.5 h-3.5 text-[#e6c47a]" />
            <span>{ui.jukeboxTitle}</span>
          </button>
          <button
            type="button"
            onClick={onBackToWayBack}
            className="border border-[#c9b99b]/35 bg-[#0e1016]/88 hover:bg-[#1e1a15] px-3.5 py-1.5 text-xs text-[#f0e6d2] cursor-pointer transition-colors"
          >
            {isAr ? 'عودة لطريق العودة' : '← The Way Back'}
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
            className="border border-[#d6cfc2]/25 bg-[#0e1016]/88 hover:bg-[#191c24] px-3.5 py-1.5 text-xs text-[#dcd7cd] cursor-pointer transition-colors"
          >
            {isAr ? 'القائمة' : 'Menu'}
          </button>
        </div>
      </div>

      {/* Transient Entry Title Banner */}
      <div
        className="pointer-events-none fixed inset-x-0 top-20 flex justify-center transition-opacity duration-700"
        style={{ opacity: bannerAlpha }}
      >
        <div className="border border-[#c9b99b]/28 bg-[#0b0d12]/72 px-7 py-2.5 text-center">
          <div className="font-display-auto text-2xl text-[#f4ecdc]">
            {isAr ? 'متحف الذكريات' : 'The Memory Museum'}
          </div>
          <div className="text-xs text-[#c9bfa9] mt-1">
            {isAr ? 'ستّة مشاهد من رحلتك… محفوظة بهدوء على الجدران' : 'Six moments from your journey, kept quietly along the hall'}
          </div>
        </div>
      </div>

      {/* Contextual Prompt */}
      {!activeExhibit && !chronicleOpen && (nearExitDoor || nearChronicle || nearestExhibit) && (
        <div className="pointer-events-none fixed inset-x-0 bottom-12 flex justify-center">
          <button
            type="button"
            onClick={() => {
              if (nearExitDoor) {
                sfxRef.current?.('door');
                onBackToWayBack();
              } else if (nearChronicle) {
                sfxRef.current?.('chime');
                setChronicleOpen(true);
              } else if (nearestExhibit) {
                sfxRef.current?.('chime');
                setActiveExhibit(nearestExhibit);
              }
            }}
            className="pointer-events-auto border border-[#d6b97c]/55 bg-[#0e1016]/90 hover:bg-[#231d15] px-5 py-2 text-sm text-[#f4e4c1] shadow-lg cursor-pointer transition-colors"
          >
            {nearExitDoor
              ? isAr
                ? 'E — العودة إلى طريق العودة'
                : 'E — Return to The Way Back'
              : nearChronicle
              ? isAr
                ? 'E — افتح سجل الرحلة'
                : 'E — Open Journey Chronicle'
              : isAr
              ? `E — تأمّل اللوحة: ${nearestExhibit!.titleAr}`
              : `E — Inspect: ${nearestExhibit!.titleEn}`}
          </button>
        </div>
      )}

      {/* Journey Chronicle Modal */}
      {chronicleOpen && (
        <div
          className="fixed inset-0 flex items-center justify-center bg-black/72 p-4"
          onClick={() => setChronicleOpen(false)}
        >
          <div
            data-testid="museum-chronicle-modal"
            className="max-w-md w-full soul-frame p-6 text-[#f0e6d2]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-[11px] tracking-[0.2em] text-[#d6b97c] mb-1">
              {isAr ? 'متحف الذكريات' : 'The Memory Museum'}
            </div>
            <h3 className="font-display-auto text-xl font-semibold mb-4 text-[#f7f0e2]">
              {isAr ? 'سجل الرحلة الكامل' : 'Journey Chronicle'}
            </h3>
            <div className="grid grid-cols-2 gap-3 mb-5 text-xs">
              <div className="border border-[#c9b99b]/24 bg-[#12151c]/80 p-3">
                <div className="text-[#9b958a] mb-1">{isAr ? 'الزعماء' : 'Bosses'}</div>
                <div className="font-mono tabular-nums text-base text-[#f4e4c1]">{chronicleStats.bosses} / 6</div>
              </div>
              <div className="border border-[#c9b99b]/24 bg-[#12151c]/80 p-3">
                <div className="text-[#9b958a] mb-1">{isAr ? 'الصناديق' : 'Chests'}</div>
                <div className="font-mono tabular-nums text-base text-[#f4e4c1]">{chronicleStats.chests} / {ALL_CHESTS.length}</div>
              </div>
              <div className="border border-[#c9b99b]/24 bg-[#12151c]/80 p-3">
                <div className="text-[#9b958a] mb-1">{isAr ? 'الدليل' : 'Bestiary'}</div>
                <div className="font-mono tabular-nums text-base text-[#f4e4c1]">{chronicleStats.bestiary} / {BESTIARY_ENTRIES.length}</div>
              </div>
              <div className="border border-[#c9b99b]/24 bg-[#12151c]/80 p-3">
                <div className="text-[#9b958a] mb-1">{isAr ? 'التذكارات' : 'Keepsakes'}</div>
                <div className="font-mono tabular-nums text-base text-[#f4e4c1]">{chronicleStats.keepsakes} / 6</div>
              </div>
              <div className="col-span-2 border border-[#d6b97c]/32 bg-[#1c1710]/80 p-3 flex items-center justify-between">
                <span className="text-[#d6c298]">{isAr ? 'الإنجازات المفتوحة' : 'Achievements Unlocked'}</span>
                <span className="font-mono tabular-nums text-base text-[#ffe8a6]">
                  {chronicleStats.achievements} / {chronicleStats.totalAchievements}
                </span>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setChronicleOpen(false)}
                className="border border-[#d6b97c]/55 bg-[#2a2217] hover:bg-[#3a2e1f] px-5 py-1.5 text-sm text-[#f4e4c1] cursor-pointer transition-colors"
              >
                {isAr ? 'إغلاق' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Inspected Memory Frame Card showing the REAL pixel-art scene */}
      {activeExhibit && (
        <div
          className="fixed inset-0 flex items-center justify-center bg-black/72 p-4"
          onClick={() => setActiveExhibit(null)}
        >
          <div
            className="max-w-lg w-full border border-[#c9a868]/50 bg-[#121012] p-4 sm:p-5 text-[#f0e6d2] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 border-2 border-[#755a30] bg-[#090809] p-1">
              <img
                src={activeExhibit.artSrc}
                alt={isAr ? activeExhibit.titleAr : activeExhibit.titleEn}
                className="w-full h-48 sm:h-56 object-cover game-canvas-pixel"
              />
            </div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <div className="text-[11px] uppercase tracking-[0.2em] text-[#d6b97c]">
                {isAr ? activeExhibit.subtitleAr : activeExhibit.subtitleEn}
              </div>
              {masteredIds.has(activeExhibit.id) && (
                <span className="inline-flex items-center gap-1 border border-[#f2c96b]/55 bg-[#2e2310]/85 px-2 py-0.5 text-[10px] text-[#ffe8a6]">
                  <Award className="w-3 h-3" />
                  <span>{ui.museumMasteredBadge}</span>
                </span>
              )}
            </div>
            <h3 className="font-display-auto text-xl font-semibold mb-2.5 text-[#f7f0e2]">
              {isAr ? activeExhibit.titleAr : activeExhibit.titleEn}
            </h3>
            <p className="text-sm leading-relaxed text-[#cfc6b6] mb-5">
              {isAr ? activeExhibit.textAr : activeExhibit.textEn}
            </p>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setActiveExhibit(null)}
                className="border border-[#d6b97c]/55 bg-[#2a2217] hover:bg-[#3a2e1f] px-5 py-1.5 text-sm text-[#f4e4c1] cursor-pointer transition-colors"
              >
                {isAr ? 'إغلاق' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Soundtrack Jukebox Drawer */}
      {jukeboxOpen && (
        <div
          data-testid="museum-jukebox-panel"
          className="fixed top-20 end-4 sm:end-6 z-40 w-72 sm:w-80 max-h-[68vh] overflow-y-auto soul-frame p-4 text-[#f0e6d2] animate-subtle-in"
        >
          <div className="flex items-center justify-between gap-2 pb-2 mb-3 border-b border-[#c9b99b]/22">
            <div className="flex items-center gap-2">
              <Music className="w-4 h-4 text-[#e6c47a]" />
              <span className="font-display-auto text-sm tracking-[0.12em]">
                {ui.jukeboxTitle}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setJukeboxOpen(false)}
              className="p-1 text-[#a59f94] hover:text-[#f0e6d2] cursor-pointer"
              aria-label={ui.close}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-1.5">
            {jukeboxList.map((track) => {
              const score = SOUNDTRACK_SCORES[track.themeId];
              const dur = score ? Math.round(computeThemeLoopSeconds(score)) : 0;
              const isPlaying = activeTrackId === track.themeId;
              return (
                <button
                  key={track.themeId}
                  type="button"
                  onClick={() => {
                    setActiveTrackId(track.themeId);
                    onSelectTrack?.(track.themeId);
                  }}
                  className={`w-full px-3 py-2 border text-start flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    isPlaying
                      ? 'border-[#e6c47a]/70 bg-[#2a2216] text-[#fff2cc]'
                      : 'border-[#d6cfc2]/14 bg-[#12151c]/80 hover:border-[#c9b99b]/40 text-[#dcd6ca]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-medium truncate">
                      {isAr ? track.titleAr : track.titleEn}
                    </div>
                    <div className="text-[10px] text-[#9b958a] font-mono">
                      {isPlaying ? ui.nowPlayingLabel : `${track.layers} layers`} · {dur}s
                    </div>
                  </div>
                  {isPlaying && (
                    <span className="w-2 h-2 rounded-full bg-[#f2c96b] shrink-0" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Subtle Bottom Controls Hint */}
      <div className="pointer-events-none fixed bottom-3 inset-x-0 text-center text-[11px] text-[#c7beae]/82">
        {isAr
          ? 'A/D المشي · Shift الجري · Space القفز · E للتأمّل أو انقر فوق أي لوحة'
          : 'A/D Walk · Shift Run · Space Jump · E Inspect or click any painting'}
      </div>

      {/* Reusable touch controls for phones & tablets */}
      <MobileControls
        hud={
          {
            mode: activeExhibit || jukeboxOpen || chronicleOpen ? 'paused' : 'playing',
            areaId: 'prologue',
            areaIndex: 0,
            hp: 100,
            maxHp: 100,
            ghostHp: 100,
            soul: 0,
            maxSoul: 100,
            objectiveKey: 'objectiveFindSoul',
            areaBannerText: null,
            areaBannerSub: null,
            areaBannerAlpha: 0,
            promptHint: nearestExhibit
              ? {
                  text: isAr ? nearestExhibit.titleAr : nearestExhibit.titleEn,
                  key: 'E',
                }
              : null,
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
        onMove={(dir) => {
          virtualDirRef.current = dir;
        }}
        onAction={(action) => {
          if (action === 'jump') {
            virtualJumpRef.current = true;
            virtualJumpHeldRef.current = true;
          }
          if (action === 'interact') {
            if (nearExitDoor) onBackToWayBack();
            else if (nearChronicle) setChronicleOpen(true);
            else if (nearestExhibit) setActiveExhibit(nearestExhibit);
          }
        }}
        onReleaseJump={() => {
          virtualJumpHeldRef.current = false;
        }}
      />
    </div>
  );
};

export default MemoryMuseum2D;

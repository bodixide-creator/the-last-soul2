import React, { useEffect, useMemo, useRef, useState } from 'react';
import { getSpritePack, onSpritePackReady, type ExtractedFrame, type SpriteSheetPack } from '../game/spriteImages';

type SheetKey = 'hero_walk' | 'hero_run' | 'hero_actions' | 'hero_interact' | 'mother' | 'love';

const SHEET_META: Record<SheetKey, { label: string; frameNames: string[] }> = {
  hero_walk: {
    label: 'Hero — Walk (4)',
    frameNames: ['Contact L', 'Passing Low', 'Contact R', 'Passing High'],
  },
  hero_run: {
    label: 'Hero — Run (4)',
    frameNames: ['Stride L', 'Airborne Reach', 'Stride R', 'Push Off'],
  },
  hero_actions: {
    label: 'Hero — Actions (8)',
    frameNames: ['Idle Front', 'Idle Side', 'Jump', 'Fall', 'Dash', 'Windup', 'Slash', 'Heavy Slam'],
  },
  hero_interact: {
    label: 'Hero — Interact / Climb (8)',
    frameNames: ['Climb A', 'Climb B', 'Crouch', 'Pull Lever', 'Kneel Inspect', 'Lantern Raise', 'Hurt', 'Kneel Resolve'],
  },
  mother: {
    label: 'Mother — All (8)',
    frameNames: ['Idle', 'Blink', 'Walk A', 'Walk B', 'Reach', 'Kneel Comfort', 'Heart Smile', 'Wave'],
  },
  love: {
    label: 'Love — All (8)',
    frameNames: ['Idle', 'Blink', 'Walk A', 'Walk B', 'Reach', 'Sorrow', 'Heart Smile', 'Wave'],
  },
};

function getFrames(pack: SpriteSheetPack | null, key: SheetKey): ExtractedFrame[] {
  if (!pack) return [];
  switch (key) {
    case 'hero_walk':
      return pack.heroV2Locomotion.slice(0, 4);
    case 'hero_run':
      return pack.heroV2Locomotion.slice(4, 8);
    case 'hero_actions':
      return pack.heroV2Actions;
    case 'hero_interact':
      return pack.heroV2Interact;
    case 'mother':
      return pack.motherV2;
    case 'love':
      return pack.loveV2;
  }
}

export const AnimPreviewDev: React.FC = () => {
  const [pack, setPack] = useState<SpriteSheetPack | null>(() => getSpritePack());
  const [sheet, setSheet] = useState<SheetKey>('hero_walk');
  const [frameIdx, setFrameIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [fps, setFps] = useState(8);
  const [onionSkin, setOnionSkin] = useState(true);
  const [bgMode, setBgMode] = useState<'checker' | 'dark' | 'light'>('checker');
  const [zoom, setZoom] = useState(2);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    return onSpritePackReady((nextPack) => {
      setPack({ ...nextPack });
    });
  }, []);

  const frames = useMemo(() => getFrames(pack, sheet), [pack, sheet]);
  const safeIdx = frames.length ? frameIdx % frames.length : 0;

  useEffect(() => {
    setFrameIdx(0);
  }, [sheet]);

  useEffect(() => {
    if (!playing || frames.length <= 1) return;
    const ms = Math.max(40, Math.round(1000 / fps));
    const timer = window.setInterval(() => {
      setFrameIdx((prev) => (prev + 1) % frames.length);
    }, ms);
    return () => window.clearInterval(timer);
  }, [playing, fps, frames.length]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    // Background
    if (bgMode === 'dark') {
      ctx.fillStyle = '#12151d';
      ctx.fillRect(0, 0, W, H);
    } else if (bgMode === 'light') {
      ctx.fillStyle = '#e6e8ee';
      ctx.fillRect(0, 0, W, H);
    } else {
      const sz = 16;
      for (let y = 0; y < H; y += sz) {
        for (let x = 0; x < W; x += sz) {
          ctx.fillStyle = ((x / sz + y / sz) & 1) === 0 ? '#1e222b' : '#2a2f3b';
          ctx.fillRect(x, y, sz, sz);
        }
      }
    }

    const baseX = W / 2;
    const baseY = H - 64;

    // Crosshair & baseline anchor
    ctx.strokeStyle = bgMode === 'light' ? 'rgba(30,40,60,0.28)' : 'rgba(220,230,255,0.28)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, baseY);
    ctx.lineTo(W, baseY);
    ctx.moveTo(baseX, 0);
    ctx.lineTo(baseX, H);
    ctx.stroke();

    const drawTinted = (f: ExtractedFrame | undefined, tint: string | null, alpha: number) => {
      if (!f || f.w <= 4 || f.h <= 4) return;
      const dw = Math.round(f.w * zoom);
      const dh = Math.round(f.h * zoom);
      const dx = Math.round(baseX - dw / 2);
      const dy = Math.round(baseY - dh);
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.globalAlpha = alpha;
      if (tint) {
        const off = document.createElement('canvas');
        off.width = f.w;
        off.height = f.h;
        const octx = off.getContext('2d');
        if (octx) {
          octx.drawImage(f.canvas, 0, 0);
          octx.globalCompositeOperation = 'source-in';
          octx.fillStyle = tint;
          octx.fillRect(0, 0, f.w, f.h);
          ctx.drawImage(off, dx, dy, dw, dh);
        }
      } else {
        ctx.drawImage(f.canvas, dx, dy, dw, dh);
      }
      ctx.restore();
    };

    if (frames.length > 0) {
      if (onionSkin && frames.length > 1) {
        const prevF = frames[(safeIdx - 1 + frames.length) % frames.length];
        const nextF = frames[(safeIdx + 1) % frames.length];
        drawTinted(prevF, '#e05353', 0.28);
        drawTinted(nextF, '#48b9d9', 0.25);
      }
      drawTinted(frames[safeIdx], null, 1.0);
    }
  }, [frames, safeIdx, onionSkin, bgMode, zoom]);

  const meta = SHEET_META[sheet];

  return (
    <div className="min-h-screen bg-[#0c0e14] text-[#e5e2dc] p-6 font-sans flex flex-col gap-5 items-center">
      <div className="w-full max-w-4xl flex flex-wrap items-center justify-between gap-3 border-b border-[#252a36] pb-3">
        <div>
          <h1 className="text-lg font-semibold tracking-wide text-[#f2eee6]">
            T1 Onion-Skin Sprite Preview (DEV ONLY)
          </h1>
          <p className="text-xs text-[#8f96a6]">
            Unified Model-Sheet True-Alpha PNGs · Red = Prev Frame · Cyan = Next Frame · Baseline Crosshair = Feet Anchor
          </p>
        </div>
        <a
          href="/"
          className="px-3 py-1.5 text-xs rounded border border-[#3a4152] bg-[#181c26] hover:bg-[#232938]"
        >
          Back to Game
        </a>
      </div>

      <div className="w-full max-w-4xl flex flex-wrap gap-2">
        {(Object.keys(SHEET_META) as SheetKey[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setSheet(key)}
            className={`px-3 py-1.5 text-xs rounded border cursor-pointer transition ${
              sheet === key
                ? 'bg-[#c9a36a] text-[#14110c] border-[#d9b884] font-semibold'
                : 'bg-[#171b24] text-[#cfd2da] border-[#2d3342] hover:bg-[#202634]'
            }`}
          >
            {SHEET_META[key].label}
          </button>
        ))}
      </div>

      <canvas
        ref={canvasRef}
        width={640}
        height={560}
        className="rounded border border-[#2d3342] shadow-2xl"
      />

      <div className="w-full max-w-4xl flex flex-wrap items-center justify-between gap-4 bg-[#141821] border border-[#272d3b] rounded p-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setFrameIdx((prev) => (prev - 1 + Math.max(1, frames.length)) % Math.max(1, frames.length));
            }}
            className="px-3 py-1.5 text-xs rounded border border-[#353d4f] bg-[#1c212e] hover:bg-[#262d3f] cursor-pointer"
          >
            Prev
          </button>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="px-4 py-1.5 text-xs rounded border border-[#c9a36a] bg-[#2a241a] text-[#f3dfb8] hover:bg-[#383022] cursor-pointer font-medium"
          >
            {playing ? 'Pause' : 'Play'}
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setFrameIdx((prev) => (prev + 1) % Math.max(1, frames.length));
            }}
            className="px-3 py-1.5 text-xs rounded border border-[#353d4f] bg-[#1c212e] hover:bg-[#262d3f] cursor-pointer"
          >
            Next
          </button>
          <span className="text-xs text-[#c7c2b8] ml-2 tabular-nums">
            Frame {safeIdx + 1}/{frames.length || 0} — {meta.frameNames[safeIdx] ?? 'Loading...'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs">
          <label className="flex items-center gap-2">
            <span>FPS: {fps}</span>
            <input
              type="range"
              min={2}
              max={20}
              value={fps}
              onChange={(e) => setFps(Number(e.target.value))}
            />
          </label>
          <label className="flex items-center gap-2">
            <span>Zoom: {zoom}x</span>
            <input
              type="range"
              min={1}
              max={3}
              step={0.5}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
            />
          </label>
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={onionSkin}
              onChange={(e) => setOnionSkin(e.target.checked)}
            />
            Onion Skin
          </label>
          <select
            value={bgMode}
            onChange={(e) => setBgMode(e.target.value as 'checker' | 'dark' | 'light')}
            className="px-2 py-1 rounded bg-[#1c212e] border border-[#353d4f] text-xs"
          >
            <option value="checker">Checker</option>
            <option value="dark">Dark</option>
            <option value="light">Light</option>
          </select>
        </div>
      </div>
    </div>
  );
};

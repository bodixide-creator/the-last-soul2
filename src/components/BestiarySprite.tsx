import React, { useEffect, useRef } from 'react';
import { drawBoss, drawEnemy } from '../game/sprites';
import type { BossId, EnemyKind } from '../game/types';

interface BestiarySpriteProps {
  id: EnemyKind | BossId;
  category: 'enemy' | 'boss';
  unlocked: boolean;
}

/**
 * Renders an authentic pixel-art enemy or shadow boss sprite from the game's
 * live Canvas 2D renderer into a compact Bestiary card thumbnail.
 */
export const BestiarySprite: React.FC<BestiarySpriteProps> = ({ id, category, unlocked }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 64;
    const h = 64;
    let rafId = 0;
    const start = performance.now();

    const drawFrame = (now: number) => {
      const t = unlocked ? (now - start) * 0.001 : 0.4;
      ctx.clearRect(0, 0, w, h);
      ctx.save();
      ctx.imageSmoothingEnabled = false;

      if (!unlocked) {
        ctx.filter = 'brightness(0) opacity(0.32)';
      }

      if (category === 'enemy') {
        const ew = id === 'sentinel' ? 40 : 34;
        const eh = id === 'sentinel' ? 50 : id === 'fleer' ? 32 : 44;
        drawEnemy(
          ctx,
          id as EnemyKind,
          Math.round((w - ew) / 2),
          Math.round(h - eh - 6),
          ew,
          eh,
          1,
          'idle',
          t,
          0
        );
      } else {
        // Scale down towering boss silhouettes proportionally so crowns/wings fit cleanly
        ctx.translate(w / 2, h - 5);
        ctx.scale(0.46, 0.46);
        drawBoss(
          ctx,
          id as BossId,
          -34,
          -116,
          68,
          116,
          1,
          'idle',
          1,
          t,
          false,
          id === 'denial' && unlocked,
          0
        );
      }

      ctx.restore();
      if (unlocked) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    rafId = requestAnimationFrame(drawFrame);
    return () => cancelAnimationFrame(rafId);
  }, [id, category, unlocked]);

  return (
    <canvas
      ref={canvasRef}
      width={64}
      height={64}
      className="w-14 h-14 shrink-0 border border-[#d6cfc2]/16 bg-[#0a0c11] game-canvas-pixel"
      aria-hidden="true"
    />
  );
};

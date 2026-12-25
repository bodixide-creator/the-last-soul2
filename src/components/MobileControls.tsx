import React, { useEffect, useRef, useState } from 'react';
import { Flame, Hand, Heart, Sword, ArrowUp, Sparkles } from 'lucide-react';
import { UI_STRINGS } from '../game/localization';
import { mergeTouchLayout } from '../game/touchLayout';
import type { HudSnapshot, Language, TouchControlId, TouchLayout } from '../game/types';

interface MobileControlsProps {
  hud: HudSnapshot;
  lang: Language;
  setting: 'auto' | 'on' | 'off';
  layout?: TouchLayout;
  onMove: (dir: -1 | 0 | 1, downHeld: boolean, upHeld?: boolean) => void;
  onAction: (action: 'jump' | 'attack' | 'heavy' | 'interact' | 'mend') => void;
  onReleaseJump: () => void;
}

function detectTouchDevice(): boolean {
  if (typeof window === 'undefined') return false;
  const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  return coarse || navigator.maxTouchPoints > 0;
}

function hapticTap(ms = 10): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(ms);
    }
  } catch {
    // Ignore unsupported vibration environments
  }
}

export const MobileControls: React.FC<MobileControlsProps> = ({
  hud,
  lang,
  setting,
  layout,
  onMove,
  onAction,
  onReleaseJump,
}) => {
  const ui = UI_STRINGS[lang];
  const resolvedLayout = mergeTouchLayout(layout);
  const [isTouch, setIsTouch] = useState<boolean>(() => detectTouchDevice());
  const [isPortrait, setIsPortrait] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerHeight > window.innerWidth && window.innerWidth < 820 : false
  );

  // Floating translucent virtual joystick state
  const padRef = useRef<HTMLDivElement | null>(null);
  const pointerIdRef = useRef<number | null>(null);
  const [thumb, setThumb] = useState<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  useEffect(() => {
    const updateEnv = () => {
      setIsTouch(detectTouchDevice());
      setIsPortrait(window.innerHeight > window.innerWidth && window.innerWidth < 820);
    };
    window.addEventListener('resize', updateEnv);
    window.addEventListener('orientationchange', updateEnv);
    return () => {
      window.removeEventListener('resize', updateEnv);
      window.removeEventListener('orientationchange', updateEnv);
    };
  }, []);

  const enabled = setting === 'on' || (setting === 'auto' && isTouch);
  const showGameplay = hud.mode === 'playing' || hud.mode === 'dialogue';

  // Ensure movement stops if mode changes away from playing
  useEffect(() => {
    if (hud.mode !== 'playing') {
      pointerIdRef.current = null;
      setThumb({ x: 0, y: 0, active: false });
      onMove(0, false, false);
    }
  }, [hud.mode, onMove]);

  if (!enabled) return null;

  // Enforce landscape orientation on narrow portrait phones
  if (isPortrait && showGameplay) {
    return (
      <div
        className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-[#07080c]/95 px-8 text-center"
        dir={lang === 'ar' ? 'rtl' : 'ltr'}
      >
        <svg
          viewBox="0 0 64 64"
          className="w-16 h-16 mb-5 text-[#e6dfc8] animate-pulse"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <rect x="18" y="8" width="28" height="48" rx="4" />
          <line x1="28" y1="49" x2="36" y2="49" />
          <path d="M50 22a18 18 0 0 1 2 18" strokeDasharray="3 3" />
          <polyline points="50 34 52 40 57 36" />
        </svg>
        <h2 className="font-display-auto text-xl tracking-wide text-[#f0eae0] mb-2">
          {ui.rotateLandscapeTitle}
        </h2>
        <p className="text-sm text-[#9c978d] max-w-xs leading-relaxed">
          {ui.rotateLandscapeSub}
        </p>
      </div>
    );
  }

  if (!showGameplay) return null;

  const MAX_RADIUS = 42;

  const updateStickFromEvent = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const slotScale = resolvedLayout.joystick.scale;
    const maxR = MAX_RADIUS * slotScale;
    let dx = e.clientX - cx;
    let dy = e.clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    setThumb({ x: dx / slotScale, y: dy / slotScale, active: true });
    const normX = dx / maxR;
    const normY = dy / maxR;
    const dir: -1 | 0 | 1 = normX < -0.22 ? -1 : normX > 0.22 ? 1 : 0;
    onMove(dir, normY > 0.58, normY < -0.45);
  };

  const handleStickDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    pointerIdRef.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateStickFromEvent(e);
  };

  const handleStickMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    e.preventDefault();
    updateStickFromEvent(e);
  };

  const handleStickUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    e.preventDefault();
    pointerIdRef.current = null;
    setThumb({ x: 0, y: 0, active: false });
    onMove(0, false, false);
  };

  const showContextualInteract = hud.mode === 'dialogue' || hud.promptHint !== null;
  const isFireHint =
    hud.promptHint?.text.toLowerCase().includes('fire') ||
    hud.promptHint?.text.toLowerCase().includes('brazier') ||
    hud.promptHint?.text.toLowerCase().includes('light') ||
    hud.promptHint?.text.includes('نار') ||
    hud.promptHint?.text.includes('مجمر') ||
    hud.promptHint?.text.includes('إشعال');

  const slotTransform = (id: TouchControlId): React.CSSProperties => {
    const s = resolvedLayout[id];
    return {
      left: `${s.x}%`,
      top: `${s.y}%`,
      opacity: s.opacity,
      transform: `translate(-50%, -50%) scale(${s.scale})`,
    };
  };

  return (
    <div
      className="fixed inset-0 pointer-events-none z-40 select-none touch-none"
      dir="ltr"
      data-testid="mobile-controls"
    >
      {/* Translucent Virtual Joystick (Custom Position / Size / Opacity) */}
      {hud.mode === 'playing' && (
        <div
          ref={padRef}
          onPointerDown={handleStickDown}
          onPointerMove={handleStickMove}
          onPointerUp={handleStickUp}
          onPointerCancel={handleStickUp}
          aria-label="Move Joystick"
          className="pointer-events-auto touch-none fixed w-28 h-28 rounded-full border flex items-center justify-center transition-opacity"
          style={{
            ...slotTransform('joystick'),
            backgroundColor: thumb.active ? 'rgba(20, 24, 34, 0.34)' : 'rgba(12, 15, 22, 0.2)',
            borderColor: thumb.active ? 'rgba(232, 224, 206, 0.42)' : 'rgba(214, 207, 194, 0.2)',
          }}
        >
          {/* Subtle cardinal ticks */}
          <span className="absolute top-2 w-1 h-1 rounded-full bg-[#e6dfc8]/30" />
          <span className="absolute bottom-2 w-1 h-1 rounded-full bg-[#e6dfc8]/30" />
          <span className="absolute left-2 w-1 h-1 rounded-full bg-[#e6dfc8]/30" />
          <span className="absolute right-2 w-1 h-1 rounded-full bg-[#e6dfc8]/30" />

          {/* Floating joystick knob */}
          <div
            className="w-11 h-11 rounded-full border pointer-events-none transition-transform duration-75"
            style={{
              transform: `translate(${thumb.x}px, ${thumb.y}px)`,
              backgroundColor: thumb.active ? 'rgba(235, 226, 204, 0.36)' : 'rgba(220, 214, 200, 0.18)',
              borderColor: thumb.active ? 'rgba(248, 242, 228, 0.65)' : 'rgba(225, 218, 204, 0.36)',
            }}
          />
        </div>
      )}

      {/* Independently Positioned Action Buttons */}
      {hud.mode === 'playing' && hud.canMend && (
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onAction('mend');
          }}
          aria-label={ui.mendAction}
          className="fixed pointer-events-auto touch-none h-10 px-3 rounded-full border flex items-center gap-1.5 text-[11px] font-medium text-[#f5e3be] active:brightness-125 transition-[filter]"
          style={{
            ...slotTransform('mend'),
            backgroundColor: 'rgba(130, 86, 28, 0.32)',
            borderColor: 'rgba(245, 212, 148, 0.5)',
          }}
        >
          <Heart className="w-3.5 h-3.5" />
          <span>{ui.mendAction}</span>
        </button>
      )}

      {showContextualInteract && (
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
            hapticTap(10);
            onAction('interact');
          }}
          data-testid="mobile-interact-btn"
          aria-label={hud.mode === 'dialogue' ? 'Continue dialogue' : hud.promptHint?.text || 'Interact'}
          className="fixed pointer-events-auto touch-none h-11 px-3.5 rounded-full border flex items-center gap-1.5 text-xs text-[#f2ece0] active:brightness-125 active:scale-95 transition-[filter,transform] animate-subtle-in whitespace-nowrap"
          style={{
            ...slotTransform('interact'),
            backgroundColor: isFireHint
              ? 'rgba(168, 92, 24, 0.36)'
              : 'rgba(18, 22, 32, 0.42)',
            borderColor: isFireHint
              ? 'rgba(255, 204, 128, 0.62)'
              : 'rgba(232, 224, 206, 0.44)',
          }}
        >
          {isFireHint ? (
            <Flame className="w-4 h-4 text-[#ffd08a]" />
          ) : (
            <Hand className="w-3.5 h-3.5 text-[#dce6f2]" />
          )}
          <span>
            {hud.mode === 'dialogue'
              ? lang === 'ar'
                ? 'التالي'
                : 'Next'
              : hud.promptHint?.text}
          </span>
        </button>
      )}

      {hud.mode === 'playing' && hud.areaId !== 'prologue' && (
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
            hapticTap(16);
            onAction('heavy');
          }}
          aria-label="Heavy Attack"
          className="fixed pointer-events-auto touch-none w-11 h-11 rounded-full border flex items-center justify-center text-[#ecd6b0] active:brightness-125 active:scale-95 transition-[filter,transform]"
          style={{
            ...slotTransform('heavy'),
            backgroundColor: 'rgba(18, 20, 28, 0.24)',
            borderColor: 'rgba(232, 206, 152, 0.3)',
          }}
        >
          <Sparkles className="w-4 h-4" />
        </button>
      )}

      {hud.mode === 'playing' && hud.areaId !== 'prologue' && (
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
            hapticTap(12);
            onAction('attack');
          }}
          aria-label="Attack"
          data-testid="mobile-attack-btn"
          className="fixed pointer-events-auto touch-none w-14 h-14 rounded-full border flex items-center justify-center text-[#f2ece0] active:brightness-125 active:scale-95 transition-[filter,transform]"
          style={{
            ...slotTransform('attack'),
            backgroundColor: 'rgba(26, 22, 28, 0.3)',
            borderColor: 'rgba(236, 226, 206, 0.42)',
          }}
        >
          <Sword className="w-5 h-5" />
        </button>
      )}

      {hud.mode === 'playing' && (
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
            hapticTap(8);
            onAction('jump');
          }}
          onPointerUp={(e) => {
            e.preventDefault();
            onReleaseJump();
          }}
          onPointerCancel={() => onReleaseJump()}
          aria-label="Jump"
          data-testid="mobile-jump-btn"
          className="fixed pointer-events-auto touch-none w-14 h-14 rounded-full border flex items-center justify-center text-[#e8f0fa] active:brightness-125 active:scale-95 transition-[filter,transform]"
          style={{
            ...slotTransform('jump'),
            backgroundColor: 'rgba(18, 24, 34, 0.3)',
            borderColor: 'rgba(196, 220, 242, 0.42)',
          }}
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      )}
    </div>
  );
};

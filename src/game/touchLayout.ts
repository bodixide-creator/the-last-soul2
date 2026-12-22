import type { TouchControlId, TouchControlSlot, TouchLayout } from './types';

export const TOUCH_CONTROL_IDS: TouchControlId[] = [
  'joystick',
  'jump',
  'attack',
  'heavy',
  'interact',
  'mend',
];

export const DEFAULT_TOUCH_LAYOUT: TouchLayout = {
  joystick: { x: 11, y: 80, scale: 1, opacity: 0.9 },
  jump: { x: 91, y: 78, scale: 1, opacity: 0.9 },
  attack: { x: 80, y: 84, scale: 1, opacity: 0.9 },
  heavy: { x: 70, y: 85, scale: 1, opacity: 0.85 },
  interact: { x: 86, y: 60, scale: 1, opacity: 0.92 },
  mend: { x: 72, y: 60, scale: 1, opacity: 0.92 },
};

export const TOUCH_LAYOUT_LIMITS = {
  minX: 5,
  maxX: 95,
  minY: 10,
  maxY: 92,
  minScale: 0.6,
  maxScale: 1.6,
  minOpacity: 0.2,
  maxOpacity: 1,
} as const;

export function cloneDefaultTouchLayout(): TouchLayout {
  return {
    joystick: { ...DEFAULT_TOUCH_LAYOUT.joystick },
    jump: { ...DEFAULT_TOUCH_LAYOUT.jump },
    attack: { ...DEFAULT_TOUCH_LAYOUT.attack },
    heavy: { ...DEFAULT_TOUCH_LAYOUT.heavy },
    interact: { ...DEFAULT_TOUCH_LAYOUT.interact },
    mend: { ...DEFAULT_TOUCH_LAYOUT.mend },
  };
}

export function clampTouchSlot(slot: TouchControlSlot): TouchControlSlot {
  const clamp = (v: number, min: number, max: number, fallback: number) =>
    Number.isFinite(v) ? Math.max(min, Math.min(max, v)) : fallback;
  return {
    x: Number(clamp(slot.x, TOUCH_LAYOUT_LIMITS.minX, TOUCH_LAYOUT_LIMITS.maxX, 50).toFixed(1)),
    y: Number(clamp(slot.y, TOUCH_LAYOUT_LIMITS.minY, TOUCH_LAYOUT_LIMITS.maxY, 80).toFixed(1)),
    scale: Number(clamp(slot.scale, TOUCH_LAYOUT_LIMITS.minScale, TOUCH_LAYOUT_LIMITS.maxScale, 1).toFixed(2)),
    opacity: Number(clamp(slot.opacity, TOUCH_LAYOUT_LIMITS.minOpacity, TOUCH_LAYOUT_LIMITS.maxOpacity, 0.9).toFixed(2)),
  };
}

export function mergeTouchLayout(partial?: Partial<Record<TouchControlId, Partial<TouchControlSlot>>>): TouchLayout {
  const base = cloneDefaultTouchLayout();
  if (!partial || typeof partial !== 'object') return base;
  for (const id of TOUCH_CONTROL_IDS) {
    const incoming = partial[id];
    if (incoming && typeof incoming === 'object') {
      base[id] = clampTouchSlot({
        x: typeof incoming.x === 'number' ? incoming.x : base[id].x,
        y: typeof incoming.y === 'number' ? incoming.y : base[id].y,
        scale: typeof incoming.scale === 'number' ? incoming.scale : base[id].scale,
        opacity: typeof incoming.opacity === 'number' ? incoming.opacity : base[id].opacity,
      });
    }
  }
  return base;
}

export function applyOpacityToAll(layout: TouchLayout, opacity: number): TouchLayout {
  const clamped = Math.max(TOUCH_LAYOUT_LIMITS.minOpacity, Math.min(TOUCH_LAYOUT_LIMITS.maxOpacity, Number(opacity.toFixed(2))));
  const next = cloneDefaultTouchLayout();
  for (const id of TOUCH_CONTROL_IDS) {
    next[id] = clampTouchSlot({ ...layout[id], opacity: clamped });
  }
  return next;
}

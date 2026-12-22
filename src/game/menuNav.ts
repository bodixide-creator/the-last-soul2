export interface NavigableItemMeta {
  disabled?: boolean;
}

export interface MinimalGamepadState {
  axes: readonly number[];
  buttons: readonly { pressed?: boolean; value?: number }[];
}

export const MENU_NAV_TIMING = {
  stickDeadzone: 0.52,
  initialRepeatDelay: 0.42,
  repeatInterval: 0.15,
  sliderStep: 0.05,
} as const;

/**
 * Finds the first enabled index, or -1 if none are enabled.
 */
export function getFirstEnabledIndex(items: readonly NavigableItemMeta[]): number {
  for (let i = 0; i < items.length; i++) {
    if (!items[i]?.disabled) return i;
  }
  return -1;
}

/**
 * Steps circularly through menu items while skipping disabled entries.
 */
export function stepMenuIndex(
  current: number,
  delta: 1 | -1,
  items: readonly NavigableItemMeta[]
): number {
  const len = items.length;
  if (len === 0) return -1;
  const start = current >= 0 && current < len ? current : delta === 1 ? -1 : 0;
  for (let i = 1; i <= len; i++) {
    const idx = ((start + delta * i) % len + len) % len;
    if (!items[idx]?.disabled) return idx;
  }
  return -1;
}

/**
 * Reads vertical navigation direction from D-Pad (12/13) or Left Stick Y (axes[1]).
 */
export function readMenuVerticalDir(pad: MinimalGamepadState): -1 | 0 | 1 {
  const dUp = Boolean(pad.buttons[12]?.pressed);
  const dDown = Boolean(pad.buttons[13]?.pressed);
  const ay = pad.axes[1] ?? 0;
  if (dUp || ay < -MENU_NAV_TIMING.stickDeadzone) return -1;
  if (dDown || ay > MENU_NAV_TIMING.stickDeadzone) return 1;
  return 0;
}

/**
 * Reads horizontal navigation direction from D-Pad (14/15) or Left Stick X (axes[0]).
 */
export function readMenuHorizontalDir(pad: MinimalGamepadState): -1 | 0 | 1 {
  const dLeft = Boolean(pad.buttons[14]?.pressed);
  const dRight = Boolean(pad.buttons[15]?.pressed);
  const ax = pad.axes[0] ?? 0;
  if (dLeft || ax < -MENU_NAV_TIMING.stickDeadzone) return -1;
  if (dRight || ax > MENU_NAV_TIMING.stickDeadzone) return 1;
  return 0;
}

/**
 * Clamps and steps a normalized 0..1 range slider value cleanly.
 */
export function stepSliderValue(
  current: number,
  delta: -1 | 1,
  min = 0,
  max = 1,
  step: number = MENU_NAV_TIMING.sliderStep
): number {
  const next = Math.round((current + delta * step) * 100) / 100;
  return Math.max(min, Math.min(max, next));
}

/**
 * Repeat helper for held D-Pad / stick directions.
 */
export function advanceRepeatTimer(
  dirChanged: boolean,
  dir: -1 | 0 | 1,
  timer: number,
  dt: number
): { trigger: boolean; nextTimer: number } {
  if (dir === 0) {
    return { trigger: false, nextTimer: 0 };
  }
  if (dirChanged) {
    return { trigger: true, nextTimer: MENU_NAV_TIMING.initialRepeatDelay };
  }
  const remaining = timer - dt;
  if (remaining <= 0) {
    return { trigger: true, nextTimer: MENU_NAV_TIMING.repeatInterval };
  }
  return { trigger: false, nextTimer: remaining };
}

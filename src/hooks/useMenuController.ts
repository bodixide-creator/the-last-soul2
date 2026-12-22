import { useEffect, useRef } from 'react';
import {
  advanceRepeatTimer,
  getFirstEnabledIndex,
  readMenuHorizontalDir,
  readMenuVerticalDir,
  stepMenuIndex,
  stepSliderValue,
} from '../game/menuNav';
import type { GamepadBindings } from '../game/types';

export interface MenuControllerOptions {
  /** Whether menu gamepad/keyboard navigation is currently active */
  active: boolean;
  /** Unique scope string (changes reset focus cleanly to the first primary item) */
  scopeKey: string;
  /** Current gamepad bindings */
  bindings: GamepadBindings;
  /** Play crisp hover/confirm audio tick */
  onSound?: (confirm: boolean) => void;
  /** Triggered when Back (Circle / B / Escape) is pressed */
  onBack?: () => void;
  /** Triggered when Start/Options is pressed inside title screen */
  onStartShortcut?: () => void;
  /** Triggered when L1/R1 is pressed on Title screen to switch language */
  onToggleLanguage?: () => void;
}

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), input[type="range"]:not([disabled]), select:not([disabled])';

function getScopeElements(scopeEl: HTMLElement | null): HTMLElement[] {
  if (!scopeEl) return [];
  return Array.from(scopeEl.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (el) => el.offsetParent !== null || el.getClientRects().length > 0
  );
}

function clearGpFocusMarkers() {
  document.querySelectorAll('[data-gp-focus="true"]').forEach((el) => {
    el.removeAttribute('data-gp-focus');
  });
}

function applyRangeValue(input: HTMLInputElement, next: number) {
  const nativeSetter = Object.getOwnPropertyDescriptor(
    window.HTMLInputElement.prototype,
    'value'
  )?.set;
  if (nativeSetter) {
    nativeSetter.call(input, String(next));
  } else {
    input.value = String(next);
  }
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(new Event('change', { bubbles: true }));
}

/**
 * Unified console-grade controller & keyboard navigator for Title Menu and all modal overlays.
 */
export function useMenuController(opts: MenuControllerOptions): void {
  const optsRef = useRef(opts);
  optsRef.current = opts;

  const focusIndexRef = useRef(0);
  const prevButtonsRef = useRef<boolean[]>([]);
  const prevVDirRef = useRef<-1 | 0 | 1>(0);
  const prevHDirRef = useRef<-1 | 0 | 1>(0);
  const vTimerRef = useRef(0);
  const hTimerRef = useRef(0);
  const lastFrameRef = useRef(0);
  const skipInitialHeldRef = useRef(true);

  useEffect(() => {
    if (!opts.active) {
      clearGpFocusMarkers();
      return;
    }

    // Seed pressed state on scope enter so holding confirm from gameplay doesn't immediately click a button.
    skipInitialHeldRef.current = true;
    const padsInit = navigator.getGamepads?.() ?? [];
    const padInit = padsInit.find((p): p is Gamepad => p !== null);
    prevButtonsRef.current = padInit ? padInit.buttons.map((b) => Boolean(b?.pressed)) : [];
    prevVDirRef.current = 0;
    prevHDirRef.current = 0;
    vTimerRef.current = 0;
    hTimerRef.current = 0;

    // Pick initial preferred element ([data-start="true"] first, else first enabled).
    const focusTimer = window.setTimeout(() => {
      const scopeEl = document.querySelector<HTMLElement>('[data-menu-scope="true"]');
      const items = getScopeElements(scopeEl);
      if (items.length === 0) return;
      const startIdx = items.findIndex((el) => el.getAttribute('data-start') === 'true');
      const idx = startIdx >= 0 ? startIdx : getFirstEnabledIndex(items.map(() => ({})));
      focusIndexRef.current = idx >= 0 ? idx : 0;
      clearGpFocusMarkers();
      const target = items[focusIndexRef.current];
      if (target) {
        target.setAttribute('data-gp-focus', 'true');
      }
      skipInitialHeldRef.current = false;
    }, 40);

    const setFocused = (nextIdx: number, items: HTMLElement[], playAudio = true) => {
      if (nextIdx < 0 || nextIdx >= items.length) return;
      focusIndexRef.current = nextIdx;
      clearGpFocusMarkers();
      const target = items[nextIdx];
      target.setAttribute('data-gp-focus', 'true');
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      if (playAudio) optsRef.current.onSound?.(false);
    };

    const activateElement = (el: HTMLElement | undefined) => {
      if (!el) return;
      if (el instanceof HTMLInputElement && el.type === 'range') {
        const next = stepSliderValue(parseFloat(el.value || '0'), 1, Number(el.min || 0), Number(el.max || 1), 0.1);
        applyRangeValue(el, next);
        optsRef.current.onSound?.(true);
        return;
      }
      if (el instanceof HTMLSelectElement) {
        const optsCount = el.options.length;
        if (optsCount > 0) {
          el.selectedIndex = (el.selectedIndex + 1) % optsCount;
          el.dispatchEvent(new Event('change', { bubbles: true }));
          optsRef.current.onSound?.(true);
        }
        return;
      }
      optsRef.current.onSound?.(true);
      el.click();
    };

    const handleHorizontal = (dir: -1 | 1, items: HTMLElement[], isRtl: boolean) => {
      const activeEl = items[focusIndexRef.current];
      if (activeEl instanceof HTMLInputElement && activeEl.type === 'range') {
        const step = Number(activeEl.step || 0.05) >= 0.05 ? Number(activeEl.step) : 0.05;
        const delta = isRtl ? (-dir as -1 | 1) : dir;
        const next = stepSliderValue(
          parseFloat(activeEl.value || '0'),
          delta,
          Number(activeEl.min || 0),
          Number(activeEl.max || 1),
          step
        );
        applyRangeValue(activeEl, next);
        optsRef.current.onSound?.(false);
        return;
      }
      if (activeEl instanceof HTMLSelectElement) {
        const len = activeEl.options.length;
        if (len > 0) {
          activeEl.selectedIndex = ((activeEl.selectedIndex + dir) % len + len) % len;
          activeEl.dispatchEvent(new Event('change', { bubbles: true }));
          optsRef.current.onSound?.(false);
        }
        return;
      }
      const next = stepMenuIndex(focusIndexRef.current, dir, items.map(() => ({})));
      setFocused(next, items, true);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const current = optsRef.current;
      if (!current.active) return;
      const scopeEl = document.querySelector<HTMLElement>('[data-menu-scope="true"]');
      if (!scopeEl || scopeEl.getAttribute('data-rebinding') === 'true') return;
      const items = getScopeElements(scopeEl);
      if (items.length === 0) return;

      const isRtl = document.documentElement.dir === 'rtl';
      const focusedIsInput =
        document.activeElement instanceof HTMLInputElement ||
        document.activeElement instanceof HTMLSelectElement;

      if (e.code === 'ArrowDown' || (!focusedIsInput && e.code === 'KeyS')) {
        e.preventDefault();
        const next = stepMenuIndex(focusIndexRef.current, 1, items.map(() => ({})));
        setFocused(next, items, true);
      } else if (e.code === 'ArrowUp' || (!focusedIsInput && e.code === 'KeyW')) {
        e.preventDefault();
        const next = stepMenuIndex(focusIndexRef.current, -1, items.map(() => ({})));
        setFocused(next, items, true);
      } else if (e.code === 'ArrowRight' || (!focusedIsInput && e.code === 'KeyD')) {
        if (!focusedIsInput) {
          e.preventDefault();
          handleHorizontal(1, items, isRtl);
        }
      } else if (e.code === 'ArrowLeft' || (!focusedIsInput && e.code === 'KeyA')) {
        if (!focusedIsInput) {
          e.preventDefault();
          handleHorizontal(-1, items, isRtl);
        }
      } else if (e.code === 'Escape' && current.onBack) {
        e.preventDefault();
        current.onSound?.(false);
        current.onBack();
      } else if (e.code === 'Enter' && !focusedIsInput && document.activeElement?.tagName !== 'BUTTON') {
        e.preventDefault();
        activateElement(items[focusIndexRef.current]);
      }
    };

    const handleMouseOver = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>(FOCUSABLE_SELECTOR);
      if (!target) return;
      const scopeEl = document.querySelector<HTMLElement>('[data-menu-scope="true"]');
      if (!scopeEl || !scopeEl.contains(target)) return;
      const items = getScopeElements(scopeEl);
      const idx = items.indexOf(target);
      if (idx >= 0 && idx !== focusIndexRef.current) {
        focusIndexRef.current = idx;
        clearGpFocusMarkers();
        target.setAttribute('data-gp-focus', 'true');
      }
    };

    let rafId = 0;
    lastFrameRef.current = performance.now();

    const poll = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastFrameRef.current) / 1000));
      lastFrameRef.current = now;

      const current = optsRef.current;
      const scopeEl = document.querySelector<HTMLElement>('[data-menu-scope="true"]');

      if (current.active && scopeEl && scopeEl.getAttribute('data-rebinding') !== 'true') {
        const pads = navigator.getGamepads?.() ?? [];
        const pad = pads.find((p): p is Gamepad => p !== null);

        if (pad) {
          const items = getScopeElements(scopeEl);
          const isRtl = document.documentElement.dir === 'rtl';

          if (!skipInitialHeldRef.current && items.length > 0) {
            // Keep focusIndex clamped after dynamic list changes (e.g. switching Bag tabs or deleting save).
            if (focusIndexRef.current >= items.length) {
              focusIndexRef.current = Math.max(0, items.length - 1);
            }

            const vDir = readMenuVerticalDir(pad);
            const vStep = advanceRepeatTimer(vDir !== prevVDirRef.current, vDir, vTimerRef.current, dt);
            vTimerRef.current = vStep.nextTimer;
            prevVDirRef.current = vDir;
            if (vStep.trigger && vDir !== 0) {
              const next = stepMenuIndex(focusIndexRef.current, vDir, items.map(() => ({})));
              setFocused(next, items, true);
            }

            const hDir = readMenuHorizontalDir(pad);
            const hStep = advanceRepeatTimer(hDir !== prevHDirRef.current, hDir, hTimerRef.current, dt);
            hTimerRef.current = hStep.nextTimer;
            prevHDirRef.current = hDir;
            if (hStep.trigger && hDir !== 0) {
              handleHorizontal(hDir, items, isRtl);
            }

            const isFresh = (idx: number): boolean =>
              Boolean(pad.buttons[idx]?.pressed) && !Boolean(prevButtonsRef.current[idx]);

            const gb = current.bindings;
            const confirmPressed = isFresh(gb.jump);
            const backPressed = isFresh(gb.interact);
            const startPressed = isFresh(gb.pause);
            const langTogglePressed =
              Boolean(current.onToggleLanguage) &&
              (isFresh(gb.bag) || isFresh(gb.switchWeapon));

            if (confirmPressed) {
              activateElement(items[focusIndexRef.current]);
            } else if (backPressed && current.onBack) {
              current.onSound?.(false);
              current.onBack();
            } else if (startPressed && current.onStartShortcut) {
              current.onSound?.(true);
              current.onStartShortcut();
            } else if (langTogglePressed && current.onToggleLanguage) {
              current.onSound?.(false);
              current.onToggleLanguage();
            }
          }

          prevButtonsRef.current = pad.buttons.map((b) => Boolean(b?.pressed));
        }
      }

      rafId = requestAnimationFrame(poll);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('mouseover', handleMouseOver);
    rafId = requestAnimationFrame(poll);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('mouseover', handleMouseOver);
      cancelAnimationFrame(rafId);
      clearGpFocusMarkers();
    };
  }, [opts.active, opts.scopeKey]);
}

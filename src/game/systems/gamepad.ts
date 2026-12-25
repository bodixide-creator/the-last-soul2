import { DEFAULT_GAMEPAD_BINDINGS } from '../storage';
import type { GamepadBindings } from '../types';

export interface GamepadFrameInput {
  connected: boolean;
  isPlayStation: boolean;
  moveDir: -1 | 0 | 1;
  upHeld: boolean;
  downHeld: boolean;
  jumpHeld: boolean;
  dashHeld: boolean;
  jumpPressed: boolean;
  interactPressed: boolean;
  attackPressed: boolean;
  heavyPressed: boolean;
  dashPressed: boolean;
  pausePressed: boolean;
  bagPressed: boolean;
  switchWeaponPressed: boolean;
  prevWeaponPressed: boolean;
  nextWeaponPressed: boolean;
  upPressed: boolean;
  downPressed: boolean;
}

const EMPTY_FRAME: GamepadFrameInput = {
  connected: false,
  isPlayStation: false,
  moveDir: 0,
  upHeld: false,
  downHeld: false,
  jumpHeld: false,
  dashHeld: false,
  jumpPressed: false,
  interactPressed: false,
  attackPressed: false,
  heavyPressed: false,
  dashPressed: false,
  pausePressed: false,
  bagPressed: false,
  switchWeaponPressed: false,
  prevWeaponPressed: false,
  nextWeaponPressed: false,
  upPressed: false,
  downPressed: false,
};

/**
 * Decoupled multi-pad Gamepad poller shared across Part I, Part II (The Way Back),
 * Memory Museum, and Season 2 (NO FORGIVENESS). Reads ANY active connected pad
 * (not just pads[0]) and handles standard analog deadzone + D-pad cleanly.
 */
export class SharedGamepadPoller {
  private prevButtons = new Map<number, boolean>();
  private prevUp = false;
  private prevDown = false;

  public reset(): void {
    this.prevButtons.clear();
    this.prevUp = false;
    this.prevDown = false;
  }

  public poll(bindings: GamepadBindings = DEFAULT_GAMEPAD_BINDINGS): GamepadFrameInput {
    const rawPads = typeof navigator !== 'undefined' ? navigator.getGamepads?.() : undefined;
    if (!rawPads) {
      this.reset();
      return EMPTY_FRAME;
    }

    let pad: Gamepad | null = null;
    for (let i = 0; i < rawPads.length; i++) {
      const candidate = rawPads[i];
      if (candidate && candidate.connected) {
        pad = candidate;
        break;
      }
    }
    if (!pad) {
      this.reset();
      return EMPTY_FRAME;
    }

    const id = (pad.id || '').toLowerCase();
    const isPlayStation = /playstation|dualshock|dualsense|wireless controller|054c/.test(id);

    const ax = pad.axes[0] ?? 0;
    const ay = pad.axes[1] ?? 0;
    const dUp = Boolean(pad.buttons[12]?.pressed);
    const dDown = Boolean(pad.buttons[13]?.pressed);
    const dLeft = Boolean(pad.buttons[14]?.pressed);
    const dRight = Boolean(pad.buttons[15]?.pressed);

    const moveDir: -1 | 0 | 1 =
      dLeft || ax < -0.26 ? -1 : dRight || ax > 0.26 ? 1 : 0;
    const upHeld = dUp || ay < -0.45;
    const downHeld = dDown || ay > 0.45;

    const btn = (idx: number) => Boolean(pad!.buttons[idx]?.pressed);
    const fresh = (idx: number) => btn(idx) && !this.prevButtons.get(idx);

    const jumpIdx = bindings.jump ?? 0;
    const interactIdx = bindings.interact ?? 1;
    const attackIdx = bindings.attack ?? 2;
    const heavyIdx = bindings.heavyAttack ?? 3;
    const bagIdx = bindings.bag ?? 4;
    const switchIdx = bindings.switchWeapon ?? 5;
    const prevWIdx = bindings.prevWeapon ?? 6;
    const nextWIdx = bindings.nextWeapon ?? 7;
    const pauseIdx = bindings.pause ?? 9;

    const out: GamepadFrameInput = {
      connected: true,
      isPlayStation,
      moveDir,
      upHeld,
      downHeld,
      jumpHeld: btn(jumpIdx),
      dashHeld: btn(switchIdx) || btn(prevWIdx) || btn(nextWIdx) || btn(10),
      jumpPressed: fresh(jumpIdx),
      interactPressed: fresh(interactIdx),
      attackPressed: fresh(attackIdx),
      heavyPressed: fresh(heavyIdx),
      dashPressed: fresh(nextWIdx) || fresh(prevWIdx),
      pausePressed: fresh(pauseIdx) || fresh(8),
      bagPressed: fresh(bagIdx),
      switchWeaponPressed: fresh(switchIdx),
      prevWeaponPressed: fresh(prevWIdx),
      nextWeaponPressed: fresh(nextWIdx),
      upPressed: upHeld && !this.prevUp,
      downPressed: downHeld && !this.prevDown,
    };

    this.prevUp = upHeld;
    this.prevDown = downHeld;
    for (let i = 0; i < pad.buttons.length; i++) {
      this.prevButtons.set(i, Boolean(pad.buttons[i]?.pressed));
    }

    return out;
  }
}

import { cloneDefaultTouchLayout, mergeTouchLayout } from './touchLayout';
import type { GameSettings, GamepadBindings, KeyBindings, SaveSlotData } from './types';

const SETTINGS_KEY = 'the_last_soul_settings_v1';
const SAVE_SLOT_PREFIX = 'the_last_soul_save_slot_';

export const DEFAULT_BINDINGS: KeyBindings = {
  left: 'KeyA',
  right: 'KeyD',
  jump: 'Space',
  dash: 'ShiftLeft',
  attack: 'KeyJ',
  heavyAttack: 'KeyK',
  interact: 'KeyE',
  soulPulse: 'KeyQ',
  bag: 'KeyI',
  pause: 'Escape',
};

export const DEFAULT_GAMEPAD_BINDINGS: GamepadBindings = {
  jump: 0, // Cross (✕)
  interact: 1, // Circle (○)
  attack: 2, // Square (□)
  heavyAttack: 3, // Triangle (△)
  bag: 4, // L1 -> Open/Close Bag
  switchWeapon: 5, // R1 -> Switch Weapon
  prevWeapon: 6, // L2 -> Prev Weapon
  nextWeapon: 7, // R2 -> Next Weapon
  pause: 9, // Options
};

export const DEFAULT_SETTINGS: GameSettings = {
  masterVolume: 0.78,
  musicVolume: 0.58,
  sfxVolume: 0.75,
  ambientVolume: 0.62,
  dialogueVolume: 0.55,
  language: 'en',
  fullscreen: false,
  resolutionScale: 'auto',
  vsync: true,
  screenShake: true,
  subtitles: true,
  dialogueSpeed: 'normal',
  bindings: { ...DEFAULT_BINDINGS },
  gamepadBindings: { ...DEFAULT_GAMEPAD_BINDINGS },
  muted: false,
  showTouchControls: 'auto',
  touchLayout: cloneDefaultTouchLayout(),
};

export function loadSettings(): GameSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) {
      return {
        ...DEFAULT_SETTINGS,
        bindings: { ...DEFAULT_BINDINGS },
        gamepadBindings: { ...DEFAULT_GAMEPAD_BINDINGS },
        touchLayout: cloneDefaultTouchLayout(),
      };
    }
    const parsed = JSON.parse(raw) as Partial<GameSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      bindings: {
        ...DEFAULT_BINDINGS,
        ...(parsed.bindings ?? {}),
      },
      gamepadBindings: {
        ...DEFAULT_GAMEPAD_BINDINGS,
        ...(parsed.gamepadBindings ?? {}),
      },
      touchLayout: mergeTouchLayout(parsed.touchLayout),
    };
  } catch {
    return {
      ...DEFAULT_SETTINGS,
      bindings: { ...DEFAULT_BINDINGS },
      gamepadBindings: { ...DEFAULT_GAMEPAD_BINDINGS },
      touchLayout: cloneDefaultTouchLayout(),
    };
  }
}

export function saveSettings(settings: GameSettings): void {
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadSaveSlot(slot: number): SaveSlotData | null {
  try {
    const raw = window.localStorage.getItem(`${SAVE_SLOT_PREFIX}${slot}`);
    if (!raw) return null;
    const data = JSON.parse(raw) as SaveSlotData;
    if (!data || typeof data.areaId !== 'string') return null;
    return data;
  } catch {
    return null;
  }
}

export function loadAllSaveSlots(): (SaveSlotData | null)[] {
  return [loadSaveSlot(0), loadSaveSlot(1), loadSaveSlot(2)];
}

export function writeSaveSlot(data: SaveSlotData): boolean {
  try {
    window.localStorage.setItem(
      `${SAVE_SLOT_PREFIX}${data.slot}`,
      JSON.stringify(data)
    );
    return true;
  } catch {
    return false;
  }
}

export function getMostRecentSave(): SaveSlotData | null {
  const slots = loadAllSaveSlots().filter((s): s is SaveSlotData => s !== null);
  if (slots.length === 0) return null;
  slots.sort(
    (a, b) => new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime()
  );
  return slots[0];
}

export function hasAnySave(): boolean {
  return getMostRecentSave() !== null;
}

export function deleteSaveSlot(slot: number): void {
  try {
    window.localStorage.removeItem(`${SAVE_SLOT_PREFIX}${slot}`);
  } catch {
    // Ignore
  }
}

export function formatKeyCode(code: string): string {
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  if (code === 'Space') return 'Space';
  if (code === 'ShiftLeft' || code === 'ShiftRight') return 'Shift';
  if (code === 'ArrowLeft') return '←';
  if (code === 'ArrowRight') return '→';
  if (code === 'ArrowUp') return '↑';
  if (code === 'ArrowDown') return '↓';
  if (code === 'Escape') return 'Esc';
  return code;
}

export function formatGamepadButton(index: number): string {
  switch (index) {
    case 0:
      return '✕';
    case 1:
      return '○';
    case 2:
      return '□';
    case 3:
      return '△';
    case 4:
      return 'L1';
    case 5:
      return 'R1';
    case 6:
      return 'L2';
    case 7:
      return 'R2';
    case 8:
      return 'Share';
    case 9:
      return 'Options';
    case 10:
      return 'L3';
    case 11:
      return 'R3';
    case 12:
      return '↑';
    case 13:
      return '↓';
    case 14:
      return '←';
    case 15:
      return '→';
    default:
      return `B${index}`;
  }
}

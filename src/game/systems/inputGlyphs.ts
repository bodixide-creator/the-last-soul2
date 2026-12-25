export type InputDeviceKind = 'keyboard' | 'ps' | 'xbox';

export interface InputGlyphMap {
  device: InputDeviceKind;
  move: string;
  jump: string;
  attack: string;
  heavy: string;
  dash: string;
  parry: string;
  interact: string;
  pause: string;
  bag: string;
  advance: string;
}

const KEYBOARD_GLYPHS: InputGlyphMap = {
  device: 'keyboard',
  move: 'A/D',
  jump: 'Space',
  attack: 'J',
  heavy: 'K',
  dash: 'L / C',
  parry: 'Shift',
  interact: 'E',
  pause: 'Esc',
  bag: 'I',
  advance: 'Space / E',
};

const PS_GLYPHS: InputGlyphMap = {
  device: 'ps',
  move: 'L-Stick / D-Pad',
  jump: '✕',
  attack: '□',
  heavy: '△',
  dash: 'R2',
  parry: 'L1',
  interact: '○',
  pause: 'Options',
  bag: 'Touchpad / L2',
  advance: '✕ / ○',
};

const XBOX_GLYPHS: InputGlyphMap = {
  device: 'xbox',
  move: 'L-Stick / D-Pad',
  jump: 'A',
  attack: 'X',
  heavy: 'Y',
  dash: 'RT',
  parry: 'LB',
  interact: 'B',
  pause: 'Menu',
  bag: 'View / LT',
  advance: 'A / B',
};

export function classifyGamepadId(id: string): InputDeviceKind {
  const low = id.toLowerCase();
  if (
    low.includes('playstation') ||
    low.includes('dualsense') ||
    low.includes('dualshock') ||
    low.includes('sony') ||
    low.includes('054c')
  ) {
    return 'ps';
  }
  return 'xbox';
}

export function detectActiveInputDevice(
  preferKeyboard = false
): InputDeviceKind {
  if (preferKeyboard) return 'keyboard';
  if (typeof navigator === 'undefined' || !navigator.getGamepads) return 'keyboard';
  try {
    const pads = navigator.getGamepads();
    for (let i = 0; i < pads.length; i++) {
      const p = pads[i];
      if (p && p.connected) {
        return classifyGamepadId(p.id || '');
      }
    }
  } catch {
    // ignore restricted iframe permissions
  }
  return 'keyboard';
}

export function getInputGlyphs(device: InputDeviceKind): InputGlyphMap {
  if (device === 'ps') return PS_GLYPHS;
  if (device === 'xbox') return XBOX_GLYPHS;
  return KEYBOARD_GLYPHS;
}

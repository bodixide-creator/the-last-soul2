import type { AreaId } from './types';

export interface DoorThemeDef {
  areaId: AreaId;
  sheet: 'act1' | 'act2' | 'procedural';
  cellIndex: 0 | 1 | 2 | 3;
  portalColor: string;
  portalCore: string;
  glowRgba: string;
  particleColor: string;
  leafKind: 'double' | 'portcullis' | 'shutter' | 'portal' | 'oak';
  renderScaleW: number;
  renderScaleH: number;
  labelEn: string;
  labelAr: string;
}

/**
 * Distinct stage-themed exit doorway design for all 10 areas (T4).
 * Generated true-alpha PNG frames live in:
 *   - doors_act1_final.png (2x2): 0=woods, 1=city, 2=station, 3=valley
 *   - doors_act2_final.png (2x2): 0=swamp, 1=fortress, 2=rooftop, 3=void
 * Interior bedroom door (prologue) & sunlit home exit (ending) use bespoke architectural lighting.
 */
export const DOOR_THEMES: Record<AreaId, DoorThemeDef> = {
  prologue: {
    areaId: 'prologue',
    sheet: 'procedural',
    cellIndex: 0,
    portalColor: '#dce8f6',
    portalCore: '#ffffff',
    glowRgba: 'rgba(220, 236, 252,',
    particleColor: '#eef4ff',
    leafKind: 'oak',
    renderScaleW: 1.0,
    renderScaleH: 1.0,
    labelEn: 'Bedroom Threshold',
    labelAr: 'عتبة الغرفة',
  },
  woods: {
    areaId: 'woods',
    sheet: 'act1',
    cellIndex: 0,
    portalColor: '#98c4a0',
    portalCore: '#e8f6e8',
    glowRgba: 'rgba(156, 206, 152,',
    particleColor: '#c8e4b6',
    leafKind: 'double',
    renderScaleW: 2.35,
    renderScaleH: 1.52,
    labelEn: 'Mossy Root Gate',
    labelAr: 'بوابة الجذور',
  },
  city: {
    areaId: 'city',
    sheet: 'act1',
    cellIndex: 1,
    portalColor: '#d9a45b',
    portalCore: '#fff0c8',
    glowRgba: 'rgba(232, 180, 96,',
    particleColor: '#f6d28a',
    leafKind: 'double',
    renderScaleW: 2.3,
    renderScaleH: 1.54,
    labelEn: 'Brass Arcade Arch',
    labelAr: 'قوس المدينة النحاسي',
  },
  station: {
    areaId: 'station',
    sheet: 'act1',
    cellIndex: 2,
    portalColor: '#7eb2be',
    portalCore: '#e2f4f8',
    glowRgba: 'rgba(130, 188, 202,',
    particleColor: '#b9e2ea',
    leafKind: 'shutter',
    renderScaleW: 2.3,
    renderScaleH: 1.5,
    labelEn: '10:15 Platform Gate',
    labelAr: 'بوابة رصيف 10:15',
  },
  valley: {
    areaId: 'valley',
    sheet: 'act1',
    cellIndex: 3,
    portalColor: '#9fc5e8',
    portalCore: '#eef7ff',
    glowRgba: 'rgba(158, 202, 240,',
    particleColor: '#d4e9ff',
    leafKind: 'portal',
    renderScaleW: 2.25,
    renderScaleH: 1.55,
    labelEn: 'Shattered Mirror Arch',
    labelAr: 'قوس المرآة المتصدّعة',
  },
  swamp: {
    areaId: 'swamp',
    sheet: 'act2',
    cellIndex: 0,
    portalColor: '#7fb59d',
    portalCore: '#e0f5ea',
    glowRgba: 'rgba(134, 202, 168,',
    particleColor: '#bde8d2',
    leafKind: 'portcullis',
    renderScaleW: 2.35,
    renderScaleH: 1.5,
    labelEn: 'Sunken Sluice Gate',
    labelAr: 'بوابة المستنقع الحجرية',
  },
  fortress: {
    areaId: 'fortress',
    sheet: 'act2',
    cellIndex: 1,
    portalColor: '#e88b48',
    portalCore: '#fff0c2',
    glowRgba: 'rgba(242, 146, 72,',
    particleColor: '#f9be72',
    leafKind: 'portcullis',
    renderScaleW: 2.4,
    renderScaleH: 1.56,
    labelEn: 'Ashen Citadel Gate',
    labelAr: 'بوابة قلعة الرماد',
  },
  rooftop: {
    areaId: 'rooftop',
    sheet: 'act2',
    cellIndex: 2,
    portalColor: '#f2cf8d',
    portalCore: '#fff9e6',
    glowRgba: 'rgba(246, 212, 138,',
    particleColor: '#ffebc2',
    leafKind: 'portal',
    renderScaleW: 1.95,
    renderScaleH: 1.38,
    labelEn: 'Dawn Limestone Arch',
    labelAr: 'قوس الفجر',
  },
  void: {
    areaId: 'void',
    sheet: 'act2',
    cellIndex: 3,
    portalColor: '#d8e8f8',
    portalCore: '#ffffff',
    glowRgba: 'rgba(220, 236, 255,',
    particleColor: '#f2f7ff',
    leafKind: 'portal',
    renderScaleW: 2.0,
    renderScaleH: 1.4,
    labelEn: 'Luminous Monolith Gate',
    labelAr: 'بوابة النور الأخيرة',
  },
  ending: {
    areaId: 'ending',
    sheet: 'procedural',
    cellIndex: 0,
    portalColor: '#ffebc2',
    portalCore: '#ffffff',
    glowRgba: 'rgba(255, 238, 198,',
    particleColor: '#fff6dd',
    leafKind: 'oak',
    renderScaleW: 1.0,
    renderScaleH: 1.0,
    labelEn: 'First Morning Door',
    labelAr: 'باب الصباح الأول',
  },
};

export type DoorTransitionPhase = 'opening' | 'walking' | 'fading' | 'done';

export interface DoorTransitionState {
  phase: DoorTransitionPhase;
  elapsed: number;
  targetArea: AreaId;
  doorX: number;
  doorY: number;
  doorW: number;
  doorH: number;
  startPlayerX: number;
  targetPlayerX: number;
  /** 0 = closed, 1 = wide open */
  openProgress: number;
  /** 0..1 cinematic glow bloom */
  glowIntensity: number;
  /** Camera zoom multiplier during step-through (1.0 -> 1.18) */
  camZoom: number;
  /** Fade overlay opacity (0 -> 1) */
  fadeAlpha: number;
  /** Current interpolated hero X during transition */
  playerX: number;
}

const OPEN_DURATION = 0.45;
const WALK_DURATION = 0.55;
const FADE_DURATION = 0.4;

function easeOutCubic(t: number): number {
  const u = Math.max(0, Math.min(1, t));
  return 1 - (1 - u) * (1 - u) * (1 - u);
}

function easeInOutQuad(t: number): number {
  const u = Math.max(0, Math.min(1, t));
  return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
}

export function createDoorTransition(
  targetArea: AreaId,
  doorX: number,
  doorY: number,
  doorW: number,
  doorH: number,
  playerX: number,
  playerW: number
): DoorTransitionState {
  return {
    phase: 'opening',
    elapsed: 0,
    targetArea,
    doorX,
    doorY,
    doorW,
    doorH,
    startPlayerX: playerX,
    targetPlayerX: doorX + doorW / 2 - playerW / 2,
    openProgress: 0,
    glowIntensity: 0.15,
    camZoom: 1,
    fadeAlpha: 0,
    playerX,
  };
}

export function stepDoorTransition(
  state: DoorTransitionState,
  dt: number
): DoorTransitionState {
  const next: DoorTransitionState = { ...state, elapsed: state.elapsed + Math.max(0, dt) };
  const tOpenEnd = OPEN_DURATION;
  const tWalkEnd = OPEN_DURATION + WALK_DURATION;
  const tFadeEnd = OPEN_DURATION + WALK_DURATION + FADE_DURATION;

  if (next.elapsed < tOpenEnd) {
    const u = easeOutCubic(next.elapsed / OPEN_DURATION);
    next.phase = 'opening';
    next.openProgress = u;
    next.glowIntensity = 0.15 + u * 0.65;
    next.camZoom = 1 + u * 0.08;
    next.fadeAlpha = 0;
    next.playerX = next.startPlayerX;
  } else if (next.elapsed < tWalkEnd) {
    const u = easeInOutQuad((next.elapsed - tOpenEnd) / WALK_DURATION);
    next.phase = 'walking';
    next.openProgress = 1;
    next.glowIntensity = 0.8 + u * 0.2;
    next.camZoom = 1.08 + u * 0.08;
    next.fadeAlpha = u * 0.25;
    next.playerX = next.startPlayerX + (next.targetPlayerX - next.startPlayerX) * u;
  } else if (next.elapsed < tFadeEnd) {
    const u = easeInOutQuad((next.elapsed - tWalkEnd) / FADE_DURATION);
    next.phase = 'fading';
    next.openProgress = 1;
    next.glowIntensity = 1;
    next.camZoom = 1.16 + u * 0.04;
    next.fadeAlpha = 0.25 + u * 0.75;
    next.playerX = next.targetPlayerX;
  } else {
    next.phase = 'done';
    next.openProgress = 1;
    next.glowIntensity = 1;
    next.camZoom = 1.2;
    next.fadeAlpha = 1;
    next.playerX = next.targetPlayerX;
  }
  return next;
}

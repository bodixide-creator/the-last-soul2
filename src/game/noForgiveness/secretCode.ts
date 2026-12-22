import type { NoForgivenessSave, PsychStageId, SecretDigitDef, SecretStageId } from './types';

/**
 * Fixed 8-digit password for the secret gate.
 * Derived canonically from 10:15 (the missed call) + 07:24 (the silent hour).
 * NEVER randomized between runs.
 */
export const SECRET_PASSWORD = '10150724';

export const NO_FORGIVENESS_SAVE_KEY = 'the_last_soul_no_forgiveness_v1';

/**
 * 8 fixed secret digits hidden subtly across the original campaign areas.
 * Each digit carries a small Roman numeral notch (I..VIII) so observant
 * players can infer the exact sequence without any direct tutorial UI.
 */
export const SECRET_DIGITS: SecretDigitDef[] = [
  {
    id: 'nf_digit_1',
    orderIndex: 1,
    orderNumeral: 'I',
    digit: '1',
    areaId: 'prologue',
    x: 940,
    y: 446,
    clueKind: 'clock',
    hintEn: 'I · 10:15',
    hintAr: 'I · ١٠:١٥',
  },
  {
    id: 'nf_digit_2',
    orderIndex: 2,
    orderNumeral: 'II',
    digit: '0',
    areaId: 'woods',
    x: 2480,
    y: 344,
    clueKind: 'engraving',
    hintEn: 'II · stone mark',
    hintAr: 'II · نقش الحجر',
  },
  {
    id: 'nf_digit_3',
    orderIndex: 3,
    orderNumeral: 'III',
    digit: '1',
    areaId: 'city',
    x: 1960,
    y: 378,
    clueKind: 'monitor',
    hintEn: 'III · cold screen',
    hintAr: 'III · شاشة باهتة',
  },
  {
    id: 'nf_digit_4',
    orderIndex: 4,
    orderNumeral: 'IV',
    digit: '5',
    areaId: 'station',
    x: 1460,
    y: 454,
    clueKind: 'letter',
    hintEn: 'IV · folded note',
    hintAr: 'IV · ورقة مطوية',
  },
  {
    id: 'nf_digit_5',
    orderIndex: 5,
    orderNumeral: 'V',
    digit: '0',
    areaId: 'valley',
    x: 2860,
    y: 356,
    clueKind: 'secretWall',
    hintEn: 'V · behind the arch',
    hintAr: 'V · خلف الجدار',
  },
  {
    id: 'nf_digit_6',
    orderIndex: 6,
    orderNumeral: 'VI',
    digit: '7',
    areaId: 'swamp',
    x: 2620,
    y: 444,
    clueKind: 'pillar',
    hintEn: 'VI · rusted notch',
    hintAr: 'VI · علامة الصدأ',
  },
  {
    id: 'nf_digit_7',
    orderIndex: 7,
    orderNumeral: 'VII',
    digit: '2',
    areaId: 'fortress',
    x: 3180,
    y: 312,
    clueKind: 'highLedge',
    hintEn: 'VII · upper ledge',
    hintAr: 'VII · الحافة العليا',
  },
  {
    id: 'nf_digit_8',
    orderIndex: 8,
    orderNumeral: 'VIII',
    digit: '4',
    areaId: 'void',
    x: 1740,
    y: 416,
    clueKind: 'flicker',
    flicker: true,
    hintEn: 'VIII · flicker',
    hintAr: 'VIII · ومضة قصيرة',
  },
];

export const SECRET_STAGE_ORDER: SecretStageId[] = [
  'nf_awakening',
  'nf_left_behind',
  'nf_no_escape',
  'nf_child',
  'nf_created',
  'nf_drowned',
  'nf_everyone',
  'nf_no_forgiveness',
];

export function validateSecretPassword(input: string): boolean {
  const cleaned = input.replace(/\D/g, '');
  return cleaned.length === 8 && cleaned === SECRET_PASSWORD;
}

export function getCanonicalPasswordFromDigits(): string {
  return [...SECRET_DIGITS]
    .sort((a, b) => a.orderIndex - b.orderIndex)
    .map((d) => d.digit)
    .join('');
}

export function createDefaultNfSave(): NoForgivenessSave {
  return {
    version: 1,
    discoveredDigits: [],
    unlocked: false,
    completed: false,
    currentStageId: 'nf_awakening',
    unlockedStages: ['nf_awakening'],
    visitedStages: [],
    collectedAudioLogs: [],
    seenScenes: [],
    worldFlags: {},
    choiceHistory: {},
    psychStage: 'denial',
    updatedAt: new Date().toISOString(),
  };
}

function getStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function loadNfSave(): NoForgivenessSave {
  const store = getStorage();
  if (!store) return createDefaultNfSave();
  try {
    const raw = store.getItem(NO_FORGIVENESS_SAVE_KEY);
    if (!raw) return createDefaultNfSave();
    const parsed = JSON.parse(raw) as Partial<NoForgivenessSave>;
    const def = createDefaultNfSave();
    return {
      version: 1,
      discoveredDigits: Array.isArray(parsed.discoveredDigits)
        ? parsed.discoveredDigits.filter((id) => typeof id === 'string')
        : def.discoveredDigits,
      unlocked: Boolean(parsed.unlocked),
      completed: Boolean(parsed.completed),
      currentStageId: SECRET_STAGE_ORDER.includes(parsed.currentStageId as SecretStageId)
        ? (parsed.currentStageId as SecretStageId)
        : 'nf_awakening',
      unlockedStages: Array.isArray(parsed.unlockedStages) && parsed.unlockedStages.length > 0
        ? parsed.unlockedStages.filter((id): id is SecretStageId => SECRET_STAGE_ORDER.includes(id as SecretStageId))
        : ['nf_awakening'],
      visitedStages: Array.isArray(parsed.visitedStages)
        ? parsed.visitedStages.filter((id): id is SecretStageId => SECRET_STAGE_ORDER.includes(id as SecretStageId))
        : [],
      collectedAudioLogs: Array.isArray(parsed.collectedAudioLogs)
        ? parsed.collectedAudioLogs.filter((id) => typeof id === 'string')
        : [],
      seenScenes: Array.isArray(parsed.seenScenes)
        ? parsed.seenScenes.filter((id) => typeof id === 'string')
        : [],
      worldFlags: parsed.worldFlags && typeof parsed.worldFlags === 'object' ? { ...parsed.worldFlags } : {},
      choiceHistory: parsed.choiceHistory && typeof parsed.choiceHistory === 'object' ? { ...parsed.choiceHistory } : {},
      psychStage: (parsed.psychStage as PsychStageId) || 'denial',
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : def.updatedAt,
    };
  } catch {
    return createDefaultNfSave();
  }
}

export function saveNfSave(data: NoForgivenessSave): void {
  const store = getStorage();
  if (!store) return;
  try {
    const payload: NoForgivenessSave = {
      ...data,
      updatedAt: new Date().toISOString(),
    };
    store.setItem(NO_FORGIVENESS_SAVE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }
}

export function recordDiscoveredDigit(digitId: string): { save: NoForgivenessSave; isNew: boolean } {
  const current = loadNfSave();
  if (current.discoveredDigits.includes(digitId)) {
    return { save: current, isNew: false };
  }
  const next: NoForgivenessSave = {
    ...current,
    discoveredDigits: [...current.discoveredDigits, digitId],
  };
  saveNfSave(next);
  return { save: next, isNew: true };
}

export function unlockNoForgivenessChapter(): NoForgivenessSave {
  const current = loadNfSave();
  const next: NoForgivenessSave = {
    ...current,
    unlocked: true,
    unlockedStages: current.unlockedStages.includes('nf_awakening')
      ? current.unlockedStages
      : ['nf_awakening', ...current.unlockedStages],
  };
  saveNfSave(next);
  return next;
}

export function markNfStageUnlocked(stageId: SecretStageId, psychStage: PsychStageId): NoForgivenessSave {
  const current = loadNfSave();
  const unlockedStages = current.unlockedStages.includes(stageId)
    ? current.unlockedStages
    : [...current.unlockedStages, stageId];
  const visitedStages = current.visitedStages.includes(stageId)
    ? current.visitedStages
    : [...current.visitedStages, stageId];
  const next: NoForgivenessSave = {
    ...current,
    currentStageId: stageId,
    unlockedStages,
    visitedStages,
    psychStage,
  };
  saveNfSave(next);
  return next;
}

export function isNoForgivenessUnlocked(): boolean {
  return loadNfSave().unlocked;
}

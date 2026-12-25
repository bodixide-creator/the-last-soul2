export interface PortraitAtlasRef {
  sheet: 'a' | 'b';
  col: number; // 0..3
  row: number; // 0..1
}

export const PORTRAIT_SHEET_URLS = {
  a: '/src/assets/images/portraits_cast_a.png',
  b: '/src/assets/images/portraits_cast_b.png',
} as const;

/**
 * Maps every speaking character across Part I, Part II (The Way Back),
 * Memory Museum, and Season 2 (NO FORGIVENESS) to a cohesive 256x256 pixel-art bust portrait.
 */
export const SPEAKER_PORTRAIT_MAP: Record<string, PortraitAtlasRef> = {
  // Part I speakers
  hero: { sheet: 'a', col: 0, row: 0 },
  mother: { sheet: 'a', col: 1, row: 0 },
  love: { sheet: 'a', col: 2, row: 0 },
  denial: { sheet: 'b', col: 1, row: 0 },
  greed: { sheet: 'b', col: 2, row: 0 },
  envy: { sheet: 'b', col: 3, row: 0 },
  apathy: { sheet: 'b', col: 0, row: 1 },
  wrath: { sheet: 'b', col: 1, row: 1 },
  despair: { sheet: 'b', col: 2, row: 1 },

  // Part II speakers (The Way Back)
  karim: { sheet: 'a', col: 0, row: 0 },
  youssef: { sheet: 'a', col: 3, row: 0 },

  // Season 2 speakers (NO FORGIVENESS)
  kareem: { sheet: 'a', col: 0, row: 0 },
  mara: { sheet: 'a', col: 0, row: 1 },
  witness: { sheet: 'a', col: 1, row: 1 },
  child: { sheet: 'a', col: 2, row: 1 },
  keeper: { sheet: 'a', col: 3, row: 1 },
  mother_echo: { sheet: 'a', col: 1, row: 0 },
  final_judge: { sheet: 'b', col: 0, row: 0 },
  abandoned: { sheet: 'b', col: 2, row: 1 },
  consequence: { sheet: 'b', col: 1, row: 1 },
  last_memory: { sheet: 'a', col: 2, row: 0 },
  unknown: { sheet: 'b', col: 3, row: 1 },
};

export function getSpeakerPortraitRef(speakerId: string | undefined): PortraitAtlasRef | null {
  if (!speakerId) return null;
  const key = speakerId.trim().toLowerCase();
  return SPEAKER_PORTRAIT_MAP[key] ?? null;
}

export function getPortraitBackgroundStyle(ref: PortraitAtlasRef): {
  backgroundImage: string;
  backgroundSize: string;
  backgroundPosition: string;
} {
  const url = PORTRAIT_SHEET_URLS[ref.sheet];
  const xPct = (ref.col / 3) * 100;
  const yPct = ref.row * 100;
  return {
    backgroundImage: `url(${url})`,
    backgroundSize: '400% 200%',
    backgroundPosition: `${xPct}% ${yPct}%`,
  };
}

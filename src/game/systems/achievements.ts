import type { AreaId, BossId, SaveSlotData } from '../types';
import type { WayBackProgress } from '../wayBack/data';
import { ALL_CHESTS } from './chests';
import { BESTIARY_ENTRIES } from './bestiary';

export interface ChapterDef {
  areaId: AreaId;
  index: number;
  titleEn: string;
  titleAr: string;
  conceptEn: string;
  conceptAr: string;
  bossId?: BossId;
}

export interface AchievementDef {
  id: string;
  titleEn: string;
  titleAr: string;
  descEn: string;
  descAr: string;
  unlocked: boolean;
  progressText?: string;
}

export const CAMPAIGN_AREA_ORDER: AreaId[] = [
  'prologue',
  'woods',
  'city',
  'station',
  'valley',
  'swamp',
  'fortress',
  'rooftop',
  'void',
  'ending',
];

export const CHAPTER_LIST: ChapterDef[] = [
  { areaId: 'prologue', index: 0, titleEn: 'The Empty Room', titleAr: 'الغرفة الفارغة', conceptEn: 'Awakening', conceptAr: 'اليقظة' },
  { areaId: 'woods', index: 1, titleEn: 'The Forgotten Woods', titleAr: 'الغابة المنسية', conceptEn: 'Denial', conceptAr: 'الإنكار', bossId: 'denial' },
  { areaId: 'city', index: 2, titleEn: 'The Hollow City', titleAr: 'المدينة الجوفاء', conceptEn: 'Greed', conceptAr: 'الجشع', bossId: 'greed' },
  { areaId: 'station', index: 3, titleEn: 'The Last Station', titleAr: 'المحطة الأخيرة', conceptEn: '10:15 PM', conceptAr: '10:15 مساءً' },
  { areaId: 'valley', index: 4, titleEn: 'The Pale Valley', titleAr: 'الوادي الشاحب', conceptEn: 'Envy', conceptAr: 'الحسد', bossId: 'envy' },
  { areaId: 'swamp', index: 5, titleEn: 'The Silent Swamp', titleAr: 'المستنقع الصامت', conceptEn: 'Apathy', conceptAr: 'اللامبالاة', bossId: 'apathy' },
  { areaId: 'fortress', index: 6, titleEn: 'The Ashen Fortress', titleAr: 'قلعة الرماد', conceptEn: 'Wrath', conceptAr: 'الغضب', bossId: 'wrath' },
  { areaId: 'rooftop', index: 7, titleEn: 'Above The Noise', titleAr: 'فوق الضجيج', conceptEn: '5:00 AM', conceptAr: '5:00 الفجر' },
  { areaId: 'void', index: 8, titleEn: 'The Last Void', titleAr: 'الفراغ الأخير', conceptEn: 'Despair', conceptAr: 'اليأس', bossId: 'despair' },
];

/**
 * Returns every campaign chapter unlocked across all save slots.
 * Prologue is always available for replay.
 */
export function getUnlockedChapterIds(saves: Array<SaveSlotData | null>): Set<AreaId> {
  let furthest = 0;
  for (const s of saves) {
    if (!s) continue;
    const idx = CAMPAIGN_AREA_ORDER.indexOf(s.areaId);
    if (idx > furthest) furthest = idx;
  }
  const unlocked = new Set<AreaId>();
  for (const ch of CHAPTER_LIST) {
    const chIdx = CAMPAIGN_AREA_ORDER.indexOf(ch.areaId);
    if (chIdx <= furthest) unlocked.add(ch.areaId);
  }
  unlocked.add('prologue');
  return unlocked;
}

export const PART1_CLEARED_KEY = 'the_last_soul_part1_cleared_v1';

/**
 * Persists that the player has cleared Part I (defeated Despair or reached the ending).
 */
export function markPart1Cleared(): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(PART1_CLEARED_KEY, '1');
  } catch {
    // ignore storage errors
  }
}

/**
 * Returns true once the player finishes all stages of Part I in any save slot
 * or via the persistent clear flag, unlocking Part II (The Way Back + Memory Museum).
 */
export function hasCompletedPart1(saves: Array<SaveSlotData | null>): boolean {
  if (typeof localStorage !== 'undefined') {
    try {
      if (localStorage.getItem(PART1_CLEARED_KEY) === '1') return true;
    } catch {
      // ignore storage errors
    }
  }
  for (const s of saves) {
    if (!s) continue;
    if (s.areaId === 'ending') return true;
    if ((s.defeatedBosses ?? []).includes('despair')) return true;
  }
  return false;
}

/**
 * Evaluates 10 milestones deterministically from live save slots and Way Back progress.
 */
export function evaluateAchievements(
  saves: Array<SaveSlotData | null>,
  wayBack: WayBackProgress
): AchievementDef[] {
  let furthest = -1;
  const defeatedBosses = new Set<BossId>();
  const openedChests = new Set<string>();
  const encountered = new Set<string>();

  for (const s of saves) {
    if (!s) continue;
    const idx = CAMPAIGN_AREA_ORDER.indexOf(s.areaId);
    if (idx > furthest) furthest = idx;
    for (const b of s.defeatedBosses ?? []) {
      defeatedBosses.add(b);
      encountered.add(b);
    }
    for (const c of s.openedChests ?? []) openedChests.add(c);
    for (const e of s.encounteredEnemies ?? []) encountered.add(e);
  }

  const chestCount = openedChests.size;
  const totalChests = ALL_CHESTS.length;
  const bestiaryCount = encountered.size;
  const totalBestiary = BESTIARY_ENTRIES.length;
  const keepsakeCount = wayBack.collectedKeepsakes.length;

  return [
    {
      id: 'ach_first_step',
      titleEn: 'First Step Outside',
      titleAr: 'الخطوة الأولى',
      descEn: 'Leave the quiet room and enter the Forgotten Woods.',
      descAr: 'غادر الغرفة الهادئة وادخل الغابة المنسية.',
      unlocked: furthest >= 1,
    },
    {
      id: 'ach_denial',
      titleEn: 'Voice Beyond Denial',
      titleAr: 'تجاوز الإنكار',
      descEn: 'Silence the Shadow of Denial.',
      descAr: 'اهزم ظلّ الإنكار في الغابة المنسية.',
      unlocked: defeatedBosses.has('denial'),
    },
    {
      id: 'ach_greed',
      titleEn: 'Letting Go',
      titleAr: 'التخلّي',
      descEn: 'Silence the Shadow of Greed.',
      descAr: 'اهزم ظلّ الجشع في المدينة الجوفاء.',
      unlocked: defeatedBosses.has('greed'),
    },
    {
      id: 'ach_wrath',
      titleEn: 'Cool Embers',
      titleAr: 'جمرٌ هادئ',
      descEn: 'Silence the Shadow of Wrath.',
      descAr: 'اهزم ظلّ الغضب في قلعة الرماد.',
      unlocked: defeatedBosses.has('wrath'),
    },
    {
      id: 'ach_despair',
      titleEn: 'Toward First Light',
      titleAr: 'نحو أول ضوء',
      descEn: 'Defeat the Shadow of Despair or reach the ending.',
      descAr: 'اهزم ظلّ اليأس أو صل إلى نهاية الرحلة.',
      unlocked: defeatedBosses.has('despair') || furthest >= 9,
    },
    {
      id: 'ach_chest_3',
      titleEn: 'Keepsake Seeker',
      titleAr: 'باحث الذخائر',
      descEn: 'Open 3 treasure chests across the campaign.',
      descAr: 'افتح ثلاثة صناديق كنز خلال الرحلة.',
      unlocked: chestCount >= 3,
      progressText: `${Math.min(3, chestCount)}/3`,
    },
    {
      id: 'ach_chest_all',
      titleEn: 'Archivist of Echoes',
      titleAr: 'حافظ الأصداء',
      descEn: 'Open every treasure chest in the campaign.',
      descAr: 'افتح جميع صناديق الكنز في العالم.',
      unlocked: chestCount >= totalChests,
      progressText: `${chestCount}/${totalChests}`,
    },
    {
      id: 'ach_bestiary_6',
      titleEn: 'Field Scholar',
      titleAr: 'باحث الظلال',
      descEn: 'Record 6 entries in the Bestiary.',
      descAr: 'سجّل ستّة أطياف أو زعماء في الدليل.',
      unlocked: bestiaryCount >= 6,
      progressText: `${Math.min(6, bestiaryCount)}/6`,
    },
    {
      id: 'ach_bestiary_all',
      titleEn: 'Complete Bestiary',
      titleAr: 'الدليل الكامل',
      descEn: 'Record every enemy and boss in the Bestiary.',
      descAr: 'سجّل جميع الأعداء والزعماء في الدليل.',
      unlocked: bestiaryCount >= totalBestiary,
      progressText: `${bestiaryCount}/${totalBestiary}`,
    },
    {
      id: 'ach_wayback_all',
      titleEn: 'The Way Back Home',
      titleAr: 'طريق العودة',
      descEn: 'Gather all 6 keepsakes in Part II: The Way Back.',
      descAr: 'اجمع التذكارات الستّة في الفصل الثاني: طريق العودة.',
      unlocked: keepsakeCount >= 6,
      progressText: `${Math.min(6, keepsakeCount)}/6`,
    },
  ];
}

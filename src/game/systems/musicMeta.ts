import { SOUNDTRACK_SCORES, type MusicThemeId, type ThemeScore } from '../soundtrack';
import type { AreaId } from '../types';

export interface MusicMetaEntry {
  themeId: MusicThemeId;
  titleEn: string;
  titleAr: string;
  leitmotif: 'karim_memory' | 'grief_echo' | 'dawn_bloom' | 'shadow_pulse' | 'secret_chapter';
  layers: number;
}

/**
 * Computes exact loop duration in seconds for a layered ThemeScore.
 */
export function computeThemeLoopSeconds(score: ThemeScore): number {
  const beats = score.steps / score.stepsPerBeat;
  return (beats / score.bpm) * 60;
}

/**
 * Selects escalated boss theme smoothly when crossing into later combat phases.
 */
export function selectBossMusicTheme(phase: number): MusicThemeId {
  return phase >= 2 ? 'boss_intense' : 'boss';
}

export const AREA_MUSIC_MAP: Record<AreaId, MusicThemeId> = {
  prologue: 'prologue',
  woods: 'woods',
  city: 'city',
  station: 'station',
  valley: 'valley',
  swamp: 'swamp',
  fortress: 'fortress',
  rooftop: 'rooftop',
  void: 'void',
  ending: 'ending',
};

export const MUSIC_METADATA: Record<string, MusicMetaEntry> = {
  menu: { themeId: 'menu', titleEn: "Karim's Memory", titleAr: 'ذاكرة كريم', leitmotif: 'karim_memory', layers: SOUNDTRACK_SCORES.menu.tracks.length + 1 },
  prologue: { themeId: 'prologue', titleEn: 'The Silent Room', titleAr: 'الغرفة الصامتة', leitmotif: 'karim_memory', layers: SOUNDTRACK_SCORES.prologue.tracks.length + 1 },
  woods: { themeId: 'woods', titleEn: 'Mist & Lanterns', titleAr: 'الضباب والفوانيس', leitmotif: 'grief_echo', layers: SOUNDTRACK_SCORES.woods.tracks.length + 1 },
  city: { themeId: 'city', titleEn: 'Hollow Avenues', titleAr: 'شوارع خاوية', leitmotif: 'grief_echo', layers: SOUNDTRACK_SCORES.city.tracks.length + 1 },
  station: { themeId: 'station', titleEn: 'Last Train at Midnight', titleAr: 'آخر قطار منتصف الليل', leitmotif: 'karim_memory', layers: SOUNDTRACK_SCORES.station.tracks.length + 1 },
  valley: { themeId: 'valley', titleEn: 'Pale Wind', titleAr: 'ريح شاحبة', leitmotif: 'grief_echo', layers: SOUNDTRACK_SCORES.valley.tracks.length + 1 },
  swamp: { themeId: 'swamp', titleEn: 'Still Water', titleAr: 'ماء ساكن', leitmotif: 'grief_echo', layers: SOUNDTRACK_SCORES.swamp.tracks.length + 1 },
  fortress: { themeId: 'fortress', titleEn: 'Halls of Ash', titleAr: 'قاعات الرماد', leitmotif: 'shadow_pulse', layers: SOUNDTRACK_SCORES.fortress.tracks.length + 1 },
  rooftop: { themeId: 'rooftop', titleEn: 'First Light', titleAr: 'الخيط الأول للفجر', leitmotif: 'dawn_bloom', layers: SOUNDTRACK_SCORES.rooftop.tracks.length + 1 },
  void: { themeId: 'void', titleEn: 'Final Echo', titleAr: 'الصدى الأخير', leitmotif: 'shadow_pulse', layers: SOUNDTRACK_SCORES.void.tracks.length + 1 },
  boss: { themeId: 'boss', titleEn: 'Confronting the Shadow', titleAr: 'مواجهة الظلّ', leitmotif: 'shadow_pulse', layers: SOUNDTRACK_SCORES.boss.tracks.length + 1 },
  boss_intense: { themeId: 'boss_intense', titleEn: 'Shattered Resolve', titleAr: 'ذروة المواجهة', leitmotif: 'shadow_pulse', layers: SOUNDTRACK_SCORES.boss_intense.tracks.length + 1 },
  ending: { themeId: 'ending', titleEn: 'A Quiet Morning', titleAr: 'صباح هادئ', leitmotif: 'dawn_bloom', layers: SOUNDTRACK_SCORES.ending.tracks.length + 1 },
  way_back: { themeId: 'way_back', titleEn: 'The Way Back', titleAr: 'طريق العودة', leitmotif: 'dawn_bloom', layers: SOUNDTRACK_SCORES.way_back.tracks.length + 1 },
  memory_museum: { themeId: 'memory_museum', titleEn: 'Gallery of Keepsakes', titleAr: 'رواق الذكريات', leitmotif: 'karim_memory', layers: SOUNDTRACK_SCORES.memory_museum.tracks.length + 1 },
};

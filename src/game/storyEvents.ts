import type { AreaId, BossId, Rect } from './types';

export type StoryTriggerType =
  | 'interact'
  | 'zone'
  | 'bossDefeated'
  | 'doorOpen'
  | 'itemUsed';

export type StoryPropKind =
  | 'mirror'
  | 'teacup'
  | 'letter'
  | 'phone'
  | 'album'
  | 'curtain'
  | 'lantern'
  | 'tape'
  | 'brazier'
  | 'anchor';

export interface StoryPropDef {
  id: string;
  areaId: AreaId;
  eventKind: 'cutscene' | 'ghost';
  /** Matches the persisted ID in engine.triggeredEvents */
  eventId: string;
  triggerType: StoryTriggerType;
  propKind: StoryPropKind;
  /** Solid ground X/Y anchor (feet/base sits directly on y) */
  x: number;
  y: number;
  /** Required boss defeated before this prop unlocks (for bossDefeated triggers) */
  bossId?: BossId;
  dialogueId?: string;
  cutsceneId?: string;
  character?: 'mother' | 'love';
  pose?: 'idle' | 'sit' | 'reach';
  disappearAfter?: boolean;
  labelEn: string;
  labelAr: string;
}

/**
 * Canonical T3 safe event map (approved in STORY_BIBLE.md — Gate 2).
 * Every blind mid-jump / mid-combat tripwire is replaced by either:
 *   - 'interact'     : physical glowing world prop placed on a calm obstacle-free platform
 *   - 'bossDefeated' : memory anchor unlocked only after the boss fight ends safely
 *   - 'zone'         : guarded safe sanctuary (requires onGround, calm, no nearby enemies)
 */
export const STORY_EVENTS_BY_AREA: Record<AreaId, StoryPropDef[]> = {
  prologue: [
    {
      id: 'story_prologue_mother',
      areaId: 'prologue',
      eventKind: 'ghost',
      eventId: 'ghost_prologue_mother',
      triggerType: 'zone',
      propKind: 'lantern',
      x: 803,
      y: 554,
      dialogueId: 'prologue_mother',
      character: 'mother',
      pose: 'idle',
      disappearAfter: false,
      labelEn: 'Speak',
      labelAr: 'تحدّث',
    },
  ],

  woods: [
    // First meeting with Love — shifted to calm enemy-free, obstacle-free overlook (1840..2100@486)
    {
      id: 'story_woods_love',
      areaId: 'woods',
      eventKind: 'ghost',
      eventId: 'ghost_love_woods',
      triggerType: 'interact',
      propKind: 'lantern',
      x: 1970,
      y: 486,
      dialogueId: 'love_woods',
      character: 'love',
      pose: 'idle',
      disappearAfter: true,
      labelEn: 'Remember Her Voice',
      labelAr: 'تذكّر صوتها',
    },
    // Deepening echo — safe sanctuary (5260..5620@520), clear of charger@2500 & watcher@3080
    {
      id: 'story_woods_echo',
      areaId: 'woods',
      eventKind: 'cutscene',
      eventId: 'trig_scene_woods_echo',
      triggerType: 'interact',
      propKind: 'mirror',
      x: 5440,
      y: 520,
      cutsceneId: 'scene_woods_echo',
      labelEn: 'Inspect Cracked Mirror',
      labelAr: 'تفحص المرآة المتشقّقة',
    },
  ],

  city: [
    // FIRST reveal of Father's death & Karim's name — safe overlook (2970..3290@472)
    {
      id: 'story_city_mother',
      areaId: 'city',
      eventKind: 'ghost',
      eventId: 'ghost_mother_city',
      triggerType: 'interact',
      propKind: 'teacup',
      x: 3055,
      y: 472,
      dialogueId: 'mother_city',
      character: 'mother',
      pose: 'idle',
      disappearAfter: true,
      labelEn: 'Warm Teacup',
      labelAr: 'كوب شاي دافئ',
    },
    // Late shifts & warm tea flashback — calm right end of same overlook (170px clear)
    {
      id: 'story_city_letter',
      areaId: 'city',
      eventKind: 'cutscene',
      eventId: 'trig_scene_mother_letter',
      triggerType: 'interact',
      propKind: 'letter',
      x: 3225,
      y: 472,
      cutsceneId: 'scene_mother_letter',
      labelEn: 'Read Desk Letter',
      labelAr: 'اقرأ رسالة المكتب',
    },
  ],

  station: [
    // Waiting outside in the storm — safe early platform edge (217px clear of spikes@1457)
    {
      id: 'story_station_love',
      areaId: 'station',
      eventKind: 'ghost',
      eventId: 'ghost_love_station',
      triggerType: 'interact',
      propKind: 'lantern',
      x: 1240,
      y: 520,
      dialogueId: 'love_station',
      character: 'love',
      pose: 'idle',
      disappearAfter: true,
      labelEn: 'Waiting Bench',
      labelAr: 'مقعد الانتظار',
    },
    // 10:15 missed call (trimmed of crash spoiler) — quiet end before exit (610px past watcher@3470)
    {
      id: 'story_station_call',
      areaId: 'station',
      eventKind: 'cutscene',
      eventId: 'trig_scene_call',
      triggerType: 'interact',
      propKind: 'phone',
      x: 4080,
      y: 520,
      cutsceneId: 'scene_call',
      labelEn: '10:15 Payphone',
      labelAr: 'هاتف العاشرة والربع',
    },
  ],

  valley: [
    // Feeling behind vs others — safe overlook (3280..3540@448)
    {
      id: 'story_valley_love',
      areaId: 'valley',
      eventKind: 'ghost',
      eventId: 'ghost_love_valley',
      triggerType: 'interact',
      propKind: 'letter',
      x: 3340,
      y: 448,
      dialogueId: 'love_valley',
      character: 'love',
      pose: 'sit',
      disappearAfter: true,
      labelEn: 'Faded Frame',
      labelAr: 'إطار باهت',
    },
    // Scrolling & cropping himself out of photos — same safe overlook (140px clear)
    {
      id: 'story_valley_comparison',
      areaId: 'valley',
      eventKind: 'cutscene',
      eventId: 'trig_scene_comparison',
      triggerType: 'interact',
      propKind: 'album',
      x: 3480,
      y: 448,
      cutsceneId: 'scene_comparison',
      labelEn: 'Torn Photo Album',
      labelAr: 'ألبوم صور ممزّق',
    },
  ],

  swamp: [
    // Hospital morning & closing curtains — dry stone sanctuary (3310..3730@528)
    {
      id: 'story_swamp_hospital',
      areaId: 'swamp',
      eventKind: 'cutscene',
      eventId: 'trig_scene_hospital_rain',
      triggerType: 'interact',
      propKind: 'curtain',
      x: 3520,
      y: 528,
      cutsceneId: 'scene_hospital_rain',
      labelEn: 'Closed Curtains',
      labelAr: 'الستائر المغلقة',
    },
    // Voicemails & emotional absolution — safe platform before Apathy (5490..5790@520)
    {
      id: 'story_swamp_love',
      areaId: 'swamp',
      eventKind: 'ghost',
      eventId: 'ghost_love_swamp',
      triggerType: 'interact',
      propKind: 'tape',
      x: 5640,
      y: 520,
      dialogueId: 'love_swamp',
      character: 'love',
      pose: 'idle',
      disappearAfter: true,
      labelEn: 'Saved Voicemail',
      labelAr: 'رسالة صوتية محفوظة',
    },
  ],

  fortress: [
    // Mother promises the truth AFTER defeating Wrath — safe overlook (2980..3300@472)
    {
      id: 'story_fortress_mother',
      areaId: 'fortress',
      eventKind: 'ghost',
      eventId: 'ghost_mother_fortress',
      triggerType: 'interact',
      propKind: 'brazier',
      x: 3140,
      y: 472,
      dialogueId: 'mother_fortress',
      character: 'mother',
      pose: 'reach',
      disappearAfter: true,
      labelEn: 'Speak with Mother',
      labelAr: 'تحدّث إلى الأم',
    },
    // Road truth climax — unlocked ONLY AFTER defeating Wrath inside cleared arena (6100..7540@520)
    {
      id: 'story_fortress_truth',
      areaId: 'fortress',
      eventKind: 'cutscene',
      eventId: 'trig_scene_truth',
      triggerType: 'bossDefeated',
      bossId: 'wrath',
      propKind: 'anchor',
      x: 6520,
      y: 520,
      cutsceneId: 'scene_truth',
      labelEn: 'Recall That Night',
      labelAr: 'استعد تلك الليلة',
    },
  ],

  rooftop: [
    // Merged single unified rooftop scene — calm dawn ledge (1940..2560@520)
    {
      id: 'story_rooftop_dawn',
      areaId: 'rooftop',
      eventKind: 'cutscene',
      eventId: 'trig_scene_rooftop',
      triggerType: 'interact',
      propKind: 'lantern',
      x: 2240,
      y: 520,
      cutsceneId: 'scene_rooftop',
      character: 'mother',
      pose: 'idle',
      disappearAfter: false,
      labelEn: 'Stand at the Ledge',
      labelAr: 'قف عند الحافة',
    },
  ],

  void: [],
  ending: [],
};

export interface SafeZoneCheckInput {
  onGround: boolean;
  attackTimer: number;
  dashTimer: number;
  hurtTimer: number;
  bossActive: boolean;
  playerCenterX: number;
  enemyXs: number[];
  hazardXs: number[];
}

/**
 * Prevents automatic 'zone' narrative events from ever hijacking control
 * mid-jump, while hurt/dashing/attacking, during boss fights, or beside active threats.
 */
export function isSafeZoneTrigger(input: SafeZoneCheckInput): boolean {
  if (!input.onGround) return false;
  if (input.attackTimer > 0 || input.dashTimer > 0 || input.hurtTimer > 0) return false;
  if (input.bossActive) return false;
  for (const ex of input.enemyXs) {
    if (Math.abs(ex - input.playerCenterX) < 360) return false;
  }
  for (const hx of input.hazardXs) {
    if (Math.abs(hx - input.playerCenterX) < 140) return false;
  }
  return true;
}

export function isStoryPropUnlocked(
  prop: StoryPropDef,
  defeatedBosses: ReadonlySet<BossId>
): boolean {
  if (prop.triggerType === 'bossDefeated') {
    return Boolean(prop.bossId && defeatedBosses.has(prop.bossId));
  }
  return true;
}

export function findStoryPropInteraction(
  props: readonly StoryPropDef[],
  triggeredEvents: ReadonlySet<string>,
  defeatedBosses: ReadonlySet<BossId>,
  player: Rect,
  maxDist = 74
): StoryPropDef | null {
  const px = player.x + player.w / 2;
  const py = player.y + player.h / 2;
  let best: StoryPropDef | null = null;
  let bestDist = maxDist;
  for (const prop of props) {
    if (prop.triggerType !== 'interact' && prop.triggerType !== 'bossDefeated') continue;
    if (triggeredEvents.has(prop.eventId)) continue;
    if (!isStoryPropUnlocked(prop, defeatedBosses)) continue;
    const d = Math.hypot(px - prop.x, py - (prop.y - 26));
    if (d <= bestDist) {
      bestDist = d;
      best = prop;
    }
  }
  return best;
}

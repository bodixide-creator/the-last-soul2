import type { AreaId, BossId, SaveSlotData } from '../types';

export interface MuseumExhibit {
  id: string;
  x2d: number; // horizontal center inside the 2D gallery hall (px at 720p virtual height)
  artSrc: string; // authentic painted pixel-art scene from The Last Soul
  accentHex: string;
  masteredAreaIds?: AreaId[];
  masteredBossId?: BossId;
  titleEn: string;
  titleAr: string;
  subtitleEn: string;
  subtitleAr: string;
  textEn: string;
  textAr: string;
}

const AREA_ORDER: AreaId[] = [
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

/**
 * Returns the IDs of gallery paintings earned as "Mastered" based on real
 * player progress aggregated across all save slots.
 */
export function getMasteredExhibitIds(saves: Array<SaveSlotData | null>): Set<string> {
  const mastered = new Set<string>();
  let furthestAreaIdx = -1;
  const defeatedBosses = new Set<BossId>();

  for (const s of saves) {
    if (!s) continue;
    const idx = AREA_ORDER.indexOf(s.areaId);
    if (idx > furthestAreaIdx) furthestAreaIdx = idx;
    for (const b of s.defeatedBosses ?? []) {
      defeatedBosses.add(b);
    }
  }

  for (const ex of MUSEUM_EXHIBITS) {
    if (ex.masteredBossId && defeatedBosses.has(ex.masteredBossId)) {
      mastered.add(ex.id);
      continue;
    }
    if (ex.masteredAreaIds && ex.masteredAreaIds.length > 0) {
      const reached = ex.masteredAreaIds.some((aid) => {
        const reqIdx = AREA_ORDER.indexOf(aid);
        return reqIdx >= 0 && furthestAreaIdx >= reqIdx;
      });
      if (reached) mastered.add(ex.id);
    }
  }
  return mastered;
}

export const MUSEUM_GALLERY_BG = '/src/assets/images/bg_memory_gallery_wall_1798016298737.jpg';
export const MUSEUM_WIDTH_2D = 2560;
export const MUSEUM_FLOOR_Y = 588;

export const MUSEUM_EXHIBITS: MuseumExhibit[] = [
  {
    id: 'ex_mother',
    x2d: 297,
    artSrc: '/src/assets/images/bg_prologue_room_1797883392244.jpg',
    accentHex: '#d8b482',
    masteredAreaIds: ['woods'],
    titleEn: 'I. The Quiet Room',
    titleAr: '١. الغرفة الهادئة',
    subtitleEn: 'Prologue · Home',
    subtitleAr: 'المقدمة · البيت',
    textEn:
      'Rain tapped against the arched window while the clock kept slow time. Even when the house grew quiet, warmth lingered in every frame she hung.',
    textAr:
      'كان المطر يطرق النافذة المقوّسة بينما تواصل الساعة دقّاتها الهادئة. وحتى حين سكن البيت، بقي الدفء حاضرًا في كل صورة علّقتها.',
  },
  {
    id: 'ex_city',
    x2d: 621,
    artSrc: '/src/assets/images/bg_hollow_city_1797882538783.jpg',
    accentHex: '#8ba4cc',
    masteredBossId: 'greed',
    masteredAreaIds: ['station'],
    titleEn: 'II. The Hollow City',
    titleAr: '٢. المدينة الخاوية',
    subtitleEn: 'Denial & Echoes',
    subtitleAr: 'الإنكار والأصداء',
    textEn:
      'Streets that once felt endless became still beneath pale mist. Walking through old avenues taught Karim that grief softens once faced in the open.',
    textAr:
      'شوارع بدت يومًا بلا نهاية هدأت تحت الضباب الشاحب. ومشيه فيها علّمه أن الحزن يخفّ ثقله حين نواجهه بصدق.',
  },
  {
    id: 'ex_station',
    x2d: 960,
    artSrc: '/src/assets/images/bg_last_station_1797913623131.jpg',
    accentHex: '#c49678',
    masteredAreaIds: ['valley'],
    titleEn: 'III. Rain on the Platform',
    titleAr: '٣. المطر على الرصيف',
    subtitleEn: 'The Night Station',
    subtitleAr: 'المحطة الليلية',
    textEn:
      'Lanterns reflected softly in wet flagstones after midnight. Some departures remain warmly lit in memory without pulling us back.',
    textAr:
      'انعكس ضوء الفوانيس بهدوء فوق الحجارة المبللة بعد منتصف الليل. بعض الرحلات تبقى مضيئةً في الذاكرة دون أن تعيدنا إلى الوراء.',
  },
  {
    id: 'ex_fortress',
    x2d: 1600,
    artSrc: '/src/assets/images/bg_ashen_fortress_1797882539974.jpg',
    accentHex: '#d4866a',
    masteredBossId: 'wrath',
    masteredAreaIds: ['rooftop'],
    titleEn: 'IV. The Ashen Halls',
    titleAr: '٤. قاعات الرماد',
    subtitleEn: 'Wrath & Resolve',
    subtitleAr: 'الغضب والعزيمة',
    textEn:
      'Tall arches held back the storm while amber light pierced the stained glass. Every heavy shadow fell away once Karim chose not to hide.',
    textAr:
      'صمدت الأقواس العالية أمام العاصفة بينما اخترق الضوء الكهرماني الزجاج الملوّن. تلاشت كل الظلال الثقيلة حين قرر كريم ألّا يهرب.',
  },
  {
    id: 'ex_rooftop',
    x2d: 1939,
    artSrc: '/src/assets/images/bg_dawn_rooftop_1797913622310.jpg',
    accentHex: '#f0b882',
    masteredAreaIds: ['void'],
    titleEn: 'V. Dawn Over the City',
    titleAr: '٥. الفجر فوق المدينة',
    subtitleEn: 'The Rooftop',
    subtitleAr: 'السطح عند الفجر',
    textEn:
      'Gold and rose crept slowly behind dark chimneys as the city woke. For the first time in years, the horizon felt wide and unafraid.',
    textAr:
      'تسلّل الذهب والوردي ببطء خلف المداخن الداكنة مع استيقاظ المدينة. ولأول مرة منذ سنوات، بدا الأفق واسعًا مطمئنًا.',
  },
  {
    id: 'ex_morning',
    x2d: 2263,
    artSrc: '/src/assets/images/cutscene_first_morning_1797921249268.jpg',
    accentHex: '#f2ca77',
    masteredBossId: 'despair',
    masteredAreaIds: ['ending'],
    titleEn: 'VI. First Morning',
    titleAr: '٦. الصباح الأول',
    subtitleEn: 'Part II · A New Chapter',
    subtitleAr: 'الفصل الثاني · بداية جديدة',
    textEn:
      'Curtains parted to sunlit pine hills and a steaming cup beside the bed. Ahead lies an unwritten morning where Karim walks by choice.',
    textAr:
      'انفتحت الستائر على تلال الصنوبر المضاءة بالشمس وفنجانٍ دافئ بجانب السرير. وأمامه صباحٌ لم يُكتَب بعد، يسير فيه باختياره.',
  },
];

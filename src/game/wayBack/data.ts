export type WayBackStageId = 'cafe' | 'bridge';

export interface WayBackKeepsake {
  id: string;
  x: number;
  y: number;
  kind: 'cup' | 'note' | 'paper' | 'flower' | 'key' | 'postcard';
  titleEn: string;
  titleAr: string;
  textEn: string;
  textAr: string;
}

export const WAY_BACK_CAFE_BG = '/src/assets/images/bg_wayback_cafe_1798170781237.jpg';
export const WAY_BACK_BRIDGE_BG = '/src/assets/images/bg_wayback_bridge_1798170782754.jpg';
export const WAY_BACK_YOUSSEF_SHEET = '/src/assets/images/wayback_youssef_sheet_1798170782657.jpg';
export const WAY_BACK_YOUSSEF_MOTION_SHEET = '/src/assets/images/wayback_youssef_motion_1798172698186.jpg';
export const WAY_BACK_AMBIENT_SHEET = '/src/assets/images/wayback_ambient_sprites_1798172698911.jpg';
export const WAY_BACK_KEEPSAKES_SHEET = '/src/assets/images/wayback_keepsakes_sheet_1798170783288.jpg';
export const ENDING_EYE_GLITCH_BG = '/src/assets/images/ending_eye_glitch_1798172697360.jpg';

export interface WayBackNpc {
  id: string;
  x: number;
  y: number;
  nameEn: string;
  nameAr: string;
  lines: Array<{ speaker: 'hero' | 'friend'; en: string; ar: string }>;
  allCollectedLines?: Array<{ speaker: 'hero' | 'friend'; en: string; ar: string }>;
}

export interface WayBackPlatform {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'cobble' | 'terrace' | 'bridge' | 'stone';
}

export interface WayBackLadder {
  x: number;
  topY: number;
  bottomY: number;
}

export interface WayBackStageDef {
  id: WayBackStageId;
  index: number;
  width: number;
  spawnX: number;
  spawnY: number;
  titleEn: string;
  titleAr: string;
  subtitleEn: string;
  subtitleAr: string;
  skyTop: string;
  skyMid: string;
  skyHorizon: string;
  groundFill: string;
  groundTop: string;
  accentColor: string;
  platforms: WayBackPlatform[];
  ladders: WayBackLadder[];
  keepsakes: WayBackKeepsake[];
  npc?: WayBackNpc;
  exitX: number;
  exitY: number;
  nextStage: WayBackStageId | 'museum_preview';
}

export const WAY_BACK_STORAGE_KEY = 'the_last_soul_wayback_v1';

/**
 * Part 2: The Way Back — First 2 playable post-ending stages (T6).
 * Peaceful, sunlit recovery chapters after Karim opens the curtains in First Morning.
 * Leads directly into Stage 3 (Memory Museum — T7 2.5D HD-2D Prototype).
 */
export const WAY_BACK_STAGES: Record<WayBackStageId, WayBackStageDef> = {
  cafe: {
    id: 'cafe',
    index: 1,
    width: 2400,
    spawnX: 160,
    spawnY: 470,
    titleEn: 'I. The Morning Café',
    titleAr: '١. مقهى الصباح',
    subtitleEn: 'First coffee outside in the daylight',
    subtitleAr: 'أول فنجان قهوة تحت ضوء النهار',
    skyTop: '#4e6f8c',
    skyMid: '#9eb6c7',
    skyHorizon: '#f2d9b4',
    groundFill: '#4a433d',
    groundTop: '#8e8070',
    accentColor: '#f2b866',
    platforms: [
      { x: 0, y: 520, w: 2400, h: 220, kind: 'cobble' },
      { x: 640, y: 400, w: 320, h: 22, kind: 'terrace' },
      { x: 1460, y: 416, w: 280, h: 22, kind: 'terrace' },
    ],
    ladders: [
      { x: 676, topY: 400, bottomY: 520 },
      { x: 1496, topY: 416, bottomY: 520 },
    ],
    keepsakes: [
      {
        id: 'wb_cafe_cup',
        x: 790,
        y: 400,
        kind: 'cup',
        titleEn: 'Two Warm Cups',
        titleAr: 'كوبان دافئان',
        textEn: 'Both cups are still steaming. Nobody checked the time once.',
        textAr: 'كلا الكوبين ما زال يتصاعد منه البخار. لم ينظر أحد إلى الساعة هذه المرة.',
      },
      {
        id: 'wb_cafe_note',
        x: 1120,
        y: 520,
        kind: 'note',
        titleEn: 'Saved Table Card',
        titleAr: 'بطاقة الطاولة المحجوزة',
        textEn: 'Written in neat ink: "Corner by the sun — Youssef & Karim."',
        textAr: 'مكتوب بخط هادئ: «الزاوية المشمسة — يوسف وكريم».',
      },
      {
        id: 'wb_cafe_paper',
        x: 1610,
        y: 416,
        kind: 'paper',
        titleEn: 'Morning Forecast',
        titleAr: 'نشرة الصباح',
        textEn: 'Clear skies all week along the coast. Light breeze by noon.',
        textAr: 'سماء صافية طوال الأسبوع على الساحل، ونسيم خفيف عند الظهيرة.',
      },
    ],
    npc: {
      id: 'npc_youssef',
      x: 1260,
      y: 520,
      nameEn: 'Youssef',
      nameAr: 'يوسف',
      lines: [
        {
          speaker: 'friend',
          en: 'You answered my text, Karim. Honestly, that alone made my whole morning.',
          ar: 'أجبت على رسالتي يا كريم. بصراحة… هذا وحده صنع صباحي بالكامل.',
        },
        {
          speaker: 'hero',
          en: 'For a long time I kept checking the clock… afraid I was still ten minutes late for everything.',
          ar: 'ظللت طويلًا أراقب الساعة… خائفًا من أنني ما زلت متأخرًا عن كل شيء.',
        },
        {
          speaker: 'friend',
          en: 'Then leave the clock face-down today. Drink your coffee while it is warm.',
          ar: 'إذن اترك الساعة مقلوبةً اليوم. اشرب قهوتك وهي ما زالت دافئة.',
        },
        {
          speaker: 'friend',
          en: 'When you are ready, take the coastal bridge east. There is a quiet hall overlooking the sea where your memories wait.',
          ar: 'ومتى شعرت بالاستعداد، اعبر جسر الساحل شرقًا. هناك رواق هادئ يطل على البحر تنتظرك فيه ذكرياتك.',
        },
      ],
      allCollectedLines: [
        {
          speaker: 'friend',
          en: 'You even kept the forecast and the table card… look at you, actually noticing the morning again.',
          ar: 'احتفظتَ حتى بنشرة الصباح وبطاقة الطاولة… انظر إليك، بدأت ترى الصباح حقًا من جديد.',
        },
        {
          speaker: 'hero',
          en: 'It feels lighter when I do not have to hide inside my own head.',
          ar: 'أشعر بخفّةٍ أكبر حين لا أضطر للاختباء داخل أفكاري وحدي.',
        },
        {
          speaker: 'friend',
          en: 'Go see the lighthouse before sunset, my friend. Our corner table will be right here tomorrow.',
          ar: 'اذهب لتشاهد المنارة قبل الغروب يا صديقي. ستجد طاولتنا هنا غدًا كما هي.',
        },
      ],
    },
    exitX: 2180,
    exitY: 392,
    nextStage: 'bridge',
  },
  bridge: {
    id: 'bridge',
    index: 2,
    width: 2800,
    spawnX: 160,
    spawnY: 470,
    titleEn: 'II. The Coastal Bridge',
    titleAr: '٢. جسر الساحل',
    subtitleEn: 'Where the storm finally gave way to daylight',
    subtitleAr: 'حيث انقشعت العاصفة أخيرًا أمام ضوء النهار',
    skyTop: '#2f4566',
    skyMid: '#7d8fa8',
    skyHorizon: '#f4c089',
    groundFill: '#3b424c',
    groundTop: '#7a8492',
    accentColor: '#f5cb78',
    platforms: [
      { x: 0, y: 520, w: 960, h: 220, kind: 'bridge' },
      { x: 1060, y: 492, w: 680, h: 248, kind: 'bridge' },
      { x: 1840, y: 520, w: 960, h: 220, kind: 'bridge' },
      { x: 1250, y: 378, w: 280, h: 22, kind: 'stone' },
      { x: 2040, y: 396, w: 260, h: 22, kind: 'stone' },
    ],
    ladders: [
      { x: 1280, topY: 378, bottomY: 492 },
      { x: 2070, topY: 396, bottomY: 520 },
    ],
    keepsakes: [
      {
        id: 'wb_bridge_flower',
        x: 780,
        y: 520,
        kind: 'flower',
        titleEn: 'Wild Coastal Flower',
        titleAr: 'زهرة ساحلية برّية',
        textEn: 'Growing straight between two weathered flagstones beside the rail.',
        textAr: 'تنمو بثبات بين حجرين قديمين بمحاذاة السور.',
      },
      {
        id: 'wb_bridge_key',
        x: 1410,
        y: 378,
        kind: 'key',
        titleEn: 'Brass Museum Key',
        titleAr: 'مفتاح المتحف النحاسي',
        textEn: 'Warm from the sunset. Unlocks the quiet Memory Museum ahead.',
        textAr: 'دافئ من شمس الغروب، ويفتح باب متحف الذكريات الهادئ أمامك.',
      },
      {
        id: 'wb_bridge_postcard',
        x: 2180,
        y: 396,
        kind: 'postcard',
        titleEn: 'Harbor Postcard',
        titleAr: 'بطاقة الميناء',
        textEn: 'Waves never erase the shore; they only smooth the sharpest edges.',
        textAr: 'الأمواج لا تمحو الشاطئ أبدًا… بل تنعّم حوافه الحادّة فقط.',
      },
    ],
    exitX: 2560,
    exitY: 392,
    nextStage: 'museum_preview',
  },
};

export interface WayBackProgress {
  collectedKeepsakes: string[];
  completedStages: WayBackStageId[];
}

export function loadWayBackProgress(): WayBackProgress {
  if (typeof localStorage === 'undefined') {
    return { collectedKeepsakes: [], completedStages: [] };
  }
  try {
    const raw = localStorage.getItem(WAY_BACK_STORAGE_KEY);
    if (!raw) return { collectedKeepsakes: [], completedStages: [] };
    const parsed = JSON.parse(raw) as Partial<WayBackProgress>;
    return {
      collectedKeepsakes: Array.isArray(parsed.collectedKeepsakes) ? parsed.collectedKeepsakes : [],
      completedStages: Array.isArray(parsed.completedStages) ? parsed.completedStages : [],
    };
  } catch {
    return { collectedKeepsakes: [], completedStages: [] };
  }
}

export function saveWayBackProgress(p: WayBackProgress): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(WAY_BACK_STORAGE_KEY, JSON.stringify(p));
  } catch {
    // ignore storage quota errors
  }
}

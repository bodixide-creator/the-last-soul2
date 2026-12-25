import { BOSS_DAMAGE_TABLE, ENEMY_PROFILES } from '../enemyData';
import type { BossId, EnemyKind } from '../types';

export interface BestiaryEntry {
  id: EnemyKind | BossId;
  category: 'enemy' | 'boss';
  nameEn: string;
  nameAr: string;
  roleEn: string;
  roleAr: string;
  regionEn: string;
  regionAr: string;
  hp: number;
  damage: number;
  tacticEn: string;
  tacticAr: string;
  loreEn: string;
  loreAr: string;
}

const BOSS_CANONICAL_HP: Record<BossId, number> = {
  denial: 340,
  greed: 420,
  envy: 460,
  apathy: 520,
  wrath: 600,
  despair: 720,
};

/**
 * T9: Engine-driven Bestiary encyclopedia referencing canonical stats directly
 * from `ENEMY_PROFILES` and `BOSS_DAMAGE_TABLE` (single source of truth).
 */
export const BESTIARY_ENTRIES: BestiaryEntry[] = [
  // Regular Enemies (5)
  {
    id: 'watcher',
    category: 'enemy',
    nameEn: 'The Watcher',
    nameAr: 'المراقب الصامت',
    roleEn: 'Patrolling Sentinel',
    roleAr: 'طيف حارس',
    regionEn: 'Woods & City',
    regionAr: 'الغابة والمدينة',
    hp: ENEMY_PROFILES.watcher.maxHp,
    damage: ENEMY_PROFILES.watcher.baseDamage,
    tacticEn: 'Watch for its slow lunge windup, dash through, and strike from behind.',
    tacticAr: 'راقب لحظة استعداده للاندفاع، ثم اندفع خلفه ووجّه ضربتك.',
    loreEn: 'Tall silhouettes shaped by the feeling of being watched through sleepless nights.',
    loreAr: 'أطيافٌ طويلة تشكلت من شعور المراقبة المستمرة خلال ليالي الأرق.',
  },
  {
    id: 'fleer',
    category: 'enemy',
    nameEn: 'The Whispering Fleer',
    nameAr: 'الهارب الهامِس',
    roleEn: 'Drifting Echo',
    roleAr: 'صدى طائر',
    regionEn: 'Woods & Valley',
    regionAr: 'الغابة والوادي',
    hp: ENEMY_PROFILES.fleer.maxHp,
    damage: ENEMY_PROFILES.fleer.baseDamage,
    tacticEn: 'Close the distance quickly with a jump slash before it retreats.',
    tacticAr: 'اقترب سريعًا بضربة قفزٍ قبل أن يفرّ بعيدًا.',
    loreEn: 'Fleeting thoughts that scatter the moment you try to name them aloud.',
    loreAr: 'خواطر عابرة تتبدّد في اللحظة التي تحاول فيها تسميتها بصوت عالٍ.',
  },
  {
    id: 'charger',
    category: 'enemy',
    nameEn: 'The Ashen Charger',
    nameAr: 'المندفع الرمادي',
    roleEn: 'Brute Rusher',
    roleAr: 'مهاجم مسرع',
    regionEn: 'City & Fortress',
    regionAr: 'المدينة والقلعة',
    hp: ENEMY_PROFILES.charger.maxHp,
    damage: ENEMY_PROFILES.charger.baseDamage,
    tacticEn: 'Jump straight over its telegraphed rush and punish the recovery.',
    tacticAr: 'اقفز فوق اندفاعه الواضح ثم اضربه لحظة توقّفه.',
    loreEn: 'Restless urgency that charges blindly forward to outrun silence.',
    loreAr: 'عجلة مضطربة تندفع للأمام هربًا من مواجهة الصمت.',
  },
  {
    id: 'spitter',
    category: 'enemy',
    nameEn: 'The Mire Spitter',
    nameAr: 'ناثِر الضباب',
    roleEn: 'Ranged Husk',
    roleAr: 'هاجم عن بُعد',
    regionEn: 'Station & Swamp',
    regionAr: 'المحطة والمستنقع',
    hp: ENEMY_PROFILES.spitter.maxHp,
    damage: ENEMY_PROFILES.spitter.baseDamage,
    tacticEn: 'Listen for the rising arc and dash beneath its falling projectile.',
    tacticAr: 'توقّع قوس المقذوف واندفع من أسفله لتفاديه.',
    loreEn: 'Bitter words suspended in damp air long after the argument ended.',
    loreAr: 'كلمات قاسية معلّقة في الهواء الرطب طويلًا بعد انتهاء الجدال.',
  },
  {
    id: 'sentinel',
    category: 'enemy',
    nameEn: 'The Iron Sentinel',
    nameAr: 'الحارس الحديدي',
    roleEn: 'Heavy Warden',
    roleAr: 'حارس ثقيل',
    regionEn: 'Fortress & Void',
    regionAr: 'القلعة والفراغ',
    hp: ENEMY_PROFILES.sentinel.maxHp,
    damage: ENEMY_PROFILES.sentinel.baseDamage,
    tacticEn: 'Use heavy strikes to stagger its slow, wide downward swing.',
    tacticAr: 'استخدم الضربات الثقيلة لإرباكه أثناء تلويحته البطيئة الواسعة.',
    loreEn: 'Stubborn armor built to keep every tender memory locked outside.',
    loreAr: 'درعٌ عنيد صُنِع لإبقاء كل ذكرى دافئة محبوسة بالخارج.',
  },

  // Shadow Bosses (6)
  {
    id: 'denial',
    category: 'boss',
    nameEn: 'Shadow of Denial',
    nameAr: 'ظلّ الإنكار',
    roleEn: 'Boss I · Forgotten Woods',
    roleAr: 'الزعيم ١ · الغابة المنسية',
    regionEn: 'Forgotten Woods',
    regionAr: 'الغابة المنسية',
    hp: BOSS_CANONICAL_HP.denial,
    damage: BOSS_DAMAGE_TABLE.denial.melee,
    tacticEn: 'Break its translucent shield with a heavy blow or Soul Pulse.',
    tacticAr: 'حطّم درعه الشفّاف بضربة ثقيلة أو نبضة روح.',
    loreEn: 'The gentle lie that insists nothing ever changed inside the room.',
    loreAr: 'الكذبة الهادئة التي تصرّ على أن شيئًا لم يتغيّر داخل الغرفة.',
  },
  {
    id: 'greed',
    category: 'boss',
    nameEn: 'Shadow of Greed',
    nameAr: 'ظلّ الجشع',
    roleEn: 'Boss II · Hollow City',
    roleAr: 'الزعيم ٢ · المدينة الخاوية',
    regionEn: 'Hollow City',
    regionAr: 'المدينة الخاوية',
    hp: BOSS_CANONICAL_HP.greed,
    damage: BOSS_DAMAGE_TABLE.greed.melee,
    tacticEn: 'Stay mobile during heavy sweeping strikes and watch overhead drops.',
    tacticAr: 'حافظ على حركتك أثناء ضرباته الكاسحة وراقب السقوط من الأعلى.',
    loreEn: 'Clinging desperately to every fading moment until nothing breathes.',
    loreAr: 'التشبّث اليائس بكل لحظةٍ زائلة حتى يضيق النفس.',
  },
  {
    id: 'envy',
    category: 'boss',
    nameEn: 'Shadow of Envy',
    nameAr: 'ظلّ الحسد',
    roleEn: 'Boss III · Pale Valley',
    roleAr: 'الزعيم ٣ · الوادي الشاحب',
    regionEn: 'Pale Valley',
    regionAr: 'الوادي الشاحب',
    hp: BOSS_CANONICAL_HP.envy,
    damage: BOSS_DAMAGE_TABLE.envy.melee,
    tacticEn: 'Wait out its feint step and strike right as the lunge lands.',
    tacticAr: 'انتظر خطوة الخداع ثم اضرب فور هبوط اندفاعه.',
    loreEn: 'Comparing quiet wounds against sunlit windows belonging to strangers.',
    loreAr: 'مقارنة جراحنا الصامتة بنوافذ الآخرين المضاءة.',
  },
  {
    id: 'apathy',
    category: 'boss',
    nameEn: 'Shadow of Apathy',
    nameAr: 'ظلّ اللامبالاة',
    roleEn: 'Boss IV · Silent Swamp',
    roleAr: 'الزعيم ٤ · المستنقع الصامت',
    regionEn: 'Silent Swamp',
    regionAr: 'المستنقع الصامت',
    hp: BOSS_CANONICAL_HP.apathy,
    damage: BOSS_DAMAGE_TABLE.apathy.melee,
    tacticEn: 'Clear spore barrages with Soul Pulse before closing in.',
    tacticAr: 'بدّد وابِل الأبواغ بنبضة الروح قبل الاقتراب.',
    loreEn: 'The cold truce where feeling nothing begins to pass for peace.',
    loreAr: 'الهدنة الباردة حيث يبدو فقدان الشعور كأنه سلام.',
  },
  {
    id: 'wrath',
    category: 'boss',
    nameEn: 'Shadow of Wrath',
    nameAr: 'ظلّ الغضب',
    roleEn: 'Boss V · Ashen Fortress',
    roleAr: 'الزعيم ٥ · القلعة الرمادية',
    regionEn: 'Ashen Fortress',
    regionAr: 'القلعة الرمادية',
    hp: BOSS_CANONICAL_HP.wrath,
    damage: BOSS_DAMAGE_TABLE.wrath.melee,
    tacticEn: 'Time dashes through its burning leaps; strike cleanly between combos.',
    tacticAr: 'اضبط توقيت الاندفاع خلال قفزاته المشتعلة، واضرب بين سلاسله.',
    loreEn: 'A roaring fire built only to protect the ache buried beneath.',
    loreAr: 'نارٌ متأجّجة أُشعلت فقط لحماية الألم المدفون تحتها.',
  },
  {
    id: 'despair',
    category: 'boss',
    nameEn: 'Shadow of Despair',
    nameAr: 'ظلّ اليأس',
    roleEn: 'Final Shadow · The Last Void',
    roleAr: 'الظلّ الأخير · الفراغ الأخير',
    regionEn: 'The Last Void',
    regionAr: 'الفراغ الأخير',
    hp: BOSS_CANONICAL_HP.despair,
    damage: BOSS_DAMAGE_TABLE.despair.melee,
    tacticEn: 'Endure all four phases with steady patience, mending souls when safe.',
    tacticAr: 'تجاوز المراحل الأربع بصبرٍ ثابت، ورمّم طاقتك عند توفر الأمان.',
    loreEn: 'The final echo asking whether morning is worth walking toward. Answer yes.',
    loreAr: 'الصدى الأخير الذي يتساءل إن كان الفجر يستحق المسير نحوه. أجِبه بنعم.',
  },
];

export function isBestiaryEntryUnlocked(
  entry: BestiaryEntry,
  encountered: Set<string> | string[],
  defeatedBosses: Set<BossId> | BossId[]
): boolean {
  const encSet = encountered instanceof Set ? encountered : new Set(encountered);
  if (encSet.has(entry.id)) return true;
  if (entry.category === 'boss') {
    const bossSet = defeatedBosses instanceof Set ? defeatedBosses : new Set(defeatedBosses);
    return bossSet.has(entry.id as BossId);
  }
  return false;
}

import type {
  AudioLogDef,
  NfCharacterId,
  NfSceneDef,
  PsychProfile,
  PsychStageId,
} from './types';

export const NF_SPEAKER_NAMES: Record<NfCharacterId, { en: string; ar: string; color: string }> = {
  kareem: { en: 'KAREEM', ar: 'كريم', color: '#e6dfd1' },
  mara: { en: 'MARA', ar: 'مارا', color: '#b8c0c8' },
  witness: { en: 'THE WITNESS', ar: 'الشاهد', color: '#c4a87c' },
  child: { en: 'THE CHILD', ar: 'الطفل', color: '#a8b5be' },
  keeper: { en: 'THE KEEPER', ar: 'الحارس', color: '#b89488' },
  mother_echo: { en: "MOTHER'S ECHO", ar: 'صدى الأم', color: '#b4c5d8' },
  final_judge: { en: 'THE FINAL JUDGE', ar: 'القاضي الأخير', color: '#c87c7c' },
  abandoned: { en: 'THE ABANDONED', ar: 'المتروكون', color: '#a6968a' },
  consequence: { en: 'THE CONSEQUENCE', ar: 'النتيجة', color: '#c9886b' },
  last_memory: { en: 'THE LAST MEMORY', ar: 'الذكرى الأخيرة', color: '#d4b8b8' },
  unknown: { en: 'UNKNOWN', ar: 'صوت مجهول', color: '#c25e5e' },
  narrator: { en: '', ar: '', color: '#9c9690' },
};

/**
 * Hidden 8-stage psychological arc (NO visible anger/regret meter!).
 * Drives posture lean, subtle walk speed, camera zoom, lighting wash, and glitch beats.
 */
export const PSYCH_PROFILES: Record<PsychStageId, PsychProfile> = {
  denial: {
    id: 'denial',
    order: 1,
    tintRgba: 'rgba(18, 28, 38, 0.20)',
    speedMult: 1.0,
    postureLean: 0.0,
    zoomBias: 1.0,
    glitchRate: 0.04,
    vignette: 0.48,
    captionEn: 'I · DENIAL',
    captionAr: '١ · الإنكار',
  },
  resentment: {
    id: 'resentment',
    order: 2,
    tintRgba: 'rgba(22, 26, 36, 0.25)',
    speedMult: 1.03,
    postureLean: 0.02,
    zoomBias: 0.98,
    glitchRate: 0.05,
    vignette: 0.52,
    captionEn: 'II · RESENTMENT',
    captionAr: '٢ · الاستياء',
  },
  anger: {
    id: 'anger',
    order: 3,
    tintRgba: 'rgba(54, 18, 18, 0.24)',
    speedMult: 1.08,
    postureLean: 0.06,
    zoomBias: 1.04,
    glitchRate: 0.08,
    vignette: 0.56,
    captionEn: 'III · ANGER',
    captionAr: '٣ · الغضب',
  },
  fracture: {
    id: 'fracture',
    order: 4,
    tintRgba: 'rgba(28, 26, 22, 0.26)',
    speedMult: 0.96,
    postureLean: 0.08,
    zoomBias: 1.02,
    glitchRate: 0.09,
    vignette: 0.58,
    captionEn: 'IV · FRACTURE',
    captionAr: '٤ · الانكسار',
  },
  confrontation: {
    id: 'confrontation',
    order: 5,
    tintRgba: 'rgba(46, 20, 14, 0.24)',
    speedMult: 1.02,
    postureLean: 0.05,
    zoomBias: 0.96,
    glitchRate: 0.07,
    vignette: 0.54,
    captionEn: 'V · CONFRONTATION',
    captionAr: '٥ · المواجهة',
  },
  grief: {
    id: 'grief',
    order: 6,
    tintRgba: 'rgba(12, 24, 38, 0.30)',
    speedMult: 0.91,
    postureLean: 0.1,
    zoomBias: 1.05,
    glitchRate: 0.04,
    vignette: 0.62,
    captionEn: 'VI · GRIEF',
    captionAr: '٦ · الحزن',
  },
  exhaustion: {
    id: 'exhaustion',
    order: 7,
    tintRgba: 'rgba(18, 16, 20, 0.32)',
    speedMult: 0.86,
    postureLean: 0.13,
    zoomBias: 0.94,
    glitchRate: 0.06,
    vignette: 0.66,
    captionEn: 'VII · EXHAUSTION',
    captionAr: '٧ · الإرهاق',
  },
  confession: {
    id: 'confession',
    order: 8,
    tintRgba: 'rgba(30, 8, 10, 0.26)',
    speedMult: 0.88,
    postureLean: 0.11,
    zoomBias: 1.0,
    glitchRate: 0.05,
    vignette: 0.7,
    captionEn: 'VIII · CONFESSION',
    captionAr: '٨ · الاعتراف',
  },
};

export const NF_POST_ENDING_GATE = {
  promptEn: 'You reached the end... but are you sure you want to know what really happened?',
  promptAr: 'أنت وصلت للنهاية... لكن هل أنت متأكد إنك عايز تعرف إيه اللي حصل فعلًا؟',
  stayIllusionEn: 'Stay inside the illusion.',
  stayIllusionAr: 'ابقَ داخل الوهم.',
  wakeTruthEn: 'Wake up to the truth.',
  wakeTruthAr: 'استيقظ على الحقيقة.',
  keypadTitleEn: 'ENTER THE 8 DIGITS',
  keypadTitleAr: 'أدخل الأرقام الثمانية',
  keypadWrongEn: 'You still forgot.',
  keypadWrongAr: 'لا تزال تنسى.',
  keypadAcceptedEn: 'So... you did not forget.',
  keypadAcceptedAr: 'إذًا... أنت لم تنسَ.',
  openingBlackEn: 'Those were not your memories.',
  openingBlackAr: 'لم تكن هذه ذكرياتك.',
  elevatorErrEn: 'The floor you are looking for no longer exists.',
  elevatorErrAr: 'الطابق الذي تبحث عنه لم يعد موجودًا.',
  closingQuoteEn: 'I was not looking for the truth... I was looking for a world that did not hate me.',
  closingQuoteAr: 'لم أكن أبحث عن الحقيقة... كنت أبحث عن عالم لا يكرهني.',
  closingEndEn: 'THE END.',
  closingSubEn: 'NO FORGIVENESS.',
};

/**
 * Full bilingual script preserving the exact requested Arabic lines and
 * tone-shifting optional dialogue choices.
 */
export const NF_SCENES: Record<string, NfSceneDef> = {
  // === STAGE 1: HOSPITAL — MARA SCENE 1 ===
  s1_mara_intro: {
    id: 's1_mara_intro',
    titleEn: 'THE AWAKENING',
    titleAr: 'الاستيقاظ',
    isOpeningHospital: true,
    lines: [
      {
        speaker: 'mara',
        pose: 'cold',
        en: 'Still looking for someone to love you?',
        ar: 'لسه بتدور على حد يحبك؟',
      },
      {
        speaker: 'kareem',
        en: 'Who are you?',
        ar: 'إنتِ مين؟',
      },
      {
        speaker: 'mara',
        pose: 'talk',
        en: 'One of the people you used to say you loved.',
        ar: 'واحد من الناس اللي كنت بتقول إنك بتحبهم.',
      },
      {
        speaker: 'kareem',
        en: 'I do not remember.',
        ar: 'أنا مش فاكر.',
      },
      {
        speaker: 'mara',
        pose: 'cold',
        en: 'I know. That was always your problem. You forgot everything you did, yet you never forgot that you were the victim.',
        ar: 'عارفة. دي كانت مشكلتك طول الوقت. كنت بتنسى كل حاجة عملتها، لكن عمرك ما نسيت إنك الضحية.',
        lossOfControl: 'shudder',
        choices: [
          {
            id: 'c_s1_listen',
            tone: 'vulnerable',
            en: 'I want you to listen to me.',
            ar: 'عايزك تسمعيني.',
            replySpeaker: 'mara',
            replyEn: 'Not everything you ask for has to happen.',
            replyAr: 'مش كل حاجة بتطلبها لازم تحصل.',
          },
          {
            id: 'c_s1_dunno',
            tone: 'honest',
            en: 'I do not know what I want from you.',
            ar: 'مش عارف.',
            replySpeaker: 'mara',
            replyEn: 'At least that sounds like you.',
            replyAr: 'على الأقل ده صوتك الحقيقي.',
          },
          {
            id: 'c_s1_hate',
            tone: 'defensive',
            en: 'I want you to stop hating me.',
            ar: 'عايزك تبطلي تكرهيني.',
            replySpeaker: 'mara',
            replyEn: 'I stopped caring long before I had energy left to hate.',
            replyAr: 'أنا تعبت قبل ما يبقى عندي طاقة أكرهك.',
          },
        ],
      },
      {
        speaker: 'kareem',
        en: 'I was not okay back then.',
        ar: 'أنا مكنتش كويس وقتها.',
      },
      {
        speaker: 'mara',
        pose: 'turn',
        en: 'Neither were we. The difference is we did not ask anyone else to pay for it.',
        ar: 'ولا إحنا كنا كويسين. الفرق إننا مكناش بنطلب من حد يدفع تمن ده بدلنا.',
      },
    ],
  },

  // === STAGE 2: OLD NEIGHBORHOOD — WITNESS & MARA SCENE 2 ===
  s2_witness_house: {
    id: 's2_witness_house',
    titleEn: 'THE OLD HOUSE',
    titleAr: 'المنزل القديم',
    lines: [
      {
        speaker: 'kareem',
        en: 'I was here.',
        ar: 'أنا كنت هنا.',
      },
      {
        speaker: 'witness',
        pose: 'idle',
        en: 'Yes.',
        ar: 'أيوه.',
      },
      {
        speaker: 'kareem',
        en: 'Everything was here.',
        ar: 'كل حاجة كانت هنا.',
      },
      {
        speaker: 'witness',
        pose: 'cold',
        en: 'Not everything.',
        ar: 'مش كل حاجة.',
        silence: true,
      },
      {
        speaker: 'witness',
        pose: 'idle',
        en: 'I was here before you arrived.',
        ar: 'كنت هنا قبل ما توصل.',
      },
      {
        speaker: 'kareem',
        en: 'Are you watching me?',
        ar: 'إنت بتراقبني؟',
      },
      {
        speaker: 'witness',
        en: 'No. I remember.',
        ar: 'لا. أنا فاكر.',
      },
      {
        speaker: 'kareem',
        en: 'Remember what?',
        ar: 'فاكر إيه؟',
      },
      {
        speaker: 'witness',
        pose: 'glitch',
        en: 'The version of yourself you forgot.',
        ar: 'النسخة اللي أنت نسيتها.',
      },
    ],
  },

  s2_mara_street: {
    id: 's2_mara_street',
    titleEn: 'THE ONES LEFT BEHIND',
    titleAr: 'الذين تُركوا خلفك',
    lines: [
      {
        speaker: 'mara',
        pose: 'tired',
        en: 'Did you think people would keep waiting until you felt ready?',
        ar: 'كنت فاكر إن الناس هتفضل مستنياك لحد ما تبقى جاهز؟',
      },
      {
        speaker: 'kareem',
        en: 'Do you see me as a monster?',
        ar: 'إنتِ شايفاني وحش؟',
      },
      {
        speaker: 'mara',
        pose: 'cold',
        en: 'I see someone who hurt people, and always had a reason ready.',
        ar: 'أنا شايفاك شخص أذى ناس، وكان عنده دايمًا سبب جاهز.',
      },
      {
        speaker: 'kareem',
        en: 'I was afraid of becoming a burden.',
        ar: 'كنت خايف أبقى عبء.',
      },
      {
        speaker: 'mara',
        pose: 'talk',
        en: 'And you made everyone around you feel responsible for saving you.',
        ar: 'وأنت خليت كل اللي حواليك يحسوا إنهم مسؤولين عنك.',
      },
      {
        speaker: 'kareem',
        en: 'Is there nothing good anyone remembers about me?',
        ar: 'يعني مفيش حاجة كويسة فاكرينها عني؟',
      },
      {
        speaker: 'mara',
        pose: 'tired',
        en: 'There is. That is what makes it harder.',
        ar: 'فيه. وده اللي بيخلي الموضوع أصعب.',
        silence: true,
      },
    ],
  },

  // === STAGE 3: PRISON — THE KEEPER ===
  s3_keeper_pre: {
    id: 's3_keeper_pre',
    titleEn: 'NO ESCAPE',
    titleAr: 'لا مهرب',
    lines: [
      {
        speaker: 'keeper',
        en: 'Came back?',
        ar: 'رجعت؟',
      },
      {
        speaker: 'kareem',
        en: 'I was never here.',
        ar: 'أنا عمري ما كنت هنا.',
      },
      {
        speaker: 'keeper',
        en: 'No door opens here without a price.',
        ar: 'مفيش باب هنا بيتفتح من غير تمن.',
      },
      {
        speaker: 'kareem',
        en: 'I want out.',
        ar: 'أنا عايز أخرج.',
        lossOfControl: 'wallHit',
      },
      {
        speaker: 'keeper',
        en: 'You always walked out. From talking. From facing things. From people.',
        ar: 'إنت طول عمرك كنت بتخرج. من الكلام. من المواجهة. من الناس.',
      },
    ],
  },

  s3_keeper_post: {
    id: 's3_keeper_post',
    titleEn: 'THE OPEN DOOR',
    titleAr: 'الباب المفتوح',
    lines: [
      {
        speaker: 'keeper',
        en: 'The door is open.',
        ar: 'الباب مفتوح.',
      },
      {
        speaker: 'kareem',
        en: 'Then why are you still standing there?',
        ar: 'أمال ليه واقف؟',
      },
      {
        speaker: 'keeper',
        en: 'So you know this time you chose to walk inside.',
        ar: 'عشان تعرف إنك المرة دي اللي اختار يدخل.',
        silence: true,
      },
    ],
  },

  // === STAGE 4: OLD SCHOOL — THE CHILD ===
  s4_child_chalk: {
    id: 's4_child_chalk',
    titleEn: 'THE CHILD',
    titleAr: 'الطفل',
    lines: [
      {
        speaker: 'child',
        pose: 'point',
        en: 'Is that your family?',
        ar: 'دي عيلتك؟',
      },
      {
        speaker: 'kareem',
        en: 'I do not know.',
        ar: 'مش عارف.',
      },
      {
        speaker: 'child',
        pose: 'idle',
        en: 'You used to laugh more.',
        ar: 'كنت بتضحك أكتر.',
      },
      {
        speaker: 'kareem',
        en: 'Do you know me?',
        ar: 'إنت تعرفني؟',
      },
      {
        speaker: 'child',
        en: 'I used to see you.',
        ar: 'كنت بشوفك.',
      },
      {
        speaker: 'kareem',
        en: 'What was I doing?',
        ar: 'كنت بعمل إيه؟',
      },
      {
        speaker: 'child',
        en: 'You were yelling.',
        ar: 'كنت بتزعق.',
      },
      {
        speaker: 'kareem',
        en: 'I am sorry.',
        ar: 'أنا آسف.',
        choices: [
          {
            id: 'c_s4_try',
            tone: 'honest',
            en: 'I felt like nobody understood me.',
            ar: 'كنت حاسس إن محدش بيفهمني.',
            replySpeaker: 'child',
            replyEn: 'Maybe. But you did not understand them either.',
            replyAr: 'يمكن. بس أنت كمان مكنتش بتفهمهم.',
          },
          {
            id: 'c_s4_tired',
            tone: 'vulnerable',
            en: 'I was just exhausted.',
            ar: 'كنت تعبان بس.',
            replySpeaker: 'child',
            replyEn: 'I know. I just wish you had said so without shouting.',
            replyAr: 'عارف. بس كنت ممكن تقول كده من غير ما تزعق.',
          },
        ],
      },
      {
        speaker: 'child',
        en: 'I am not upset because you yelled. I am upset because you said nobody loved you, while people were still trying.',
        ar: 'أنا مش زعلان عشان زعقت. أنا زعلان عشان قلت إن محدش بيحبك، مع إن فيه ناس كانت بتحاول.',
      },
    ],
  },

  s4_child_end: {
    id: 's4_child_end',
    titleEn: 'THE OLD DRAWING',
    titleAr: 'الرسمة القديمة',
    lines: [
      {
        speaker: 'child',
        pose: 'reach',
        en: 'She was waiting for you.',
        ar: 'هي كانت بتستناك.',
      },
      {
        speaker: 'kareem',
        en: 'Who?',
        ar: 'مين؟',
      },
      {
        speaker: 'child',
        en: 'Your mom.',
        ar: 'مامتك.',
      },
      {
        speaker: 'kareem',
        en: 'I was going to her.',
        ar: 'أنا كنت رايح لها.',
      },
      {
        speaker: 'child',
        en: 'I know.',
        ar: 'عارف.',
      },
      {
        speaker: 'kareem',
        en: 'Then why are you looking at me like that?',
        ar: 'طب ليه بتبصلي كده؟',
      },
      {
        speaker: 'child',
        en: 'Because you could have told her you were tired before everything ended.',
        ar: 'عشان كنت ممكن تقول لها إنك تعبان قبل ما كل حاجة تخلص.',
      },
      {
        speaker: 'child',
        pose: 'turn',
        en: 'You stood close to them in the drawing. You do not look close in it.',
        ar: 'كنت قريب منهم... مش باين عليك.',
        silence: true,
      },
    ],
  },

  // === STAGE 5: FACTORY — THE WITNESS & THE CONSEQUENCE ===
  s5_witness_factory: {
    id: 's5_witness_factory',
    titleEn: 'WHAT YOU CREATED',
    titleAr: 'ما صنعته',
    lines: [
      {
        speaker: 'witness',
        pose: 'idle',
        en: 'Do you see that?',
        ar: 'شايف ده؟',
      },
      {
        speaker: 'kareem',
        en: 'A factory.',
        ar: 'مصنع.',
      },
      {
        speaker: 'witness',
        en: 'No. Those are the things you kept doing while telling yourself you could not.',
        ar: 'لا. دي الحاجات اللي فضلت تعملها لما كنت بتقول إنك مش قادر.',
      },
      {
        speaker: 'witness',
        en: 'Every time you lost something, you looked for someone to blame.',
        ar: 'كل مرة كنت بتخسر فيها، كنت بتدور على حد تلومه.',
      },
      {
        speaker: 'kareem',
        en: 'What do you want me to do?',
        ar: 'وإنت عايزني أعمل إيه؟',
      },
      {
        speaker: 'witness',
        en: 'Nothing. This time... just listen.',
        ar: 'ولا حاجة. المرة دي بس... اسمع.',
        silence: true,
      },
    ],
  },

  s5_consequence_post: {
    id: 's5_consequence_post',
    titleEn: 'INTENT',
    titleAr: 'النية',
    lines: [
      {
        speaker: 'kareem',
        en: 'I did not mean to.',
        ar: 'أنا مكنتش أقصد.',
      },
      {
        speaker: 'witness',
        en: 'I know.',
        ar: 'عارف.',
      },
      {
        speaker: 'kareem',
        en: 'Then why did all of it happen?',
        ar: 'طب ليه كل حاجة حصلت؟',
      },
      {
        speaker: 'witness',
        en: 'Because intention does not always fix what we do.',
        ar: 'لأن النية مش دايمًا بتصلح اللي بنعمله.',
        silence: true,
      },
    ],
  },

  // === STAGE 6: DROWNED CITY — 10:15 & MOTHER'S ECHO ===
  s6_mother_echo: {
    id: 's6_mother_echo',
    titleEn: '10:15',
    titleAr: '١٠:١٥',
    lines: [
      {
        speaker: 'kareem',
        en: 'I saw the missed call.',
        ar: 'أنا كنت شايف المكالمة.',
        silence: true,
      },
      {
        speaker: 'mother_echo',
        pose: 'idle',
        en: 'You are late, my dear.',
        ar: 'اتأخرت يا حبيبي.',
      },
      {
        speaker: 'kareem',
        en: 'Mom?',
        ar: 'ماما؟',
      },
      {
        speaker: 'mother_echo',
        pose: 'reach',
        en: 'I was waiting for you.',
        ar: 'كنت مستنياك.',
      },
      {
        speaker: 'kareem',
        en: 'I am sorry. For everything.',
        ar: 'أنا آسف... على كل حاجة.',
      },
      {
        speaker: 'mother_echo',
        pose: 'bow',
        en: 'I did not want you to apologize every time. I only wanted you to talk to me.',
        ar: 'أنا مش عايزاك تعتذر كل مرة. كنت عايزاك بس تتكلم معايا.',
      },
      {
        speaker: 'kareem',
        en: 'I was tired. I needed you.',
        ar: 'أنا كنت تعبان. كنت محتاجك.',
      },
      {
        speaker: 'mother_echo',
        pose: 'glitch',
        en: 'And I was there. You just were not listening.',
        ar: 'وأنا كنت موجودة... بس أنت مكنتش بتسمع.',
        silence: true,
      },
    ],
  },

  // === STAGE 7: MEMORY FOREST — EVERYONE REMEMBERS ===
  s7_everyone_talks: {
    id: 's7_everyone_talks',
    titleEn: 'EVERYONE REMEMBERS',
    titleAr: 'الجميع يتذكر',
    lines: [
      {
        speaker: 'mara',
        pose: 'cold',
        en: 'How did you want us to remember you?',
        ar: 'كنت عايزنا نفضل فاكرينك إزاي؟',
      },
      {
        speaker: 'kareem',
        en: 'As a good person.',
        ar: 'كشخص كويس.',
      },
      {
        speaker: 'mara',
        pose: 'tired',
        en: 'And did you see yourself that way?',
        ar: 'وأنت كنت شايف نفسك كده؟',
      },
      {
        speaker: 'kareem',
        en: 'No.',
        ar: 'لا.',
      },
      {
        speaker: 'mara',
        en: 'There. That is your first honest answer.',
        ar: 'أهو. دي أول إجابة صادقة.',
      },
      {
        speaker: 'child',
        pose: 'idle',
        en: 'Are you angry at us?',
        ar: 'هو أنت زعلان مننا؟',
      },
      {
        speaker: 'kareem',
        en: 'I am angry at everything.',
        ar: 'أنا زعلان من كل حاجة.',
      },
      {
        speaker: 'child',
        en: 'Even yourself?',
        ar: 'حتى من نفسك؟',
      },
      {
        speaker: 'kareem',
        en: 'Especially myself.',
        ar: 'خصوصًا من نفسي.',
      },
      {
        speaker: 'witness',
        en: 'Anger will not change what happened.',
        ar: 'الغضب مش هيغير اللي حصل.',
      },
      {
        speaker: 'kareem',
        en: 'I do not want to change it.',
        ar: 'أنا مش عايز أغيره.',
      },
      {
        speaker: 'witness',
        en: 'Then what do you want?',
        ar: 'أمال عايز إيه؟',
      },
      {
        speaker: 'kareem',
        en: 'I do not know.',
        ar: 'مش عارف.',
        silence: true,
      },
    ],
  },

  // === STAGE 8: FINAL CITY & CHURCH — WITNESS & FINAL JUDGE ===
  s8_witness_walk: {
    id: 's8_witness_walk',
    titleEn: 'NO FORGIVENESS',
    titleAr: 'لا غفران',
    lines: [
      {
        speaker: 'kareem',
        en: 'They all remember.',
        ar: 'كلهم فاكرين.',
      },
      {
        speaker: 'witness',
        en: 'Yes.',
        ar: 'أيوه.',
      },
      {
        speaker: 'kareem',
        en: 'You are still here.',
        ar: 'إنت لسه هنا.',
      },
      {
        speaker: 'witness',
        en: 'I never left. I am the part that stayed remembering.',
        ar: 'أنا مكنتش بمشي. أنا الجزء اللي فضِل فاكر.',
        silence: true,
      },
    ],
  },

  s8_judge_pre: {
    id: 's8_judge_pre',
    titleEn: 'THE FINAL JUDGE',
    titleAr: 'القاضي الأخير',
    lines: [
      {
        speaker: 'final_judge',
        en: 'What brought you here?',
        ar: 'إيه اللي جابك هنا؟',
      },
      {
        speaker: 'kareem',
        en: 'I want the truth.',
        ar: 'عايز أعرف الحقيقة.',
      },
      {
        speaker: 'final_judge',
        en: 'No. You want a version you can live with.',
        ar: 'لا. أنت عايز تسمع نسخة تقدر تعيش معاها.',
      },
      {
        speaker: 'kareem',
        en: 'I loved them.',
        ar: 'أنا كنت بحبهم.',
      },
      {
        speaker: 'final_judge',
        en: 'And you hurt them.',
        ar: 'وأذيتهم.',
      },
      {
        speaker: 'kareem',
        en: 'I was tired!',
        ar: 'كنت تعبان!',
        lossOfControl: 'refuseMove',
      },
      {
        speaker: 'final_judge',
        en: 'And you thought you were the only one?',
        ar: 'وأنت فاكر إنك الوحيد؟',
      },
      {
        speaker: 'kareem',
        en: 'I do not know what to do!',
        ar: 'أنا مش عارف أعمل إيه!',
      },
      {
        speaker: 'final_judge',
        en: 'I will not judge you for making mistakes. Only for searching for excuses to look innocent instead of admitting you could have been better.',
        ar: 'مش هحكم عليك عشان أخطأت... عشان فضلت تدور على سبب يخليك بريء، بدل ما تعترف إنك كنت قادر تكون أفضل.',
        silence: true,
      },
    ],
  },

  // === CLOSING ENDING CONFESSION SCENE ===
  nf_ending_confession: {
    id: 'nf_ending_confession',
    titleEn: 'THE EMPTY ROOM',
    titleAr: 'الغرفة الفارغة',
    isEndingConfession: true,
    lines: [
      {
        speaker: 'kareem',
        en: 'I thought if I kept blaming myself, it meant I still loved them.',
        ar: 'كنت فاكر إن لو فضلت ألوم نفسي، ده معناه إني لسه بحبهم.',
        silence: true,
      },
      {
        speaker: 'kareem',
        en: 'I was punishing myself... and everyone who tried to come close.',
        ar: 'بس أنا كنت بعاقب نفسي... وبعاقب أي حد يقرب مني.',
      },
      {
        speaker: 'kareem',
        en: 'I was tired. That does not mean nobody else was tired too.',
        ar: 'أنا كنت تعبان. بس ده مش معناه إن محدش غيري كان بيتعب.',
      },
      {
        speaker: 'kareem',
        en: 'I am not asking you to forgive me.',
        ar: 'أنا مش طالب منك تسامحيني.',
      },
      {
        speaker: 'mara',
        pose: 'cold',
        en: 'Good.',
        ar: 'كويس.',
      },
      {
        speaker: 'kareem',
        en: 'I only wanted you to know I understood.',
        ar: 'كنت بس عايزك تعرفي إني فهمت.',
      },
      {
        speaker: 'mara',
        pose: 'turn',
        en: 'Understanding does not bring anything back. And I cannot tell you everything is okay now.',
        ar: 'الفهم مش بيرجع حاجة. وأنا مش هقدر أقولك إن كل حاجة بقت كويسة.',
      },
      {
        speaker: 'kareem',
        en: 'I am not waiting for that.',
        ar: 'مش مستني ده.',
        silence: true,
      },
    ],
  },
};

export const NF_AUDIO_LOGS: AudioLogDef[] = [
  {
    id: 'log_hospital_01',
    stageId: 'nf_awakening',
    x: 1180,
    y: 486,
    titleEn: 'Tape 01 · Ward B',
    titleAr: 'تسجيل ١ · العنبر ب',
    speaker: 'unknown',
    durationLabel: '0:19',
    cutShort: true,
    transcriptEn: '"He stopped answering visitors on the third week. Kept staring at the window saying it was 10:15—even when the clock stopped moving..." [static]',
    transcriptAr: '"توقف عن استقبال الزوار في الأسبوع الثالث. ظل يحدّق في النافذة ويقول إن الساعة ١٠:١٥... حتى بعد أن توقفت..." [تشويش]',
  },
  {
    id: 'log_street_02',
    stageId: 'nf_left_behind',
    x: 1460,
    y: 486,
    titleEn: 'Voicemail · Deleted',
    titleAr: 'رسالة صوتية · محذوفة',
    speaker: 'mara',
    durationLabel: '0:24',
    transcriptEn: '"Kareem, I waited downstairs for forty minutes. You did not have to fix everything tonight. You just had to pick up the phone."',
    transcriptAr: '"كريم، استنيتك تحت البيت أربعين دقيقة. مكنتش مضطر تصلح كل حاجة النهارده. كان يكفي بس ترد."',
  },
  {
    id: 'log_prison_03',
    stageId: 'nf_no_escape',
    x: 1760,
    y: 356,
    titleEn: 'Tape 03 · Self-Note',
    titleAr: 'تسجيل ٣ · ملاحظة قديمة',
    speaker: 'kareem',
    durationLabel: '0:12',
    cutShort: true,
    transcriptEn: '"If I stay quiet nobody gets hurt. If I leave before they do—"',
    transcriptAr: '"لو فضلت ساكت محدش هيتأذى. لو مشيت قبل ما هم يمشوا..."',
  },
  {
    id: 'log_school_04',
    stageId: 'nf_child',
    x: 1620,
    y: 486,
    titleEn: 'Cassette · Hallway',
    titleAr: 'شريط · الممر',
    speaker: 'child',
    durationLabel: '0:15',
    transcriptEn: '"The teacher asked why he drew a door in the middle of the room. He said it was so he could leave when it got loud."',
    transcriptAr: '"المدرس سأله ليه راسم باب في نص الأوضة. قال عشان يخرج لما الدنيا تعلى."',
  },
  {
    id: 'log_factory_05',
    stageId: 'nf_created',
    x: 1960,
    y: 366,
    titleEn: 'Shift Log · 02:14 AM',
    titleAr: 'سجل المناوبة · ٢:١٤ ص',
    speaker: 'kareem',
    durationLabel: '0:17',
    cutShort: true,
    transcriptEn: '"Took the double shift again. Mom called twice. I told myself I was doing this for her. I am not sure I even—"',
    transcriptAr: '"خدت شيفتين تاني. ماما اتصلت مرتين. قلت لنفسي إني بعمل ده عشانها... مش متأكد إني فعلًا—"',
  },
  {
    id: 'log_drowned_06',
    stageId: 'nf_drowned',
    x: 2420,
    y: 486,
    titleEn: 'THE LAST MEMORY · Beloved',
    titleAr: 'الذكرى الأخيرة · الحبيبة',
    speaker: 'last_memory',
    durationLabel: '0:21',
    transcriptEn: '"I do not want you to become someone else for me. I only want you to stop punishing yourself and everyone who tries to get close to you."',
    transcriptAr: '"أنا مش عايزاك تبقى شخص تاني عشاني. أنا بس عايزاك تبطل تعاقب نفسك وكل اللي بيحاولوا يقربوا منك."',
  },
  {
    id: 'log_forest_07',
    stageId: 'nf_everyone',
    x: 1840,
    y: 486,
    titleEn: 'Tape 07 · Echo',
    titleAr: 'تسجيل ٧ · صدى',
    speaker: 'mother_echo',
    durationLabel: '0:09',
    cutShort: true,
    transcriptEn: '"Tell him we are eating dinner early tonight. Tell him not to stay out in the rain..." [silence]',
    transcriptAr: '"قولوا له هنتعشى بدري النهارده. قولوا له ما يتأخرش في المطر..." [صمت]',
  },
  {
    id: 'log_church_08',
    stageId: 'nf_no_forgiveness',
    x: 1420,
    y: 486,
    titleEn: 'Tape 08 · Unsent',
    titleAr: 'تسجيل ٨ · لم يُرسل',
    speaker: 'kareem',
    durationLabel: '0:14',
    transcriptEn: '"I kept waiting for someone to say it was not my fault. I think I always knew I was asking the wrong question."',
    transcriptAr: '"فضلت مستني حد يقولي مش غلطتي. أظن إني طول الوقت كنت عارف إني بسأل السؤال الغلط."',
  },
];

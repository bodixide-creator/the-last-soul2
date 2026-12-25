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
  promptAr: 'لقد وصلت إلى النهاية… لكن هل أنت متأكد أنك تريد معرفة ما حدث فعلًا؟',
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
        ar: 'أتزال تبحث عمن يحبك؟',
      },
      {
        speaker: 'kareem',
        en: 'Who are you?',
        ar: 'من أنتِ؟',
      },
      {
        speaker: 'mara',
        pose: 'talk',
        en: 'One of the people you used to say you loved.',
        ar: 'إحدى من كنتَ تقول إنك تحبهم.',
      },
      {
        speaker: 'kareem',
        en: 'I do not remember.',
        ar: 'لا أذكر.',
      },
      {
        speaker: 'mara',
        pose: 'cold',
        en: 'I know. That was always your problem. You forgot everything you did, yet you never forgot that you were the victim.',
        ar: 'أعلم. تلك كانت مشكلتك دائمًا؛ تنسى كل ما فعلت، ولا تنسى أبدًا أنك الضحية.',
        lossOfControl: 'shudder',
        choices: [
          {
            id: 'c_s1_listen',
            tone: 'vulnerable',
            en: 'I want you to listen to me.',
            ar: 'أريدكِ أن تسمعيني.',
            replySpeaker: 'mara',
            replyEn: 'Not everything you ask for has to happen.',
            replyAr: 'ليس كل ما تطلبه لا بد أن يتحقق.',
          },
          {
            id: 'c_s1_dunno',
            tone: 'honest',
            en: 'I do not know what I want from you.',
            ar: 'لا أعلم ما أريده منكِ.',
            replySpeaker: 'mara',
            replyEn: 'At least that sounds like you.',
            replyAr: 'على الأقل هذا يشبهك.',
          },
          {
            id: 'c_s1_hate',
            tone: 'defensive',
            en: 'I want you to stop hating me.',
            ar: 'أريدكِ أن تكفي عن كرهي.',
            replySpeaker: 'mara',
            replyEn: 'I stopped caring long before I had energy left to hate.',
            replyAr: 'لقد أنهكتني الأيام قبل أن يبقى لدي جهد لأكرهك.',
          },
        ],
      },
      {
        speaker: 'kareem',
        en: 'I was not okay back then.',
        ar: 'لم أكن بخير حينها.',
      },
      {
        speaker: 'mara',
        pose: 'turn',
        en: 'Neither were we. The difference is we did not ask anyone else to pay for it.',
        ar: 'ولا نحن كنا بخير. الفارق أننا لم نطلب من أحد أن يدفع الثمن بدلًا منا.',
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
        ar: 'كنت هنا.',
      },
      {
        speaker: 'witness',
        pose: 'idle',
        en: 'Yes.',
        ar: 'نعم.',
      },
      {
        speaker: 'kareem',
        en: 'Everything was here.',
        ar: 'كل شيء كان هنا.',
      },
      {
        speaker: 'witness',
        pose: 'cold',
        en: 'Not everything.',
        ar: 'ليس كل شيء.',
        silence: true,
      },
      {
        speaker: 'witness',
        pose: 'idle',
        en: 'I was here before you arrived.',
        ar: 'كنت هنا قبل أن تصل.',
      },
      {
        speaker: 'kareem',
        en: 'Are you watching me?',
        ar: 'أتراقبني؟',
      },
      {
        speaker: 'witness',
        en: 'No. I remember.',
        ar: 'لا. أنا أتذكر.',
      },
      {
        speaker: 'kareem',
        en: 'Remember what?',
        ar: 'تتذكر ماذا؟',
      },
      {
        speaker: 'witness',
        pose: 'glitch',
        en: 'The version of yourself you forgot.',
        ar: 'النسخة التي نسيتها من نفسك.',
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
        ar: 'أظننت أن الناس سيبقون بانتظارك حتى تشعر أنك مستعد؟',
      },
      {
        speaker: 'kareem',
        en: 'Do you see me as a monster?',
        ar: 'أترينني وحشًا؟',
      },
      {
        speaker: 'mara',
        pose: 'cold',
        en: 'I see someone who hurt people, and always had a reason ready.',
        ar: 'أرى شخصًا آذى الناس، وكان يملك دائمًا عذرًا جاهزًا.',
      },
      {
        speaker: 'kareem',
        en: 'I was afraid of becoming a burden.',
        ar: 'كنت أخشى أن أصبح عبئًا.',
      },
      {
        speaker: 'mara',
        pose: 'talk',
        en: 'And you made everyone around you feel responsible for saving you.',
        ar: 'وجعلت كل من حولك يشعر أنه مسؤول عن إنقاذك.',
      },
      {
        speaker: 'kareem',
        en: 'Is there nothing good anyone remembers about me?',
        ar: 'ألا يذكر أحد شيئًا طيبًا عني؟',
      },
      {
        speaker: 'mara',
        pose: 'tired',
        en: 'There is. That is what makes it harder.',
        ar: 'بلى. وهذا ما يجعل الأمر أشد ألمًا.',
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
        ar: 'عدت؟',
      },
      {
        speaker: 'kareem',
        en: 'I was never here.',
        ar: 'لم أكن هنا قط.',
      },
      {
        speaker: 'keeper',
        en: 'No door opens here without a price.',
        ar: 'لا يُفتح باب هنا بلا ثمن.',
      },
      {
        speaker: 'kareem',
        en: 'I want out.',
        ar: 'أريد الخروج.',
        lossOfControl: 'wallHit',
      },
      {
        speaker: 'keeper',
        en: 'You always walked out. From talking. From facing things. From people.',
        ar: 'لطالما كنت تنسحب. من الحديث، من المواجهة، ومن الناس.',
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
        ar: 'إذًا لمَ لا تزال واقفًا؟',
      },
      {
        speaker: 'keeper',
        en: 'So you know this time you chose to walk inside.',
        ar: 'لكي تعلم أنك هذه المرة اخترتَ الدخول بإرادتك.',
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
        ar: 'أهذه عائلتك؟',
      },
      {
        speaker: 'kareem',
        en: 'I do not know.',
        ar: 'لا أعلم.',
      },
      {
        speaker: 'child',
        pose: 'idle',
        en: 'You used to laugh more.',
        ar: 'كنتَ تضحك أكثر.',
      },
      {
        speaker: 'kareem',
        en: 'Do you know me?',
        ar: 'أتعرفني؟',
      },
      {
        speaker: 'child',
        en: 'I used to see you.',
        ar: 'كنتُ أراك.',
      },
      {
        speaker: 'kareem',
        en: 'What was I doing?',
        ar: 'ماذا كنتُ أفعل؟',
      },
      {
        speaker: 'child',
        en: 'You were yelling.',
        ar: 'كنتَ تصرخ.',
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
            ar: 'شعرتُ أن لا أحد يفهمني.',
            replySpeaker: 'child',
            replyEn: 'Maybe. But you did not understand them either.',
            replyAr: 'ربما. لكنك أنت أيضًا لم تفهمهم.',
          },
          {
            id: 'c_s4_tired',
            tone: 'vulnerable',
            en: 'I was just exhausted.',
            ar: 'كنتُ منهكًا فحسب.',
            replySpeaker: 'child',
            replyEn: 'I know. I just wish you had said so without shouting.',
            replyAr: 'أعلم. تمنيتُ لو قلتَ ذلك دون صراخ.',
          },
        ],
      },
      {
        speaker: 'child',
        en: 'I am not upset because you yelled. I am upset because you said nobody loved you, while people were still trying.',
        ar: 'لستُ حزينًا لأنك صرخت، بل لأنك قلتَ إن لا أحد يحبك، بينما كان هناك من لا يزال يحاول.',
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
        ar: 'كانت تنتظرك.',
      },
      {
        speaker: 'kareem',
        en: 'Who?',
        ar: 'من؟',
      },
      {
        speaker: 'child',
        en: 'Your mom.',
        ar: 'أمك.',
      },
      {
        speaker: 'kareem',
        en: 'I was going to her.',
        ar: 'كنتُ ذاهبًا إليها.',
      },
      {
        speaker: 'child',
        en: 'I know.',
        ar: 'أعلم.',
      },
      {
        speaker: 'kareem',
        en: 'Then why are you looking at me like that?',
        ar: 'إذًا لمَ تنظر إليّ هكذا؟',
      },
      {
        speaker: 'child',
        en: 'Because you could have told her you were tired before everything ended.',
        ar: 'لأنك كنت تستطيع أن تخبرها أنك متعب قبل أن ينتهي كل شيء.',
      },
      {
        speaker: 'child',
        pose: 'turn',
        en: 'You stood close to them in the drawing. You do not look close in it.',
        ar: 'وقفتَ قريبًا منهم في الرسمة... لكنك لا تبدو قريبًا فيها.',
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
        ar: 'أترى ذلك؟',
      },
      {
        speaker: 'kareem',
        en: 'A factory.',
        ar: 'مصنع.',
      },
      {
        speaker: 'witness',
        en: 'No. Those are the things you kept doing while telling yourself you could not.',
        ar: 'لا. تلك هي الأشياء التي واصلت فعلها وأنت تقنع نفسك أنك عاجز.',
      },
      {
        speaker: 'witness',
        en: 'Every time you lost something, you looked for someone to blame.',
        ar: 'في كل مرة خسرتَ فيها شيئًا، بحثتَ عمن تلومه.',
      },
      {
        speaker: 'kareem',
        en: 'What do you want me to do?',
        ar: 'ماذا تريدني أن أفعل؟',
      },
      {
        speaker: 'witness',
        en: 'Nothing. This time... just listen.',
        ar: 'لا شيء. هذه المرة... أصغِ فحسب.',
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
        ar: 'لم أقصد ذلك.',
      },
      {
        speaker: 'witness',
        en: 'I know.',
        ar: 'أعلم.',
      },
      {
        speaker: 'kareem',
        en: 'Then why did all of it happen?',
        ar: 'إذًا لمَ حدث كل هذا؟',
      },
      {
        speaker: 'witness',
        en: 'Because intention does not always fix what we do.',
        ar: 'لأن النية لا تُصلح دائمًا ما نرتكبه.',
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
        ar: 'رأيتُ المكالمة الفائتة.',
        silence: true,
      },
      {
        speaker: 'mother_echo',
        pose: 'idle',
        en: 'You are late, my dear.',
        ar: 'تأخرتَ يا حبيبي.',
      },
      {
        speaker: 'kareem',
        en: 'Mom?',
        ar: 'أمي؟',
      },
      {
        speaker: 'mother_echo',
        pose: 'reach',
        en: 'I was waiting for you.',
        ar: 'كنتُ أنتظرك.',
      },
      {
        speaker: 'kareem',
        en: 'I am sorry. For everything.',
        ar: 'أنا آسف... على كل شيء.',
      },
      {
        speaker: 'mother_echo',
        pose: 'bow',
        en: 'I did not want you to apologize every time. I only wanted you to talk to me.',
        ar: 'لم أردك أن تعتذر في كل مرة، بل أردتك أن تتحدث إليّ فحسب.',
      },
      {
        speaker: 'kareem',
        en: 'I was tired. I needed you.',
        ar: 'كنتُ متعبًا، وكنتُ أحتاج إليكِ.',
      },
      {
        speaker: 'mother_echo',
        pose: 'glitch',
        en: 'And I was there. You just were not listening.',
        ar: 'وكنتُ هناك... لكنك لم تكن تصغي.',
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
        ar: 'كيف أردتنا أن نتذكرك؟',
      },
      {
        speaker: 'kareem',
        en: 'As a good person.',
        ar: 'كإنسان طيب.',
      },
      {
        speaker: 'mara',
        pose: 'tired',
        en: 'And did you see yourself that way?',
        ar: 'وهل كنتَ ترى نفسك كذلك؟',
      },
      {
        speaker: 'kareem',
        en: 'No.',
        ar: 'لا.',
      },
      {
        speaker: 'mara',
        en: 'There. That is your first honest answer.',
        ar: 'ها هي أول إجابة صادقة منك.',
      },
      {
        speaker: 'child',
        pose: 'idle',
        en: 'Are you angry at us?',
        ar: 'أأنت غاضب منا؟',
      },
      {
        speaker: 'kareem',
        en: 'I am angry at everything.',
        ar: 'أنا غاضب من كل شيء.',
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
        ar: 'الغضب لن يغيّر ما حدث.',
      },
      {
        speaker: 'kareem',
        en: 'I do not want to change it.',
        ar: 'لا أريد تغييره.',
      },
      {
        speaker: 'witness',
        en: 'Then what do you want?',
        ar: 'إذًا ماذا تريد؟',
      },
      {
        speaker: 'kareem',
        en: 'I do not know.',
        ar: 'لا أعلم.',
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
        ar: 'جميعهم يتذكرون.',
      },
      {
        speaker: 'witness',
        en: 'Yes.',
        ar: 'نعم.',
      },
      {
        speaker: 'kareem',
        en: 'You are still here.',
        ar: 'ما زلتَ هنا.',
      },
      {
        speaker: 'witness',
        en: 'I never left. I am the part that stayed remembering.',
        ar: 'لم أرحل قط. أنا الجزء الذي بقي يتذكر.',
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
        ar: 'ما الذي جاء بك إلى هنا؟',
      },
      {
        speaker: 'kareem',
        en: 'I want the truth.',
        ar: 'أريد معرفة الحقيقة.',
      },
      {
        speaker: 'final_judge',
        en: 'No. You want a version you can live with.',
        ar: 'لا. بل تريد روايةً تطيق العيش معها.',
      },
      {
        speaker: 'kareem',
        en: 'I loved them.',
        ar: 'كنتُ أحبهم.',
      },
      {
        speaker: 'final_judge',
        en: 'And you hurt them.',
        ar: 'وآذيتهم.',
      },
      {
        speaker: 'kareem',
        en: 'I was tired!',
        ar: 'كنتُ متعبًا!',
        lossOfControl: 'refuseMove',
      },
      {
        speaker: 'final_judge',
        en: 'And you thought you were the only one?',
        ar: 'وظننتَ أنك الوحيد؟',
      },
      {
        speaker: 'kareem',
        en: 'I do not know what to do!',
        ar: 'لا أعلم ماذا أفعل!',
      },
      {
        speaker: 'final_judge',
        en: 'I will not judge you for making mistakes. Only for searching for excuses to look innocent instead of admitting you could have been better.',
        ar: 'لن أحكم عليك لأنك أخطأت، بل لأنك ظللتَ تبحث عن أعذار تُبقيك بريئًا، بدل أن تعترف بأنك كنت تستطيع أن تكون أفضل.',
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
        ar: 'ظننتُ أنني إذا واصلتُ لوم نفسي، فهذا يعني أنني ما زلت أحبهم.',
        silence: true,
      },
      {
        speaker: 'kareem',
        en: 'I was punishing myself... and everyone who tried to come close.',
        ar: 'لكنني كنتُ أعاقب نفسي... وأعاقب كل من حاول الاقتراب مني.',
      },
      {
        speaker: 'kareem',
        en: 'I was tired. That does not mean nobody else was tired too.',
        ar: 'كنتُ متعبًا، لكن ذلك لا يعني أن غيري لم يكن متعبًا أيضًا.',
      },
      {
        speaker: 'kareem',
        en: 'I am not asking you to forgive me.',
        ar: 'لا أطلب منكِ أن تسامحيني.',
      },
      {
        speaker: 'mara',
        pose: 'cold',
        en: 'Good.',
        ar: 'حسنًا.',
      },
      {
        speaker: 'kareem',
        en: 'I only wanted you to know I understood.',
        ar: 'أردتُ فقط أن تعلمي أنني فهمت.',
      },
      {
        speaker: 'mara',
        pose: 'turn',
        en: 'Understanding does not bring anything back. And I cannot tell you everything is okay now.',
        ar: 'الفهم لا يعيد شيئًا، ولا أستطيع أن أخبرك أن كل شيء قد عاد كما كان.',
      },
      {
        speaker: 'kareem',
        en: 'I am not waiting for that.',
        ar: 'لستُ أنتظر ذلك.',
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
    transcriptAr: '"كريم، انتظرتُك أسفل المنزل أربعين دقيقة. لم تكن مضطرًا لإصلاح كل شيء الليلة... كان يكفي فقط أن تجيب."',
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
    transcriptAr: '"إن التزمتُ الصمت فلن يتأذى أحد. إن رحلتُ قبل أن يرحلوا..."',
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
    transcriptAr: '"سأله المعلم لمَ رسم بابًا في منتصف الغرفة. أجاب: كي أخرج حين يشتد الضجيج."',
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
    transcriptAr: '"أخذتُ نوبتين إضافيتين مجددًا. اتصلت أمي مرتين. أقنعتُ نفسي أنني أفعل ذلك لأجلها... ولست متأكدًا أنني—"',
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
    transcriptAr: '"لا أريدك أن تصبح شخصًا آخر لأجلي. أريدك فقط أن تكفّ عن معاقبة نفسك وكل من يحاول الاقتراب منك."',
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
    transcriptAr: '"أخبروه أننا سنتناول العشاء مبكرًا الليلة. وأخبروه ألّا يتأخر تحت المطر..." [صمت]',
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
    transcriptAr: '"ظللتُ أنتظر من يخبرني أن الخطأ لم يكن خطئي. وأظن أنني كنت أعلم دائمًا أنني أطرح السؤال الخطأ."',
  },
];

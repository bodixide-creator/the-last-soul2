import type { AreaId, BossId, DialogueLine, Language, SpeakerId } from './types';

export interface UiStrings {
  title: string;
  subtitle: string;
  continueGame: string;
  newGame: string;
  loadGame: string;
  settings: string;
  credits: string;
  memories: string;
  quit: string;
  resume: string;
  saveGame: string;
  restartArea: string;
  returnToMenu: string;
  paused: string;
  overwriteTitle: string;
  overwriteBody: string;
  confirm: string;
  cancel: string;
  close: string;
  back: string;
  emptySlot: string;
  slotLabel: string;
  playtime: string;
  progress: string;
  saved: string;
  savedConfirm: string;
  gameOver: string;
  tryAgain: string;
  damageTaken: string;
  enemiesDefeated: string;
  masterVolume: string;
  musicVolume: string;
  sfxVolume: string;
  ambientVolume: string;
  dialogueVolume: string;
  language: string;
  english: string;
  arabic: string;
  fullscreen: string;
  resolutionScale: string;
  resAuto: string;
  resCrisp: string;
  resSoft: string;
  vsync: string;
  screenShake: string;
  subtitles: string;
  dialogueSpeed: string;
  speedSlow: string;
  speedNormal: string;
  speedFast: string;
  controls: string;
  pressAnyKey: string;
  on: string;
  off: string;
  moveLeft: string;
  moveRight: string;
  jump: string;
  dash: string;
  attack: string;
  heavyAttack: string;
  interact: string;
  soulPulse: string;
  pauseKey: string;
  controlHint: string;
  objectiveFindSoul: string;
  objectiveCrossWoods: string;
  objectiveCrossCity: string;
  objectiveCrossStation: string;
  objectiveCrossValley: string;
  objectiveCrossSwamp: string;
  objectiveCrossFortress: string;
  objectiveCrossRooftop: string;
  objectiveCrossVoid: string;
  objectiveConfrontBoss: string;
  objectiveEnterDoor: string;
  objectiveAwaken: string;
  objectiveFinalRoom: string;
  interactPrompt: string;
  openDoorPrompt: string;
  memoryPrompt: string;
  checkpointLit: string;
  noMemoriesYet: string;
  memoriesCollectedLabel: string;
  skipHint: string;
  cutsceneNext: string;
  cutsceneSkip: string;
  hpLabel: string;
  soulLabel: string;
  phaseLabel: string;
  introQuote: string;
  endingQuote1: string;
  endingQuote2: string;
  endingQuote3: string;
  endingEnd: string;
  deathFall: string;
  deathSlain: string;
  creditsRole1: string;
  creditsRole2: string;
  creditsRole3: string;
  creditsRole4: string;
  creditsRole5: string;
  quitMessage: string;
  resetDefaults: string;
  bossDefeatedBanner: string;
  puzzleSolvedToast: string;
  puzzleGateLocked: string;
  weaponUnlockedToast: string;
  controllerConnectedToast: string;
  psConnectedToast: string;
  controllerDisconnectedToast: string;
  switchWeaponHint: string;
  soulsLabel: string;
  mendAction: string;
  mendToast: string;
  lanternTierToast: string;
  touchControls: string;
  touchAuto: string;
  touchOn: string;
  touchOff: string;
  rotateLandscapeTitle: string;
  rotateLandscapeSub: string;
  puzzleSelectHint: string;
  puzzleLockedSlot: string;
  bagLabel: string;
  bagWeaponsTab: string;
  bagMemoriesTab: string;
  bagItemsTab: string;
  equipLabel: string;
  equippedLabel: string;
  undiscoveredLabel: string;
  damageLabel: string;
  heavyLabel: string;
  reachLabel: string;
  bossesSilencedLabel: string;
  lanternTierLabel: string;
  gamepadControls: string;
  switchWeaponLabel: string;
  prevWeaponLabel: string;
  nextWeaponLabel: string;
  pressControllerBtn: string;
  resetControllerDefaults: string;
  noControllerHint: string;
  areas: Record<AreaId, { name: string; concept: string }>;
  bosses: Record<BossId, { name: string; title: string }>;
  speakers: Record<SpeakerId, string>;
}

export const UI_STRINGS: Record<Language, UiStrings> = {
  en: {
    title: 'THE LAST SOUL',
    subtitle: 'A quiet journey back to who you are',
    continueGame: 'Continue',
    newGame: 'New Game',
    loadGame: 'Load Game',
    settings: 'Settings',
    credits: 'Credits',
    memories: 'Memories',
    quit: 'Quit',
    resume: 'Resume',
    saveGame: 'Save Game',
    restartArea: 'Restart Area',
    returnToMenu: 'Main Menu',
    paused: 'Paused',
    overwriteTitle: 'Begin a new journey?',
    overwriteBody: 'Existing progress in slot 1 will be replaced when you start a new game.',
    confirm: 'Begin',
    cancel: 'Cancel',
    close: 'Close',
    back: 'Back',
    emptySlot: 'Empty Slot',
    slotLabel: 'Slot',
    playtime: 'Time',
    progress: 'Progress',
    saved: 'Saved',
    savedConfirm: 'Progress saved.',
    gameOver: 'Faded Away',
    tryAgain: 'Try Again',
    damageTaken: 'Damage Taken',
    enemiesDefeated: 'Shadows Cleared',
    masterVolume: 'Master Volume',
    musicVolume: 'Music Volume',
    sfxVolume: 'Sound Effects',
    ambientVolume: 'Ambient Volume',
    dialogueVolume: 'Dialogue Volume',
    language: 'Language',
    english: 'English',
    arabic: 'العربية',
    fullscreen: 'Fullscreen',
    resolutionScale: 'Rendering',
    resAuto: 'Balanced',
    resCrisp: 'Sharp Pixel',
    resSoft: 'Atmospheric',
    vsync: 'VSync',
    screenShake: 'Screen Shake',
    subtitles: 'Subtitles',
    dialogueSpeed: 'Dialogue Speed',
    speedSlow: 'Slow',
    speedNormal: 'Normal',
    speedFast: 'Fast',
    controls: 'Controls',
    pressAnyKey: 'Press key...',
    on: 'On',
    off: 'Off',
    moveLeft: 'Move Left',
    moveRight: 'Move Right',
    jump: 'Jump / Double Jump',
    dash: 'Dash',
    attack: 'Attack',
    heavyAttack: 'Heavy Attack',
    interact: 'Interact',
    soulPulse: 'Soul Pulse',
    pauseKey: 'Pause',
    controlHint: 'A/D Move · Space/✕ Jump · J/□ Attack · K/△ Heavy · R1/1-4 Weapon · L1/I Bag · E/○ Interact · F Mend',
    objectiveFindSoul: 'Find who you are.',
    objectiveCrossWoods: 'Cross The Forgotten Woods.',
    objectiveCrossCity: 'Walk through The Hollow City.',
    objectiveCrossStation: 'Pass The Last Station.',
    objectiveCrossValley: 'Traverse The Pale Valley.',
    objectiveCrossSwamp: 'Survive The Silent Swamp.',
    objectiveCrossFortress: 'Ascend The Ashen Fortress.',
    objectiveCrossRooftop: 'Breathe above the noise.',
    objectiveCrossVoid: 'Reach the light in The Last Void.',
    objectiveConfrontBoss: 'Confront what waits ahead.',
    objectiveEnterDoor: 'Pass through the doorway.',
    objectiveAwaken: 'Inspect the room.',
    objectiveFinalRoom: 'Walk toward the distant door.',
    interactPrompt: 'Inspect',
    openDoorPrompt: 'Open Door',
    memoryPrompt: 'Remember',
    checkpointLit: 'Lantern kindled · Saved',
    noMemoriesYet: 'No memory fragments recovered yet.',
    memoriesCollectedLabel: 'Lost Memories',
    skipHint: 'Space / ✕ / ○ / Tap to continue',
    cutsceneNext: 'Next',
    cutsceneSkip: 'Skip',
    hpLabel: 'VITALITY',
    soulLabel: 'SOUL',
    phaseLabel: 'PHASE',
    introQuote: 'When was the last time you honestly told someone you were not okay?',
    endingQuote1: 'You do not have to stay broken to prove you loved them.',
    endingQuote2: 'Open the curtains. Answer your friends. Drink some water.',
    endingQuote3: 'Making it through the night is already enough.',
    endingEnd: 'THE LAST SOUL',
    deathFall: 'Claimed by the silent dark',
    deathSlain: 'Your lantern dimmed before the end',
    creditsRole1: 'Direction & Narrative',
    creditsRole2: 'Pixel Art & Animation',
    creditsRole3: 'World & Combat Design',
    creditsRole4: 'Ambient Score & Sound Design',
    creditsRole5: 'Engine & Localization',
    quitMessage: 'Thank you for walking through the dark. You may close this tab or return to the title.',
    resetDefaults: 'Reset Keys',
    bossDefeatedBanner: 'Shadow Silenced',
    puzzleSolvedToast: 'Seal Broken — The way forward opens',
    puzzleGateLocked: 'Sealed · Activate all nearby runes/braziers',
    weaponUnlockedToast: 'Weapon Acquired',
    controllerConnectedToast: 'Controller Connected',
    psConnectedToast: 'PlayStation Controller Connected (DualSense/DualShock)',
    controllerDisconnectedToast: 'Controller Disconnected',
    switchWeaponHint: '1-4 / L2-R2 Switch',
    soulsLabel: 'SOULS',
    mendAction: 'Mend',
    mendToast: 'Lantern mended · +35 Vitality',
    lanternTierToast: 'Lantern burns brighter · Damage increased',
    touchControls: 'Touch Controls',
    touchAuto: 'Auto',
    touchOn: 'On',
    touchOff: 'Off',
    rotateLandscapeTitle: 'Rotate Your Device',
    rotateLandscapeSub: 'Play in landscape for the full view',
    puzzleSelectHint: 'Select a recovered piece to read it',
    puzzleLockedSlot: 'Unrecovered fragment',
    bagLabel: 'Bag',
    bagWeaponsTab: 'Weapons',
    bagMemoriesTab: 'Memories',
    bagItemsTab: 'Items',
    equipLabel: 'Equip',
    equippedLabel: 'Equipped',
    undiscoveredLabel: 'Undiscovered',
    damageLabel: 'Damage',
    heavyLabel: 'Heavy',
    reachLabel: 'Reach',
    bossesSilencedLabel: 'Shadows Silenced',
    lanternTierLabel: 'Lantern Bonus',
    gamepadControls: 'Controller Buttons',
    switchWeaponLabel: 'Switch Weapon',
    prevWeaponLabel: 'Previous Weapon',
    nextWeaponLabel: 'Next Weapon',
    pressControllerBtn: 'Press button...',
    resetControllerDefaults: 'Reset Controller',
    noControllerHint: 'Connect a PlayStation controller to remap buttons',
    areas: {
      prologue: { name: 'The Empty Room', concept: 'Awakening' },
      woods: { name: 'The Forgotten Woods', concept: 'Denial' },
      city: { name: 'The Hollow City', concept: 'Greed' },
      station: { name: 'The Last Station', concept: '10:15 PM' },
      valley: { name: 'The Pale Valley', concept: 'Envy' },
      swamp: { name: 'The Silent Swamp', concept: 'Apathy' },
      fortress: { name: 'The Ashen Fortress', concept: 'Wrath' },
      rooftop: { name: 'Above The Noise', concept: '5:00 AM' },
      void: { name: 'The Last Void', concept: 'Acceptance' },
      ending: { name: 'First Morning', concept: 'Release' },
    },
    bosses: {
      denial: { name: 'THE DENIAL', title: 'Shattered Reflection' },
      greed: { name: 'THE GREED', title: 'Keeper of Borrowed Weight' },
      envy: { name: 'THE ENVY', title: 'Unfinished Mask' },
      apathy: { name: 'THE APATHY', title: 'Hollow Stillness' },
      wrath: { name: 'THE WRATH', title: 'Unforgiven Ember' },
      despair: { name: 'THE DESPAIR', title: 'What You Left Behind' },
    },
    speakers: {
      hero: 'The Nameless',
      mother: 'Mother',
      love: 'The Lost Love',
      denial: 'The Denial',
      greed: 'The Greed',
      envy: 'The Envy',
      apathy: 'The Apathy',
      wrath: 'The Wrath',
      despair: 'The Despair',
      narrator: '',
    },
  },
  ar: {
    title: 'THE LAST SOUL',
    subtitle: 'رحلة هادئة لاستعادة هويتك وما تبقى منك',
    continueGame: 'متابعة',
    newGame: 'لعبة جديدة',
    loadGame: 'تحميل حفظ',
    settings: 'الإعدادات',
    credits: 'فريق العمل',
    memories: 'الذكريات',
    quit: 'خروج',
    resume: 'استئناف',
    saveGame: 'حفظ اللعبة',
    restartArea: 'إعادة المنطقة',
    returnToMenu: 'القائمة الرئيسية',
    paused: 'إيقاف مؤقت',
    overwriteTitle: 'هل تريد بدء رحلة جديدة؟',
    overwriteBody: 'سيتم استبدال التقدم المحفوظ في الخانة الأولى عند بدء لعبة جديدة.',
    confirm: 'ابدأ',
    cancel: 'إلغاء',
    close: 'إغلاق',
    back: 'رجوع',
    emptySlot: 'خانة فارغة',
    slotLabel: 'الخانة',
    playtime: 'الوقت',
    progress: 'التقدم',
    saved: 'تم الحفظ',
    savedConfirm: 'تم حفظ التقدم بنجاح.',
    gameOver: 'خفت النور',
    tryAgain: 'المحاولة مجددًا',
    damageTaken: 'الضرر المتلقى',
    enemiesDefeated: 'الظلال التي تلاشت',
    masterVolume: 'الصوت الرئيسي',
    musicVolume: 'صوت الموسيقى',
    sfxVolume: 'المؤثرات الصوتية',
    ambientVolume: 'أصوات البيئة',
    dialogueVolume: 'صوت الحوارات',
    language: 'اللغة',
    english: 'English',
    arabic: 'العربية',
    fullscreen: 'ملء الشاشة',
    resolutionScale: 'جودة العرض',
    resAuto: 'متوازن',
    resCrisp: 'بكسل حاد',
    resSoft: 'سينمائي ناعم',
    vsync: 'مزامنة الإطارات',
    screenShake: 'اهتزاز الشاشة',
    subtitles: 'الترجمة النصية',
    dialogueSpeed: 'سرعة الحوار',
    speedSlow: 'بطيئة',
    speedNormal: 'عادية',
    speedFast: 'سريعة',
    controls: 'التحكم',
    pressAnyKey: 'اضغط مفتاحًا...',
    on: 'تشغيل',
    off: 'إيقاف',
    moveLeft: 'التحرك يسارًا',
    moveRight: 'التحرك يمينًا',
    jump: 'القفز / قفز مزدوج',
    dash: 'الاندفاع',
    attack: 'هجوم',
    heavyAttack: 'هجوم ثقيل',
    interact: 'تفاعل',
    soulPulse: 'نبضة الروح',
    pauseKey: 'إيقاف مؤقت',
    controlHint: 'A/D حركة · Space/✕ قفز · J/□ هجوم · K/△ ثقيل · R1/1-4 سلاح · L1/I الحقيبة · E/○ تفاعل · F ترميم',
    objectiveFindSoul: 'اكتشف من تكون.',
    objectiveCrossWoods: 'اعبر الغابة المنسية.',
    objectiveCrossCity: 'سر داخل المدينة الجوفاء.',
    objectiveCrossStation: 'اعبر المحطة الأخيرة.',
    objectiveCrossValley: 'اجتز الوادي الشاحب.',
    objectiveCrossSwamp: 'انجُ من المستنقع الصامت.',
    objectiveCrossFortress: 'اصعد قلعة الرماد.',
    objectiveCrossRooftop: 'تنفّس فوق الضجيج.',
    objectiveCrossVoid: 'اقترب من الضوء في الفراغ الأخير.',
    objectiveConfrontBoss: 'واجه ما ينتظرك في الأمام.',
    objectiveEnterDoor: 'اعبر من خلال الباب.',
    objectiveAwaken: 'تفحص الغرفة.',
    objectiveFinalRoom: 'سر نحو الباب البعيد.',
    interactPrompt: 'تفحص',
    openDoorPrompt: 'افتح الباب',
    memoryPrompt: 'تذكر',
    checkpointLit: 'أُضيء المصباح · تم الحفظ',
    noMemoriesYet: 'لم تجمع أي قطعة ذكرى بعد.',
    memoriesCollectedLabel: 'الذكريات المفقودة',
    skipHint: 'Space / ✕ / ○ / اضغط للمتابعة',
    cutsceneNext: 'التالي',
    cutsceneSkip: 'تخطي',
    hpLabel: 'الحياة',
    soulLabel: 'الروح',
    phaseLabel: 'المرحلة',
    introQuote: 'متى كانت آخر مرة أخبرت فيها أحدًا بصدق أنك لست بخير؟',
    endingQuote1: 'لست مضطرًا للبقاء مكسورًا لتثبت أنك ما زلت تحبهم.',
    endingQuote2: 'افتح الستائر. أجب أصدقاءك. واشرب قليلًا من الماء.',
    endingQuote3: 'تجاوزك لهذه الليلة يكفي تمامًا الآن.',
    endingEnd: 'THE LAST SOUL',
    deathFall: 'ابتلعك الظلام الصامت',
    deathSlain: 'انطفأ مصباحك قبل نهاية الطريق',
    creditsRole1: 'الإخراج والسرد',
    creditsRole2: 'رسوم البكسل والتحريك',
    creditsRole3: 'تصميم العالم والقتال',
    creditsRole4: 'الموسيقى والتصميم الصوتي',
    creditsRole5: 'البرمجة والتعريب',
    quitMessage: 'شكرًا لك على السير في هذا الظلام. يمكنك إغلاق الصفحة أو العودة إلى القائمة.',
    resetDefaults: 'إعادة ضبط المفاتيح',
    bossDefeatedBanner: 'صمت الظل',
    puzzleSolvedToast: 'انكسر الختم — فُتح الطريق للأمام',
    puzzleGateLocked: 'بوابة مختومة · فعّل جميع الرموز والمجامر القريبة',
    weaponUnlockedToast: 'تم الحصول على سلاح جديد',
    controllerConnectedToast: 'تم توصيل يد التحكم',
    psConnectedToast: 'تم توصيل يد بلايستيشن بنجاح (DualSense/DualShock)',
    controllerDisconnectedToast: 'تم فصل يد التحكم',
    switchWeaponHint: '1-4 / L2-R2 تبديل',
    soulsLabel: 'الأرواح',
    mendAction: 'ترميم',
    mendToast: 'توهج المصباح · +35 حياة',
    lanternTierToast: 'ازداد نور المصباح · زاد الضرر',
    touchControls: 'تحكم اللمس',
    touchAuto: 'تلقائي',
    touchOn: 'تشغيل',
    touchOff: 'إيقاف',
    rotateLandscapeTitle: 'أدِر هاتفك بالعرض',
    rotateLandscapeSub: 'التجربة مصممة للعرض الأفقي',
    puzzleSelectHint: 'اختر قطعة ذكرى مكتملة لقراءتها',
    puzzleLockedSlot: 'قطعة لم يُعثر عليها بعد',
    bagLabel: 'الحقيبة',
    bagWeaponsTab: 'الأسلحة',
    bagMemoriesTab: 'الذكريات',
    bagItemsTab: 'الأغراض',
    equipLabel: 'تجهيز',
    equippedLabel: 'مُجهز',
    undiscoveredLabel: 'غير مكتشف',
    damageLabel: 'الضرر',
    heavyLabel: 'الثقيل',
    reachLabel: 'المدى',
    bossesSilencedLabel: 'الظلال المهزومة',
    lanternTierLabel: 'قوة المصباح',
    gamepadControls: 'أزرار ذراع التحكم',
    switchWeaponLabel: 'تغيير السلاح',
    prevWeaponLabel: 'السلاح السابق',
    nextWeaponLabel: 'السلاح التالي',
    pressControllerBtn: 'اضغط زر الذراع...',
    resetControllerDefaults: 'إعادة ضبط الذراع',
    noControllerHint: 'صِل ذراع تحكم بلايستيشن لتخصيص الأزرار',
    areas: {
      prologue: { name: 'الغرفة الفارغة', concept: 'اليقظة' },
      woods: { name: 'الغابة المنسية', concept: 'الإنكار' },
      city: { name: 'المدينة الجوفاء', concept: 'الجشع' },
      station: { name: 'المحطة الأخيرة', concept: '10:15 مساءً' },
      valley: { name: 'الوادي الشاحب', concept: 'الحسد' },
      swamp: { name: 'المستنقع الصامت', concept: 'اللامبالاة' },
      fortress: { name: 'قلعة الرماد', concept: 'الغضب' },
      rooftop: { name: 'فوق الضجيج', concept: '5:00 الفجر' },
      void: { name: 'الفراغ الأخير', concept: 'التقبّل' },
      ending: { name: 'أول صباح', concept: 'بداية جديدة' },
    },
    bosses: {
      denial: { name: 'THE DENIAL', title: 'الانعكاس المحطّم' },
      greed: { name: 'THE GREED', title: 'حامل الثقل المستعار' },
      envy: { name: 'THE ENVY', title: 'القناع الناقص' },
      apathy: { name: 'THE APATHY', title: 'السكون الأجوف' },
      wrath: { name: 'THE WRATH', title: 'الجمر الذي لا ينطفئ' },
      despair: { name: 'THE DESPAIR', title: 'ما تركته خلفك' },
    },
    speakers: {
      hero: 'المجهول',
      mother: 'الأم',
      love: 'الحبيبة المفقودة',
      denial: 'THE DENIAL',
      greed: 'THE GREED',
      envy: 'THE ENVY',
      apathy: 'THE APATHY',
      wrath: 'THE WRATH',
      despair: 'THE DESPAIR',
      narrator: '',
    },
  },
};

export const DIALOGUES: Record<string, DialogueLine[]> = {
  prologue_mother: [
    { speaker: 'mother', mood: 'gentle', en: 'You finally woke up.', ar: 'أخيرًا استيقظت.' },
    { speaker: 'hero', mood: 'neutral', en: 'Where am I? I do not even remember my own name.', ar: 'أين أنا؟ لا أستطيع حتى أن أتذكر اسمي.' },
    { speaker: 'mother', mood: 'sad', en: 'Grief locked your memory away after the night of 10:15.', ar: 'أخفى الحزن ذاكرتك منذ ليلة الساعة العاشرة والربع.' },
    { speaker: 'hero', mood: 'neutral', en: 'Who are you to me?', ar: 'من تكونين لي؟' },
    { speaker: 'mother', mood: 'gentle', en: 'I am your mother. Follow the light outside and gather what remains.', ar: 'أنا أمك. اخرج واتبع الضوء لتستعيد الحقيقة.' },
  ],
  inspect_bed: [
    { speaker: 'hero', mood: 'neutral', en: 'Unmade for weeks. A phone charger lies tangled in the blanket.', ar: 'سرير لم يُرتب منذ أسابيع، وشاحن هاتف ملتف بين الأغطية.' },
  ],
  inspect_nightstand: [
    { speaker: 'hero', mood: 'neutral', en: 'An empty teacup, cold coffee rings, and three silent alarms.', ar: 'كوب شاي فارغ، وأثر قهوة باردة، وثلاثة منبهات صامتة.' },
  ],
  inspect_bookshelf: [
    { speaker: 'hero', mood: 'neutral', en: 'Work ledgers and late-shift schedules… the handwriting is mine.', ar: 'دفاتر عمل وجداول سهر… الخط فيها يشبه خطي.' },
  ],
  inspect_clock: [
    { speaker: 'hero', mood: 'whisper', en: 'Stopped at 10:15. Looking at it makes my chest tighten.', ar: 'متوقفة عند الساعة 10:15. النظر إليها يضغط على صدري.' },
  ],
  inspect_photos: [
    { speaker: 'hero', mood: 'sad', en: 'Three faded photos. Two women smiling beside a man I cannot name.', ar: 'ثلاث صور باهتة. امرأتان تبتسمان بجانب رجل لا أتذكر اسمه.' },
  ],
  inspect_portrait: [
    { speaker: 'hero', mood: 'gentle', en: 'A calm woman with tired eyes. The woman who just spoke to me.', ar: 'امرأة هادئة بعينين متعبتين. إنها نفس المرأة التي حدثتني الآن.' },
  ],
  inspect_window: [
    { speaker: 'hero', mood: 'neutral', en: 'Rain on the glass. Beyond it, the city keeps moving on.', ar: 'المطر على الزجاج، وخارجه تمضي المدينة كأن شيئًا لم يتوقف.' },
  ],
  inspect_station_clock: [
    { speaker: 'hero', mood: 'whisper', en: '10:15 again. The exact minute my phone lit up that night.', ar: '10:15 مجددًا. الدقيقة التي أضاء فيها هاتفي تلك الليلة.' },
  ],
  mother_city: [
    { speaker: 'mother', mood: 'sad', en: 'Look at the ledgers. After your father passed, you worked every night.', ar: 'انظر إلى السجلات. بعد وفاة والدك، عملت كل ليلة لتعيل البيت.' },
    { speaker: 'hero', mood: 'neutral', en: 'So I hid from losing anyone else by working harder?', ar: 'إذن كنت أعمل بلا توقف لأني أخاف فقدانكم؟' },
    { speaker: 'mother', mood: 'gentle', en: 'Yes. You carried too much alone. The station holds the next piece.', ar: 'نعم. حملت فوق طاقتك وحدك. المحطة تحمل القطعة التالية.' },
  ],
  love_station: [
    { speaker: 'love', mood: 'sad', en: 'That draft message you deleted said: "I am tired, can we talk?"', ar: 'الرسالة التي مسحتها كانت: «أنا متعب، هل يمكننا التحدث؟».' },
    { speaker: 'hero', mood: 'sad', en: 'I feared sounding weak if I asked you for help.', ar: 'خفت أن أبدو ضعيفًا إن طلبت منكِ المساعدة.' },
    { speaker: 'love', mood: 'gentle', en: 'I wanted to share your load, never judge it.', ar: 'أردت أن أشاركك تعبك، لا أن أحاسبك عليه.' },
  ],
  love_valley: [
    { speaker: 'love', mood: 'sad', en: 'You cut yourself out of our photograph in this valley.', ar: 'في هذا الوادي قصصت نفسك من صورتنا المشتركة.' },
    { speaker: 'hero', mood: 'sad', en: 'Because everyone else seemed further ahead than me.', ar: 'لأن الجميع بدا لي أنجح وأكثر اكتمالًا مني.' },
    { speaker: 'love', mood: 'gentle', en: 'I loved who you truly were, never an imaginary rival.', ar: 'أحببتك أنت كما أنت، لا صورة وهمية لغيرك.' },
  ],
  rooftop_moment: [
    { speaker: 'mother', mood: 'gentle', en: 'Breathe, Karim. Nothing chases you up here.', ar: 'تنفس يا كريم. لا شيء يطاردك هنا.' },
    { speaker: 'hero', mood: 'gentle', en: 'Hearing my own name finally feels quiet and real.', ar: 'سماع اسمي أخيرًا يبدو هادئًا وحقيقيًا.' },
    { speaker: 'mother', mood: 'gentle', en: 'Step forward together when you are ready for the last door.', ar: 'تقدم نحو الباب الأخير حين تشعر أنك مستعد.' },
  ],
  pickup_mirror_shard: [
    { speaker: 'narrator', mood: 'gentle', en: 'MIRROR SHARD — Fast strikes that shatter shields and restore extra Soul.', ar: 'شظية المرآة — ضربات سريعة تكسر الدروع وتعيد طاقة الروح.' },
  ],
  pickup_bell_hammer: [
    { speaker: 'narrator', mood: 'gentle', en: 'BELL HAMMER — Heavy blows with massive damage and strong knockback.', ar: 'مطرقة الجرس — ضربات ثقيلة بضرر عالٍ وارتداد قوي.' },
  ],
  pickup_lantern_scythe: [
    { speaker: 'narrator', mood: 'gentle', en: 'LANTERN SCYTHE — Wide sweeping arc that restores +3 Vitality per hit.', ar: 'منجل الفانوس — مدى واسع يعيد +3 صحة مع كل إصابة.' },
  ],
  mother_valley: [
    { speaker: 'mother', mood: 'gentle', en: 'You apologized even when I begged you to sleep.', ar: 'كنت تعتذر حتى حين كنت أرجوك أن تنام.' },
    { speaker: 'hero', mood: 'sad', en: 'I was terrified of slowing down and remembering.', ar: 'كنت أخشى إن هدأت أن أعود لتذكر ما حدث.' },
    { speaker: 'mother', mood: 'gentle', en: 'Now you are ready to walk gently.', ar: 'أصبحت الآن مستعدًا لتسير بهدوء.' },
  ],
  mother_fortress: [
    { speaker: 'hero', mood: 'sad', en: 'Why does the fire here hurt so much to look at?', ar: 'لماذا يؤلمني النظر إلى النار هنا إلى هذا الحد؟' },
    { speaker: 'mother', mood: 'gentle', en: 'Because anger is the last wall before the truth of the road.', ar: 'لأن الغضب هو الجدار الأخير قبل حقيقة الطريق.' },
    { speaker: 'mother', mood: 'sad', en: 'Cross the bridge ahead, and I will tell you everything.', ar: 'اعبر الجسر القادم، وسأخبرك بكل شيء.' },
  ],
  love_woods: [
    { speaker: 'love', mood: 'sad', en: 'Follow the lantern through the fog. Do not look away from the mirrors.', ar: 'اتبع الفانوس عبر الضباب، ولا تهرب من المرايا.' },
    { speaker: 'hero', mood: 'neutral', en: 'Wait… who are you to me?', ar: 'انتظري… من تكونين لي؟' },
    { speaker: 'love', mood: 'gentle', en: 'Someone who loved you before the silence. You will remember soon.', ar: 'إنسانة أحبتك قبل الصمت. ستتذكر قريبًا.' },
  ],
  love_swamp: [
    { speaker: 'hero', mood: 'sad', en: 'After that morning, I stopped leaving my room.', ar: 'بعد ذلك الصباح، توقفت عن مغادرة غرفتي.' },
    { speaker: 'love', mood: 'gentle', en: 'My voicemails are still saved on your phone. You never deleted them.', ar: 'رسائلي الصوتية ما زالت محفوظة في هاتفك؛ لم تحذفها يومًا.' },
    { speaker: 'love', mood: 'sad', en: 'Grief drained your energy, yet it never ended your love.', ar: 'استنزف الحزن طاقتك، لكنه لم يُنهِ محبتك.' },
  ],
  love_void: [
    { speaker: 'hero', mood: 'sad', en: 'I know who I am now, and I know it was an accident.', ar: 'أعرف من أكون الآن، وأعرف أن ما حدث كان حادثًا.' },
    { speaker: 'love', mood: 'gentle', en: 'Then stop locking yourself in yesterday.', ar: 'إذن، توقف عن حبس نفسك في الأمس.' },
    { speaker: 'love', mood: 'smile', en: 'Open the white door and take your life back.', ar: 'افتح الباب الأبيض واستعد حياتك.' },
  ],
  boss_denial_pre: [
    { speaker: 'denial', mood: 'angry', en: 'Turn back! Beyond this clearing lies the truth of 10:15.', ar: 'ارجع! خلف هذه الغابة تكمن حقيقة الساعة 10:15.' },
    { speaker: 'hero', mood: 'neutral', en: 'I would rather remember than stay lost.', ar: 'أفضل أن أتذكر على أن أبقى تائهًا.' },
  ],
  boss_denial_mid: [
    { speaker: 'denial', mood: 'angry', en: 'Stop breaking the mirrors!', ar: 'توقف عن تحطيم المرايا!' },
  ],
  boss_denial_post: [
    { speaker: 'denial', mood: 'sad', en: 'I hid her face only so you would not wake up crying.', ar: 'أخفيت وجهها فقط حتى لا تستيقظ باكيًا.' },
  ],
  boss_greed_pre: [
    { speaker: 'greed', mood: 'neutral', en: 'Hoard every hour, every bill, every fear!', ar: 'تمسك بكل ساعة، وكل فاتورة، وكل خوف!' },
    { speaker: 'hero', mood: 'neutral', en: 'Working harder never protected them.', ar: 'العمل أكثر لم يحمهما يومًا.' },
  ],
  boss_greed_mid: [
    { speaker: 'greed', mood: 'angry', en: 'Keep my vaults shut!', ar: 'أبقِ خزائني مغلقة!' },
  ],
  boss_greed_post: [
    { speaker: 'greed', mood: 'sad', en: 'Clenching your fists only tired you out.', ar: 'التمسك الشديد لم يفعل سوى استنزافك.' },
  ],
  boss_envy_pre: [
    { speaker: 'envy', mood: 'neutral', en: 'Everyone else shone brighter than you.', ar: 'الجميع بدا ألمع وأنجح منك.' },
    { speaker: 'hero', mood: 'neutral', en: 'She never asked me to be someone else.', ar: 'لم تطلب مني يومًا أن أكون شخصًا آخر.' },
  ],
  boss_envy_mid: [
    { speaker: 'envy', mood: 'angry', en: 'Stop stripping the mask!', ar: 'توقف عن نزع القناع!' },
  ],
  boss_envy_post: [
    { speaker: 'envy', mood: 'sad', en: 'You were always enough for her.', ar: 'كنت كافيًا لها دائمًا.' },
  ],
  boss_apathy_pre: [
    { speaker: 'apathy', mood: 'whisper', en: 'Close the curtains. Silence hurts less than feeling.', ar: 'أغلق الستائر. الصمت أقل ألمًا من الشعور.' },
    { speaker: 'hero', mood: 'sad', en: 'I am done vanishing from my own life.', ar: 'انتهيت من الاختفاء من حياتي.' },
  ],
  boss_apathy_mid: [
    { speaker: 'apathy', mood: 'neutral', en: 'Sink back. Nobody waits for you.', ar: 'عد إلى العزلة. لا أحد ينتظرك.' },
  ],
  boss_apathy_post: [
    { speaker: 'apathy', mood: 'sad', en: 'Exhaustion ends when morning begins.', ar: 'ينتهي الإرهاق حين يبدأ الصباح.' },
  ],
  boss_wrath_pre: [
    { speaker: 'wrath', mood: 'angry', en: 'Burn it all! Blame the road and yourself!', ar: 'أحرق كل شيء! لم الطريق ونفسك!' },
    { speaker: 'hero', mood: 'sad', en: 'The storm was no one’s fault. Let it go.', ar: 'لم تكن العاصفة ذنب أحد. دعها تمضي.' },
  ],
  boss_wrath_mid: [
    { speaker: 'wrath', mood: 'angry', en: 'Stay trapped in that night!', ar: 'ابقَ حبيس تلك الليلة!' },
  ],
  boss_wrath_post: [
    { speaker: 'wrath', mood: 'sad', en: 'I raged only so you would not admit the loss.', ar: 'كنت أصرخ فقط كي لا تعترف بحجم الفقد.' },
  ],
  boss_despair_pre: [
    { speaker: 'despair', mood: 'neutral', en: 'Step outside, Karim, and face an ordinary morning without them.', ar: 'اخرج يا كريم، وواجه صباحًا عاديًا بدونهما.' },
    { speaker: 'hero', mood: 'sad', en: 'I am scared… yet I am walking through anyway.', ar: 'أنا خائف… لكنني سأعبر على أي حال.' },
  ],
  boss_despair_mid: [
    { speaker: 'despair', mood: 'angry', en: 'You will break in the quiet!', ar: 'ستنهار حين يعم الصمت!' },
  ],
  boss_despair_post: [
    { speaker: 'despair', mood: 'gentle', en: 'Then let it be a gentle morning.', ar: 'إذن، فليكن صباحًا هادئًا.' },
  ],
  ending_room: [
    { speaker: 'mother', mood: 'gentle', en: 'You remembered who you are, Karim.', ar: 'لقد تذكرت من تكون يا كريم.' },
    { speaker: 'love', mood: 'smile', en: 'Reply to your friends today. Let people sit beside you.', ar: 'أجب أصدقاءك اليوم، واسمح لهم بالبقاء بجانبك.' },
    { speaker: 'hero', mood: 'sad', en: 'I still miss both of you so much.', ar: 'ما زلت أفتقدكما كثيرًا.' },
    { speaker: 'mother', mood: 'gentle', en: 'That means our love lives on. Walk toward the dawn.', ar: 'هذا يعني أن محبتنا باقية. سر الآن نحو الفجر.' },
  ],
  ending_parting: [
    { speaker: 'love', mood: 'gentle', en: 'Take care of yourself, Karim. Goodbye.', ar: 'اعتنِ بنفسك يا كريم. وداعًا.' },
  ],
};

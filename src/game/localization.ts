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
    { speaker: 'hero', mood: 'neutral', en: 'Where am I? I cannot even remember my own name.', ar: 'أين أنا؟ لا أستطيع حتى أن أتذكر اسمي.' },
    { speaker: 'mother', mood: 'sad', en: 'I know. Grief hid everything from you since the night at 10:15.', ar: 'أعلم ذلك. أخفى الحزن كل شيء عنك منذ ليلة العاشرة والربع.' },
    { speaker: 'hero', mood: 'neutral', en: 'Who are you to me? Your voice feels strangely safe.', ar: 'من تكونين؟ صوتك يبعث في نفسي طمأنينة غريبة.' },
    { speaker: 'mother', mood: 'gentle', en: 'I am your mother. Follow the light outside and you will remember.', ar: 'أنا أمك. اتبع الضوء في الخارج وستتذكر كل شيء.' },
  ],
  inspect_bed: [
    { speaker: 'hero', mood: 'neutral', en: 'Unmade for weeks. A phone charger lies tangled in the blanket.', ar: 'سرير لم يُرتب منذ أسابيع، وشاحن هاتف ملتف بين الأغطية.' },
  ],
  inspect_nightstand: [
    { speaker: 'hero', mood: 'neutral', en: 'An empty mug, cold coffee marks, and three silent alarms.', ar: 'كوب فارغ، وأثر قهوة باردة، وثلاثة منبهات صامتة.' },
  ],
  inspect_bookshelf: [
    { speaker: 'hero', mood: 'neutral', en: 'Old notebooks full of plans left unfinished by someone I barely know.', ar: 'دفاتر قديمة مليئة بخطط لم تكتمل، كأنها تخص شخصًا لا أعرفه.' },
  ],
  inspect_clock: [
    { speaker: 'hero', mood: 'whisper', en: 'Stopped at 10:15. Looking at it makes my chest tighten.', ar: 'متوقفة عند 10:15. مجرد النظر إليها يثقل صدري.' },
  ],
  inspect_photos: [
    { speaker: 'hero', mood: 'sad', en: 'Three faded photos. Their smiles look familiar, yet I cannot name them.', ar: 'ثلاث صور باهتة. ابتساماتهم مألوفة، لكنني لا أتذكر أسماءهم.' },
  ],
  inspect_portrait: [
    { speaker: 'hero', mood: 'gentle', en: 'A gentle woman with tired eyes. Somehow I feel she knew me well.', ar: 'امرأة هادئة بعينين متعبتين. أشعر بأنها كانت تعرفني جيدًا.' },
  ],
  inspect_window: [
    { speaker: 'hero', mood: 'neutral', en: 'Rain on the glass. Outside, the city lights keep moving on.', ar: 'المطر على الزجاج. في الخارج، تمضي أنوار المدينة كأن شيئًا لم يتوقف.' },
  ],
  inspect_station_clock: [
    { speaker: 'hero', mood: 'whisper', en: '10:15 again. I swore I would catch the next train back home.', ar: '10:15 مجددًا. أقسمت حينها أنني سألحق بالقطار التالي وأعود.' },
  ],
  mother_city: [
    { speaker: 'mother', mood: 'sad', en: 'After your father died, you worked nonstop trying to protect us.', ar: 'بعد رحيل والدك، عملت بلا توقف محاولًا حمايتنا.' },
    { speaker: 'hero', mood: 'neutral', en: 'Is that who I was? Someone afraid of dropping the weight?', ar: 'هل هذا ما كنت عليه؟ شخصًا يخاف أن يعجز عن حمل المسؤولية؟' },
    { speaker: 'mother', mood: 'gentle', en: 'You were young and cared deeply. Stop blaming yourself for being tired.', ar: 'كنت شابًا محبًا وتحمل الكثير. توقف عن لوم نفسك لأنك تعبت.' },
  ],
  love_station: [
    { speaker: 'love', mood: 'sad', en: 'You saw my message at 10:15 and said you would call soon.', ar: 'رأيت رسالتي عند العاشرة والربع وقلت إنك ستتصل قريبًا.' },
    { speaker: 'hero', mood: 'sad', en: 'I remember now. I meant to call as soon as I closed my laptop.', ar: 'أتذكر الآن. كنت أنوي الاتصال فور إغلاق الحاسوب.' },
    { speaker: 'love', mood: 'gentle', en: 'I know you did. Do not let one night erase everything we shared.', ar: 'أعلم ذلك. لا تدع ليلة واحدة تمحو كل ما كان بيننا.' },
  ],
  love_valley: [
    { speaker: 'love', mood: 'sad', en: 'You kept staring at other people’s wins and shrinking yourself.', ar: 'كنت تقارن نفسك بنجاح الآخرين وتقلل من قيمتك.' },
    { speaker: 'hero', mood: 'sad', en: 'I only wanted to feel worthy enough for you.', ar: 'كنت أريد فقط أن أشعر بأنني أستحقك.' },
    { speaker: 'love', mood: 'gentle', en: 'I never wanted a flawless version of you. I wanted the real you.', ar: 'لم أرد نسخة مثالية منك يومًا، بل أردتك أنت كما أنت.' },
  ],
  rooftop_moment: [
    { speaker: 'mother', mood: 'gentle', en: 'Look at the sky. The city is waking up softly.', ar: 'انظر إلى السماء. المدينة تستيقظ بهدوء.' },
    { speaker: 'hero', mood: 'gentle', en: 'I used to dread mornings. Everything felt too loud.', ar: 'كنت أخشى الصباح دائمًا. كان كل شيء يبدو صاخبًا.' },
    { speaker: 'mother', mood: 'gentle', en: 'Take it one hour at a time. No one expects you to heal overnight.', ar: 'خذ الأمر ساعةً بعد ساعة. لا أحد يطلب منك أن تتعافى في يوم واحد.' },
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
    { speaker: 'mother', mood: 'gentle', en: 'You apologized even when you were exhausted and I asked you to rest.', ar: 'كنت تعتذر عن تعبك حتى حين أطلب منك أن ترتاح.' },
    { speaker: 'hero', mood: 'sad', en: 'I feared that if I stopped moving, I would remember the road.', ar: 'كنت أخشى إن توقفت قليلًا أن أتذكر ما حدث على الطريق.' },
    { speaker: 'mother', mood: 'gentle', en: 'Walk slowly now. No one is rushing you anymore.', ar: 'سر بهدوء الآن. لم يعد أحد يستعجلك.' },
  ],
  mother_fortress: [
    { speaker: 'hero', mood: 'sad', en: 'Mom... did I leave you waiting that night?', ar: 'أمي… هل تركتك تنتظرين تلك الليلة؟' },
    { speaker: 'mother', mood: 'gentle', en: 'The storm hid the road before you reached the turn.', ar: 'أخفت العاصفة الطريق قبل أن تصل إلى المنعطف.' },
    { speaker: 'mother', mood: 'sad', en: 'Stop blaming yourself for surviving it.', ar: 'توقف عن لوم نفسك لأنك نجوت.' },
  ],
  love_woods: [
    { speaker: 'love', mood: 'sad', en: 'You promised to return before ten-fifteen.', ar: 'وعدتني أن تعود قبل العاشرة والربع.' },
    { speaker: 'hero', mood: 'neutral', en: 'I do not know your name yet... why does your voice feel familiar?', ar: 'لا أعرف اسمك بعد… لماذا يبدو صوتك مألوفًا إلى هذا الحد؟' },
    { speaker: 'love', mood: 'gentle', en: 'Because you loved me before the silence erased your memory.', ar: 'لأنك أحببتني قبل أن يمحو الصمت ذاكرتك.' },
  ],
  love_swamp: [
    { speaker: 'hero', mood: 'sad', en: 'After the hospital, I stopped opening the curtains for months.', ar: 'بعد المستشفى، لم أفتح الستائر لشهور طويلة.' },
    { speaker: 'love', mood: 'gentle', en: 'I know. My old voicemails were still saved on your phone.', ar: 'أعلم ذلك. رسائلي الصوتية القديمة ما زالت محفوظة في هاتفك.' },
    { speaker: 'love', mood: 'sad', en: 'Exhaustion makes everything feel empty, not unloved.', ar: 'التعب يجعل كل شيء بلا لون، لكنه لا يلغي المحبة.' },
  ],
  love_void: [
    { speaker: 'hero', mood: 'sad', en: 'I remember who I am now. And I remember the rain on the windshield.', ar: 'أتذكر من أكون الآن، وأتذكر المطر فوق زجاج السيارة.' },
    { speaker: 'love', mood: 'gentle', en: 'I know how hard you tried.', ar: 'أعلم كم حاولت.' },
    { speaker: 'love', mood: 'smile', en: 'You do not have to stay in the dark to prove you miss me.', ar: 'لست مضطرًا للبقاء في الظلام لتثبت أنك تشتاق إليّ.' },
  ],
  boss_denial_pre: [
    { speaker: 'denial', mood: 'angry', en: 'Turn back. Leaving that room means remembering who you lost.', ar: 'ارجع. مغادرة تلك الغرفة تعني أن تتذكر من فقدت.' },
    { speaker: 'hero', mood: 'neutral', en: 'Forgetting them does not keep them here.', ar: 'نسيانهم لن يعيدهم إليّ.' },
  ],
  boss_denial_mid: [
    { speaker: 'denial', mood: 'angry', en: 'Stop breaking the glass!', ar: 'توقف عن تحطيم الزجاج!' },
  ],
  boss_denial_post: [
    { speaker: 'denial', mood: 'sad', en: 'I only hid the clock so you could sleep one more hour.', ar: 'لم أخفِ الساعة إلا لتنام ساعة واحدة إضافية.' },
  ],
  boss_greed_pre: [
    { speaker: 'greed', mood: 'neutral', en: 'Hold on to every bill, every promise, every regret.', ar: 'تمسّك بكل فاتورة، وكل وعد، وكل ندم.' },
    { speaker: 'hero', mood: 'neutral', en: 'None of it protected the people I loved.', ar: 'لم يحمِ أي شيء من ذلك من أحببتهم.' },
  ],
  boss_greed_mid: [
    { speaker: 'greed', mood: 'angry', en: 'Leave my vaults shut!', ar: 'اترك خزائني مغلقة!' },
  ],
  boss_greed_post: [
    { speaker: 'greed', mood: 'sad', en: 'Holding tighter never stopped the loss.', ar: 'التمسّك أكثر لم يمنع الخسارة يومًا.' },
  ],
  boss_envy_pre: [
    { speaker: 'envy', mood: 'neutral', en: 'Everyone else looked happier behind their lit windows.', ar: 'بدا الجميع أسعد خلف نوافذهم المضيئة.' },
    { speaker: 'hero', mood: 'neutral', en: 'I wasted too many nights wishing I were someone else.', ar: 'أضعت ليالي كثيرة وأنا أتمنى أن أكون شخصًا آخر.' },
  ],
  boss_envy_mid: [
    { speaker: 'envy', mood: 'angry', en: 'Stop staring at the mask!', ar: 'توقف عن التحديق في القناع!' },
  ],
  boss_envy_post: [
    { speaker: 'envy', mood: 'sad', en: 'She never asked for a different man.', ar: 'هي لم تطلب رجلًا آخر يومًا.' },
  ],
  boss_apathy_pre: [
    { speaker: 'apathy', mood: 'whisper', en: 'Close the door. Mute your phone. Feeling nothing is easier.', ar: 'أغلق الباب وأصمت هاتفك. أليس أسهل ألا تشعر بشيء؟' },
    { speaker: 'hero', mood: 'sad', en: 'Maybe. Yet I am tired of disappearing from my own life.', ar: 'ربما، لكنني سئمت الاختفاء من حياتي.' },
  ],
  boss_apathy_mid: [
    { speaker: 'apathy', mood: 'neutral', en: 'Sink back in. No one noticed.', ar: 'عد إلى العزلة. لم يلاحظ أحد غيابك.' },
  ],
  boss_apathy_post: [
    { speaker: 'apathy', mood: 'sad', en: 'Running out of strength does not mean you are broken forever.', ar: 'نفاد طاقتك لا يعني أنك مكسور إلى الأبد.' },
  ],
  boss_wrath_pre: [
    { speaker: 'wrath', mood: 'angry', en: 'Be angry at the work, the road, and yourself!', ar: 'اغضب من العمل، ومن الطريق، ومن نفسك!' },
    { speaker: 'hero', mood: 'sad', en: 'Anger only kept me trapped in the same night.', ar: 'الغضب أبقاني حبيس الليلة نفسها.' },
  ],
  boss_wrath_mid: [
    { speaker: 'wrath', mood: 'angry', en: 'Burn it all down!', ar: 'أحرق كل شيء!' },
  ],
  boss_wrath_post: [
    { speaker: 'wrath', mood: 'sad', en: 'I shouted only so you would not admit how much you missed them.', ar: 'كنت أصرخ فقط حتى لا تعترف بشدة اشتياقك لهما.' },
  ],
  boss_despair_pre: [
    { speaker: 'despair', mood: 'neutral', en: 'Step through that door and face an ordinary tomorrow without them.', ar: 'اعبر ذلك الباب وواجه غدًا عاديًا بدونهما.' },
    { speaker: 'hero', mood: 'sad', en: 'I am afraid… yet I am still stepping forward.', ar: 'أنا خائف… لكنني سأخطو إلى الأمام.' },
  ],
  boss_despair_mid: [
    { speaker: 'despair', mood: 'angry', en: 'You will collapse once the silence returns!', ar: 'ستنهار فور عودة الصمت!' },
  ],
  boss_despair_post: [
    { speaker: 'despair', mood: 'gentle', en: 'Then let it be a gentle morning.', ar: 'إذن، فليكن صباحًا هادئًا.' },
  ],
  ending_room: [
    { speaker: 'mother', mood: 'gentle', en: 'You found your way back through the hardest night.', ar: 'لقد عدت أخيرًا بعد أصعب ليلة.' },
    { speaker: 'love', mood: 'smile', en: 'Promise to answer your friends today. Do not shut yourself away again.', ar: 'عدني أن ترد على أصدقائك اليوم، وألا تغلق على نفسك مجددًا.' },
    { speaker: 'hero', mood: 'sad', en: 'It still hurts. I miss both of you.', ar: 'ما زال الأمر يؤلمني. أفتقدكما كثيرًا.' },
    { speaker: 'mother', mood: 'gentle', en: 'Missing us means our love lasted. Now go live your life.', ar: 'اشتياقك إلينا يعني أن محبتنا باقية. اذهب الآن وعش حياتك.' },
  ],
  ending_parting: [
    { speaker: 'love', mood: 'gentle', en: 'Reply to the messages when you wake up. Okay?', ar: 'أجب الرسائل حين تستيقظ، حسنًا؟' },
  ],
};

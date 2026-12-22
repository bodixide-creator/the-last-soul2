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
    subtitle: 'A quiet descent into what remains',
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
    objectiveFindSoul: 'Find your soul.',
    objectiveCrossWoods: 'Cross The Forgotten Woods.',
    objectiveCrossCity: 'Walk through The Hollow City.',
    objectiveCrossStation: 'Pass The Last Station.',
    objectiveCrossValley: 'Traverse The Pale Valley.',
    objectiveCrossSwamp: 'Survive The Silent Swamp.',
    objectiveCrossFortress: 'Ascend The Ashen Fortress.',
    objectiveCrossRooftop: 'Breathe on The Dawn Rooftop.',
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
    introQuote: 'When was the last time you told someone you weren’t okay?',
    endingQuote1: 'You don’t have to stay broken to prove you loved them.',
    endingQuote2: 'Open the blinds. Text them back. Drink some water.',
    endingQuote3: 'Surviving the night is already enough.',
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
    subtitle: 'رحلة صامتة نحو ما تبقّى منك',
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
    gameOver: 'خفتَ النور',
    tryAgain: 'المحاولة مجددًا',
    damageTaken: 'الضرر المتلقّى',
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
    objectiveFindSoul: 'اعثر على روحك.',
    objectiveCrossWoods: 'اعبر الغابة المنسية.',
    objectiveCrossCity: 'سر داخل المدينة الجوفاء.',
    objectiveCrossStation: 'اعبر المحطة الأخيرة.',
    objectiveCrossValley: 'اجتز الوادي الشاحب.',
    objectiveCrossSwamp: 'انجُ من المستنقع الصامت.',
    objectiveCrossFortress: 'اصعد قلعة الرماد.',
    objectiveCrossRooftop: 'تنفّس فوق سطح الفجر.',
    objectiveCrossVoid: 'اقترب من الضوء في الفراغ الأخير.',
    objectiveConfrontBoss: 'واجه ما ينتظرك في الأمام.',
    objectiveEnterDoor: 'اعبر من خلال الباب.',
    objectiveAwaken: 'تفحّص الغرفة.',
    objectiveFinalRoom: 'سر نحو الباب البعيد.',
    interactPrompt: 'تفقّد',
    openDoorPrompt: 'افتح الباب',
    memoryPrompt: 'تذكّر',
    checkpointLit: 'أُضيء المصباح · تم الحفظ',
    noMemoriesYet: 'لم تجمع أي قطعة ذكرى بعد.',
    memoriesCollectedLabel: 'الذكريات المفقودة',
    skipHint: 'Space / ✕ / ○ / اضغط للمتابعة',
    cutsceneNext: 'التالي',
    cutsceneSkip: 'تخطي',
    hpLabel: 'الحياة',
    soulLabel: 'الروح',
    phaseLabel: 'المرحلة',
    introQuote: 'إمتى آخر مرة قلت لحد بصدق: «أنا مش تمام»؟',
    endingQuote1: 'مش لازم تفضل مكسور عشان تثبت إنك لسه بتحبهم.',
    endingQuote2: 'افتح الستارة. ردّ على صحابك. اشرب شوية ميه.',
    endingQuote3: 'إنك عدّيت الليلة دي… ده لوحده كفاية جدًا.',
    endingEnd: 'THE LAST SOUL',
    deathFall: 'ابتلعك الظلام الصامت',
    deathSlain: 'انطفأ مصباحك قبل نهاية الطريق',
    creditsRole1: 'الإخراج والسرد',
    creditsRole2: 'رسوم البكسل والأنيميشن',
    creditsRole3: 'تصميم العالم والقتال',
    creditsRole4: 'الموسيقى والتصميم الصوتي',
    creditsRole5: 'البرمجة والتعريب',
    quitMessage: 'شكرًا لك على السير في هذا الظلام. يمكنك إغلاق الصفحة أو العودة للقائمة.',
    resetDefaults: 'إعادة ضبط المفاتيح',
    bossDefeatedBanner: 'صمت الظل',
    puzzleSolvedToast: 'انكسر الختم — فُتح الطريق للأمام',
    puzzleGateLocked: 'بوابة مختومة · فعّل جميع الرموز/المجامر القريبة',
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
    equippedLabel: 'مُجهّز',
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
      rooftop: { name: 'فوق الدوشة', concept: '5:00 الفجر' },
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
    { speaker: 'mother', mood: 'gentle', en: 'Hey… you finally woke up.', ar: 'أخيرًا صحيت.' },
    { speaker: 'hero', mood: 'neutral', en: 'Everything feels heavy. Why is the apartment so quiet?', ar: 'الدنيا كلها تقيلة أوي. ليه الشقة ساكتة كده؟' },
    { speaker: 'mother', mood: 'sad', en: 'You’ve been staring at the ceiling since that night at 10:15.', ar: 'إنت بتبص في السقف من ساعتها.. من ليلة 10:15.' },
    { speaker: 'hero', mood: 'neutral', en: 'I can barely remember your face, Mom. What did I miss?', ar: 'مش شايف ملامحك كويس يا أمي. أنا فوّت إيه؟' },
    { speaker: 'mother', mood: 'gentle', en: 'Nothing you can’t face now. Just open the door when you’re ready.', ar: 'مفيش حاجة متقدرش تواجهها دلوقتي. افتح الباب لما تكون جاهز.' },
  ],
  inspect_bed: [
    { speaker: 'hero', mood: 'neutral', en: 'Unmade for weeks. Half my phone charger is still tangled in the blanket.', ar: 'السرير متنعكش بقاله أسابيع، والشاحن لسه ملفوف في البطانية.' },
  ],
  inspect_nightstand: [
    { speaker: 'hero', mood: 'neutral', en: 'An empty mug, cold coffee rings, and three silent alarms.', ar: 'مج فاضي، وأثر قهوة باردة، وتلات منبّهات ساكتة.' },
  ],
  inspect_bookshelf: [
    { speaker: 'hero', mood: 'neutral', en: 'Old notebooks full of plans I never had the energy to start.', ar: 'كشاكيل قديمة مليانة خطط مكنش فيّ طاقة أبدأها.' },
  ],
  inspect_clock: [
    { speaker: 'hero', mood: 'whisper', en: 'Frozen at 10:15. The exact minute I silenced the phone.', ar: 'واقف على 10:15. الدقيقة اللي عملت فيها الموبايل سايلنت.' },
  ],
  inspect_photos: [
    { speaker: 'hero', mood: 'sad', en: 'Three photos. I couldn’t bear to look at their smiles after that week.', ar: 'تلات صور. مقدرتش أبص في ضحكتهم بعد الأسبوع ده.' },
  ],
  inspect_portrait: [
    { speaker: 'hero', mood: 'gentle', en: 'Mom. Always tired from carrying everyone else, never once complaining.', ar: 'أمي. كانت دايمًا تعبانة من شيلة الكل، وعمرها ما اشتكت.' },
  ],
  inspect_window: [
    { speaker: 'hero', mood: 'neutral', en: 'Rain on the glass. Everyone else’s lights are still moving on.', ar: 'مطر على الإزاز. أنوار الشوارع كلها بتكمل حياتها عادي.' },
  ],
  inspect_station_clock: [
    { speaker: 'hero', mood: 'whisper', en: '10:15 again. I swore I’d catch the next train home.', ar: '10:15 تاني. حلفت إني هلحق القطر اللي بعده وأرجع.' },
  ],
  mother_city: [
    { speaker: 'mother', mood: 'sad', en: 'You worked nonstop thinking money and overtime could outrun bad news.', ar: 'فضلت تشتغل من غير نوم فاكر إن الفلوس والضغط هيمنعوا الوحش.' },
    { speaker: 'hero', mood: 'neutral', en: 'I thought if I handled everything alone, nobody would get hurt.', ar: 'افتكرت لو شلت كل حاجة لوحدي، محدش هيتأذي.' },
    { speaker: 'mother', mood: 'gentle', en: 'You were twenty-something and scared. Stop acting like you failed.', ar: 'كنت لسه بتبدأ حياتك وخايف. بطّل تحاسب نفسك كأنك فشلت.' },
  ],
  love_station: [
    { speaker: 'love', mood: 'sad', en: 'You left me on read at 10:15 saying "talk in a bit".', ar: 'سيبت رسالتي الساعة 10:15 وقلتلي «هكلمك بعد شوية».' },
    { speaker: 'hero', mood: 'sad', en: 'I swear I meant to call back as soon as I closed the laptop.', ar: 'والله كان قصدي أرجع أكلمك أول ما أقفل اللابتوب.' },
    { speaker: 'love', mood: 'gentle', en: 'I know you did. Just don’t let one night rewrite everything we had.', ar: 'عارفة. بس متخلّيش ليلة واحدة تمسح كل اللي كان بينا.' },
  ],
  love_valley: [
    { speaker: 'love', mood: 'sad', en: 'You kept staring at everyone else’s wins and shrinking yourself.', ar: 'كنت بتقارن نفسك بنجاح غيرك وتصغّر في روحك.' },
    { speaker: 'hero', mood: 'sad', en: 'I just wanted to be good enough for you.', ar: 'كنت بس عايز أبقى كفاية ليكِ.' },
    { speaker: 'love', mood: 'gentle', en: 'I didn’t want a polished version of you. I wanted you actually sitting here.', ar: 'أنا مكنتش عايزة نسخة مثالية منك. كنت عايزاك إنت بجد.' },
  ],
  rooftop_moment: [
    { speaker: 'mother', mood: 'gentle', en: 'Look at the skyline. The whole city is waking up softly.', ar: 'بص على السما. المدينة كلها بتصحى بهدوء.' },
    { speaker: 'hero', mood: 'gentle', en: 'I used to hate mornings. Everything felt too loud.', ar: 'كنت بكره الصبح. كل حاجة كانت دوشة زيادة.' },
    { speaker: 'mother', mood: 'gentle', en: 'Take it one hour at a time. Nobody asks you to fix a whole year today.', ar: 'خدها ساعة بساعة. محدش طالب منك تصلّح سنة كاملة النهارده.' },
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
    { speaker: 'mother', mood: 'gentle', en: 'You kept apologizing for being exhausted, even on the days I asked you to rest.', ar: 'كنت تعتذر عن تعبك حتى في الأيام التي طلبتُ منك فيها أن ترتاح.' },
    { speaker: 'hero', mood: 'sad', en: 'I was scared if I stopped working, I’d start thinking about the road.', ar: 'كنت أخاف إن توقفتُ عن العمل أن أبدأ بالتفكير في الطريق.' },
    { speaker: 'mother', mood: 'gentle', en: 'Then walk slowly now. No one is rushing you anymore.', ar: 'إذًا امشِ بهدوء الآن. لم يعد أحد يستعجلك.' },
  ],
  mother_fortress: [
    { speaker: 'hero', mood: 'sad', en: 'Mom... did I leave you waiting that night?', ar: 'أمي... هل تركتكِ تنتظرين تلك الليلة؟' },
    { speaker: 'mother', mood: 'gentle', en: 'The storm took the headlights out before you even reached the corner.', ar: 'العاصفة أخفت أضواء السيارة قبل أن تصل حتى إلى المنعطف.' },
    { speaker: 'mother', mood: 'sad', en: 'Stop blaming yourself for surviving it.', ar: 'توقف عن لوم نفسك لأنك نجوت.' },
  ],
  love_woods: [
    { speaker: 'love', mood: 'sad', en: 'You promised you’d be back before ten-fifteen.', ar: 'وعدتني أن تعود قبل العاشرة والربع.' },
    { speaker: 'hero', mood: 'neutral', en: 'I remember that voice... wait, don’t step back.', ar: 'أتذكر هذا الصوت... انتظري، لا تبتعدي.' },
    { speaker: 'love', mood: 'gentle', en: 'I’m not running away. You’re the one still pretending that night didn’t happen.', ar: 'أنا لا أهرب. أنت من ما زال يتصرف وكأن تلك الليلة لم تحدث.' },
  ],
  love_swamp: [
    { speaker: 'hero', mood: 'sad', en: 'After the hospital, I stopped opening the curtains for months.', ar: 'بعد المستشفى، لم أفتح الستائر لشهور.' },
    { speaker: 'love', mood: 'gentle', en: 'I know. My old voicemails were still saved on your desk phone.', ar: 'أعلم. رسائلي الصوتية القديمة ما زالت محفوظة في هاتف مكتبك.' },
    { speaker: 'love', mood: 'sad', en: 'Grief makes everything feel flat. That doesn’t mean you stopped loving us.', ar: 'الحزن يجعل كل شيء بلا طعم. لكنه لا يعني أنك توقفت عن حبنا.' },
  ],
  love_void: [
    { speaker: 'hero', mood: 'sad', en: 'I remember the rain on the windshield now. I really tried to turn the wheel.', ar: 'أتذكر المطر على الزجاج الآن. حاولتُ فعلًا أن أدير المقود.' },
    { speaker: 'love', mood: 'gentle', en: 'I know you did.', ar: 'أعلم أنك حاولت.' },
    { speaker: 'love', mood: 'smile', en: 'You don’t have to stay locked in this dark to prove you miss me.', ar: 'لست مضطرًا للبقاء في هذا الظلام لتثبت أنك تشتاق إليّ.' },
  ],
  boss_denial_pre: [
    { speaker: 'denial', mood: 'angry', en: 'Turn back. Leaving that bedroom means admitting it really happened.', ar: 'ارجع. الخروج من تلك الغرفة يعني أن تعترف بما حدث.' },
    { speaker: 'hero', mood: 'neutral', en: 'Staying in there doesn’t bring anyone back.', ar: 'البقاء هناك لن يعيد أحدًا.' },
  ],
  boss_denial_mid: [
    { speaker: 'denial', mood: 'angry', en: 'Quit breaking the glass!', ar: 'توقف عن تحطيم الزجاج!' },
  ],
  boss_denial_post: [
    { speaker: 'denial', mood: 'sad', en: 'I only hid the clock so you could sleep one more hour.', ar: 'لم أخفِ الساعة إلا لتنام ساعة واحدة إضافية.' },
  ],
  boss_greed_pre: [
    { speaker: 'greed', mood: 'neutral', en: 'Count what you kept. Houses, receipts, regrets—keep them locked up.', ar: 'احسب ما جمعته. بيوت وفواتير وندم... أبقِها مقفلة.' },
    { speaker: 'hero', mood: 'neutral', en: 'None of it kept them safe.', ar: 'لا شيء منها حماهم.' },
  ],
  boss_greed_mid: [
    { speaker: 'greed', mood: 'angry', en: 'Leave my vaults shut!', ar: 'اترك خزائني مغلقة!' },
  ],
  boss_greed_post: [
    { speaker: 'greed', mood: 'sad', en: 'Holding tighter never stopped the loss.', ar: 'التمسّك أكثر لم يمنع الخسارة يومًا.' },
  ],
  boss_envy_pre: [
    { speaker: 'envy', mood: 'neutral', en: 'Everyone else looked happier from outside their windows.', ar: 'الجميع بدا أسعد حين نظرت إليهم من خلف نوافذهم.' },
    { speaker: 'hero', mood: 'neutral', en: 'I wasted too many evenings wishing I were someone else.', ar: 'أضعت أمسيات كثيرة وأنا أتمنى لو كنت شخصًا آخر.' },
  ],
  boss_envy_mid: [
    { speaker: 'envy', mood: 'angry', en: 'Stop staring at the mask!', ar: 'توقف عن التحديق في القناع!' },
  ],
  boss_envy_post: [
    { speaker: 'envy', mood: 'sad', en: 'She never asked for a different man.', ar: 'هي لم تطلب رجلًا آخر يومًا.' },
  ],
  boss_apathy_pre: [
    { speaker: 'apathy', mood: 'whisper', en: 'Ghost everyone. Turn off the lamp. Isn’t staying numb easier?', ar: 'اقفل تليفونك. طفّي النور. مش أريح تفضل مش حاسس بحاجة؟' },
    { speaker: 'hero', mood: 'sad', en: 'Maybe. But I’m tired of disappearing from my own life.', ar: 'يمكن. بس أنا زهقت إني أختفي من حياتي.' },
  ],
  boss_apathy_mid: [
    { speaker: 'apathy', mood: 'neutral', en: 'Sink back in. Nobody noticed.', ar: 'ارجع استخبّى. محدش خد باله.' },
  ],
  boss_apathy_post: [
    { speaker: 'apathy', mood: 'sad', en: 'Being drained doesn’t mean you’re broken forever.', ar: 'إن طاقتك خلصت مش معناه إنك مكسور للأبد.' },
  ],
  boss_wrath_pre: [
    { speaker: 'wrath', mood: 'angry', en: 'Be mad at the job! The road! Yourself!', ar: 'ازعل من الشغل! من الطريق! من نفسك!' },
    { speaker: 'hero', mood: 'sad', en: 'Staying angry just kept me stuck in the same night.', ar: 'الغضب فضّلني محبوس في نفس الليلة.' },
  ],
  boss_wrath_mid: [
    { speaker: 'wrath', mood: 'angry', en: 'Burn it all down!', ar: 'احرق كل حاجة!' },
  ],
  boss_wrath_post: [
    { speaker: 'wrath', mood: 'sad', en: 'I was only loud so you wouldn’t have to admit you missed them.', ar: 'كنت بزعق بس عشان متعترفش إنك مفتقدهم.' },
  ],
  boss_despair_pre: [
    { speaker: 'despair', mood: 'neutral', en: 'Walk through that door and you have to face an ordinary tomorrow.', ar: 'لو عدّيت من الباب ده، لازم تواجه بكرة عادي من غيرهم.' },
    { speaker: 'hero', mood: 'sad', en: 'Yeah. I’m scared… and I’m still stepping out.', ar: 'أيوة. أنا خايف.. وبرضه هخرج.' },
  ],
  boss_despair_mid: [
    { speaker: 'despair', mood: 'angry', en: 'You’ll break the second it gets quiet!', ar: 'هتنهار أول ما الدنيا تسكت!' },
  ],
  boss_despair_post: [
    { speaker: 'despair', mood: 'gentle', en: 'Then let it be a good morning.', ar: 'إذن خلّيه صباح خير.' },
  ],
  ending_room: [
    { speaker: 'mother', mood: 'gentle', en: 'Hey… you made it through the heaviest night.', ar: 'برافو عليك.. عدّيت أصعب ليلة.' },
    { speaker: 'love', mood: 'smile', en: 'Promise you’ll reply to your friends today. Let people in.', ar: 'اوعدني ترد على صحابك النهارده. متقفلش على نفسك تاني.' },
    { speaker: 'hero', mood: 'sad', en: 'It still hurts so much. I miss you both.', ar: 'لسه بتوجع أوي. وحشتوني بجد.' },
    { speaker: 'mother', mood: 'gentle', en: 'Missing us means we mattered. Now go be part of the living.', ar: 'إننا وحشناك يعني حبّنا عاش. دلوقتي روح عيش.' },
  ],
  ending_parting: [
    { speaker: 'love', mood: 'gentle', en: 'Text back when you get up. Okay?', ar: 'ردّ على الرسايل لما تصحى، ماشي؟' },
  ],
};

import type { AreaId, BossId, DialogueLine, Language, SpeakerId } from './types';

export interface UiStrings {
  title: string;
  subtitle: string;
  continueGame: string;
  newGame: string;
  loadGame: string;
  settings: string;
  credits: string;
  wayBack: string;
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
  chooseSlotTitle: string;
  startHere: string;
  climbHint: string;
  callLiftHint: string;
  rideLiftHint: string;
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
  menuNavHint: string;
  menuPadHintPs: string;
  menuPadHintStd: string;
  switchWeaponHint: string;
  soulsLabel: string;
  mendAction: string;
  mendToast: string;
  lanternTierToast: string;
  touchControls: string;
  touchAuto: string;
  touchOn: string;
  touchOff: string;
  customizeTouchBtn: string;
  touchEditorTitle: string;
  touchEditorHint: string;
  touchSizeLabel: string;
  touchOpacityLabel: string;
  touchApplyOpacityAll: string;
  touchResetDefaults: string;
  touchSavedAuto: string;
  touchDoneBtn: string;
  touchBtnJoystick: string;
  touchBtnJump: string;
  touchBtnAttack: string;
  touchBtnHeavy: string;
  touchBtnInteract: string;
  touchBtnMend: string;
  creditsCreatedBy: string;
  creditsCreatorNote: string;
  rotateLandscapeTitle: string;
  rotateLandscapeSub: string;
  puzzleSelectHint: string;
  puzzleLockedSlot: string;
  bagLabel: string;
  bagWeaponsTab: string;
  bagMemoriesTab: string;
  bagItemsTab: string;
  bagBestiaryTab: string;
  chestOpenPrompt: string;
  chestOpenedToast: string;
  bestiaryHpLabel: string;
  bestiaryDmgLabel: string;
  bestiaryDefeatedLabel: string;
  bestiaryTacticLabel: string;
  bestiaryLockedHint: string;
  bestiaryEnemiesGroup: string;
  bestiaryBossesGroup: string;
  bestiaryUnlockedToast: string;
  chestRewardSouls: string;
  chestRewardHeal: string;
  chestContinueBtn: string;
  museumMasteredBadge: string;
  soundMuteLabel: string;
  soundUnmuteLabel: string;
  chaptersTitle: string;
  achievementsTitle: string;
  jukeboxTitle: string;
  chestsLabel: string;
  bestiaryLabel: string;
  replayLabel: string;
  lockedLabel: string;
  nowPlayingLabel: string;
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
    wayBack: 'The Way Back',
    memories: 'Memories',
    quit: 'Quit',
    resume: 'Resume',
    saveGame: 'Save Game',
    restartArea: 'Restart Area',
    returnToMenu: 'Main Menu',
    paused: 'Paused',
    overwriteTitle: 'Begin a new journey?',
    overwriteBody: 'Existing progress in this save slot will be replaced when you start a new game.',
    confirm: 'Begin',
    cancel: 'Cancel',
    close: 'Close',
    back: 'Back',
    emptySlot: 'Empty Slot',
    slotLabel: 'Slot',
    chooseSlotTitle: 'Choose a Save Slot',
    startHere: 'Start',
    climbHint: 'Climb',
    callLiftHint: 'Call Lift',
    rideLiftHint: 'Ride Lift',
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
    introQuote: 'Two years of late shifts. One missed call at 10:15 PM. Tonight, you finally walk back into what you buried.',
    endingQuote1: 'You do not have to hide from the morning to prove you loved them.',
    endingQuote2: 'Open the curtains. Answer your friends. Let yourself begin again.',
    endingQuote3: 'Some things never leave us. We just learn to carry them differently.',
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
    menuNavHint: '↑/↓ Navigate · Enter Select · Esc Back · Controller supported',
    menuPadHintPs: 'D-Pad / Stick Navigate · ✕ Select · ○ Back · L1/R1 Language',
    menuPadHintStd: 'D-Pad / Stick Navigate · A Select · B Back · LB/RB Language',
    switchWeaponHint: '1-4 / L2-R2 Switch',
    soulsLabel: 'SOULS',
    mendAction: 'Mend',
    mendToast: 'Lantern mended · +35 Vitality',
    lanternTierToast: 'Lantern burns brighter · Damage increased',
    touchControls: 'Touch Controls',
    touchAuto: 'Auto',
    touchOn: 'On',
    touchOff: 'Off',
    customizeTouchBtn: 'Customize Layout',
    touchEditorTitle: 'Customize Mobile Controls',
    touchEditorHint: 'Drag any button or the joystick freely. Changes save automatically.',
    touchSizeLabel: 'Size',
    touchOpacityLabel: 'Opacity',
    touchApplyOpacityAll: 'Apply opacity to all',
    touchResetDefaults: 'Reset Layout',
    touchSavedAuto: 'Saved automatically',
    touchDoneBtn: 'Done',
    touchBtnJoystick: 'Joystick',
    touchBtnJump: 'Jump',
    touchBtnAttack: 'Attack',
    touchBtnHeavy: 'Heavy',
    touchBtnInteract: 'Interact',
    touchBtnMend: 'Mend',
    creditsCreatedBy: 'Created, Designed & Developed by',
    creditsCreatorNote: 'A solo independent project',
    rotateLandscapeTitle: 'Rotate Your Device',
    rotateLandscapeSub: 'Play in landscape for the full view',
    puzzleSelectHint: 'Select a recovered piece to read it',
    puzzleLockedSlot: 'Unrecovered fragment',
    bagLabel: 'Bag',
    bagWeaponsTab: 'Weapons',
    bagMemoriesTab: 'Memories',
    bagItemsTab: 'Items',
    bagBestiaryTab: 'Bestiary',
    chestOpenPrompt: 'Open Chest',
    chestOpenedToast: 'Opened',
    bestiaryHpLabel: 'HP',
    bestiaryDmgLabel: 'DMG',
    bestiaryDefeatedLabel: 'Defeated',
    bestiaryTacticLabel: 'Tactic',
    bestiaryLockedHint: 'Encounter this shadow to record its entry.',
    bestiaryEnemiesGroup: 'Wandering Echoes',
    bestiaryBossesGroup: 'Shadow Bosses',
    bestiaryUnlockedToast: 'Bestiary updated',
    chestRewardSouls: 'Souls',
    chestRewardHeal: 'Health',
    chestContinueBtn: 'Continue',
    museumMasteredBadge: 'Mastered',
    soundMuteLabel: 'Mute',
    soundUnmuteLabel: 'Unmute',
    chaptersTitle: 'Chapters',
    achievementsTitle: 'Achievements',
    jukeboxTitle: 'Jukebox',
    chestsLabel: 'Chests',
    bestiaryLabel: 'Bestiary',
    replayLabel: 'Enter Chapter',
    lockedLabel: 'Reach this stage to unlock',
    nowPlayingLabel: 'Playing',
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
    wayBack: 'طريق العودة',
    memories: 'الذكريات',
    quit: 'خروج',
    resume: 'استئناف',
    saveGame: 'حفظ اللعبة',
    restartArea: 'إعادة المنطقة',
    returnToMenu: 'القائمة الرئيسية',
    paused: 'إيقاف مؤقت',
    overwriteTitle: 'هل تريد بدء رحلة جديدة؟',
    overwriteBody: 'سيتم استبدال التقدم المحفوظ في هذه الخانة عند بدء لعبة جديدة.',
    confirm: 'ابدأ',
    cancel: 'إلغاء',
    close: 'إغلاق',
    back: 'رجوع',
    emptySlot: 'خانة فارغة',
    slotLabel: 'الخانة',
    chooseSlotTitle: 'اختر خانة الحفظ',
    startHere: 'ابدأ هنا',
    climbHint: 'تسلّق',
    callLiftHint: 'استدعاء المصعد',
    rideLiftHint: 'استقلال المصعد',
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
    introQuote: 'عامان من المناوبات المتأخرة، ومكالمة واحدة لم تُجب عند العاشرة والربع. الليلة تعود أخيرًا إلى ما دفنته.',
    endingQuote1: 'لست مضطرًا للاختباء من الصباح لتثبت أنك ما زلت تحبهم.',
    endingQuote2: 'افتح الستائر. أجب صديقك. واسمح لنفسك بأن تبدأ من جديد.',
    endingQuote3: 'بعض الأشياء لا تغادرنا أبدًا... نحن فقط نتعلم كيف نحملها بطريقة مختلفة.',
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
    menuNavHint: '↑/↓ تنقل · Enter اختيار · Esc رجوع · يد التحكم مدعومة',
    menuPadHintPs: 'الأسهم / العصا للتنقل · ✕ اختيار · ○ رجوع · L1/R1 اللغة',
    menuPadHintStd: 'الأسهم / العصا للتنقل · A اختيار · B رجوع · LB/RB اللغة',
    switchWeaponHint: '1-4 / L2-R2 تبديل',
    soulsLabel: 'الأرواح',
    mendAction: 'ترميم',
    mendToast: 'توهج المصباح · +35 حياة',
    lanternTierToast: 'ازداد نور المصباح · زاد الضرر',
    touchControls: 'تحكم اللمس',
    touchAuto: 'تلقائي',
    touchOn: 'تشغيل',
    touchOff: 'إيقاف',
    customizeTouchBtn: 'تخصيص أماكن الأزرار',
    touchEditorTitle: 'تخصيص أزرار التحكم للهاتف',
    touchEditorHint: 'اسحب أي زر أو عصا التحكم بحرية على الشاشة. يتم حفظ التعديلات تلقائيًا.',
    touchSizeLabel: 'الحجم',
    touchOpacityLabel: 'الشفافية',
    touchApplyOpacityAll: 'تطبيق الشفافية للكل',
    touchResetDefaults: 'استعادة الافتراضي',
    touchSavedAuto: 'يُحفظ تلقائيًا',
    touchDoneBtn: 'تم',
    touchBtnJoystick: 'عصا الحركة',
    touchBtnJump: 'القفز',
    touchBtnAttack: 'الهجوم',
    touchBtnHeavy: 'الهجوم الثقيل',
    touchBtnInteract: 'التفاعل',
    touchBtnMend: 'الترميم',
    creditsCreatedBy: 'فكرة وتصميم وبرمجة بالكامل',
    creditsCreatorNote: 'مشروع مستقل فردي بالكامل',
    rotateLandscapeTitle: 'أدِر هاتفك بالعرض',
    rotateLandscapeSub: 'التجربة مصممة للعرض الأفقي',
    puzzleSelectHint: 'اختر قطعة ذكرى مكتملة لقراءتها',
    puzzleLockedSlot: 'قطعة لم يُعثر عليها بعد',
    bagLabel: 'الحقيبة',
    bagWeaponsTab: 'الأسلحة',
    bagMemoriesTab: 'الذكريات',
    bagItemsTab: 'الأغراض',
    bagBestiaryTab: 'الدليل',
    chestOpenPrompt: 'افتح الصندوق',
    chestOpenedToast: 'تمّ فتح',
    bestiaryHpLabel: 'الصحة',
    bestiaryDmgLabel: 'الضرر',
    bestiaryDefeatedLabel: 'المهزومون',
    bestiaryTacticLabel: 'الأسلوب',
    bestiaryLockedHint: 'واجِه هذا الطيف لتسجيل بياناته في الدليل.',
    bestiaryEnemiesGroup: 'الأطياف الهائمة',
    bestiaryBossesGroup: 'زعماء الظلال',
    bestiaryUnlockedToast: 'أُضيف إلى الدليل',
    chestRewardSouls: 'أرواح',
    chestRewardHeal: 'صحة',
    chestContinueBtn: 'متابعة',
    museumMasteredBadge: 'مُكتمل',
    soundMuteLabel: 'كتم الصوت',
    soundUnmuteLabel: 'تشغيل الصوت',
    chaptersTitle: 'الفصول',
    achievementsTitle: 'الإنجازات',
    jukeboxTitle: 'الموسيقى',
    chestsLabel: 'الصناديق',
    bestiaryLabel: 'الدليل',
    replayLabel: 'ابدأ الفصل',
    lockedLabel: 'صِل إلى هذه المرحلة لفتحها',
    nowPlayingLabel: 'يُعزف الآن',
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
  // ===== CH. 1: PROLOGUE — THE EMPTY ROOM (No name, no deaths, no crash!) =====
  prologue_mother: [
    { speaker: 'mother', mood: 'gentle', en: 'You finally woke up.', ar: 'أخيرًا استيقظت.' },
    { speaker: 'hero', mood: 'neutral', en: 'Wait… where am I? Why do I know your face… but not your name?', ar: 'لحظة… أين أنا؟ لماذا أشعر أنني أعرفكِ… ولا أتذكر اسمكِ؟' },
    { speaker: 'mother', mood: 'sad', en: '...', ar: '...' },
    { speaker: 'hero', mood: 'neutral', en: 'I cannot even remember mine.', ar: 'لا أتذكر حتى اسمي.' },
    { speaker: 'mother', mood: 'gentle', en: 'I know. Do not force it right now. There are things you need to see for yourself.', ar: 'أعرف. لا تضغط على نفسك الآن. هناك أشياء تحتاج أن تراها بنفسك.' },
    { speaker: 'hero', mood: 'whisper', en: 'Will you stay?', ar: 'هل ستبقين؟' },
    { speaker: 'mother', mood: 'gentle', en: 'Follow the light outside the room.', ar: 'اتبع الضوء خارج الغرفة.' },
  ],
  inspect_bed: [
    { speaker: 'hero', mood: 'neutral', en: 'Looks like no one has slept cleanly here in weeks. A phone charger is tangled in the sheets.', ar: 'يبدو أن السرير لم يُرتب منذ أسابيع. شاحن هاتف ملتف بين الأغطية.' },
  ],
  inspect_nightstand: [
    { speaker: 'hero', mood: 'neutral', en: 'A dried teacup. Cold coffee rings beside it. Three alarms turned off.', ar: 'كوب شاي جاف، وبقعة قهوة باردة بجانبه. وثلاثة منبهات مطفأة.' },
  ],
  inspect_bookshelf: [
    { speaker: 'hero', mood: 'neutral', en: 'Work ledgers and late shifts scribbled in the margins… this handwriting is mine.', ar: 'دفاتر عمل ومواعيد سهر مكتوبة على الهوامش… هذا الخط يشبه خطي.' },
  ],
  inspect_clock: [
    { speaker: 'hero', mood: 'whisper', en: 'Stopped at 10:15. Looking at it makes something in my chest go quiet.', ar: 'متوقفة عند العاشرة والربع. النظر إليها يضغط على صدري دون سبب واضح.' },
  ],
  inspect_photos: [
    { speaker: 'hero', mood: 'sad', en: 'A folded photo. Two women smiling beside a man. Why can I barely look at their eyes?', ar: 'صورة باهتة. امرأتان تبتسمان بجانب رجل. لماذا أشعر بصعوبة حين أنظر إلى وجوههم؟' },
  ],
  inspect_portrait: [
    { speaker: 'hero', mood: 'gentle', en: 'A quiet woman with tired eyes. Somehow I trust her voice.', ar: 'امرأة هادئة بعينين متعبتين. لا أعرف كيف، لكن صوتها يشبه الأمان.' },
  ],
  inspect_window: [
    { speaker: 'hero', mood: 'neutral', en: 'Just rain on the glass. It sounds like it has been falling for a long time.', ar: 'مجرد مطر على الزجاج. يبدو وكأنه يهطل منذ وقت طويل جدًا.' },
  ],
  inspect_station_clock: [
    { speaker: 'hero', mood: 'whisper', en: '10:15. The exact same time on the clock back in that room…', ar: 'العاشرة والربع. نفس التوقيت الذي توقفت عنده الساعة في الغرفة…' },
  ],

  // ===== CH. 2: FORGOTTEN WOODS — DENIAL (No name, no death confirmation!) =====
  love_woods: [
    { speaker: 'hero', mood: 'neutral', en: 'Wait! You were in that photo… who are you?', ar: 'انتظري! كنتِ في تلك الصورة… من تكونين؟' },
    { speaker: 'love', mood: 'smile', en: 'Still terrible at remembering small things, aren’t you?', ar: 'ما زلت لا تتذكر التفاصيل بسهولة، أليس كذلك؟' },
    { speaker: 'hero', mood: 'neutral', en: 'Why are you smiling like you know me?', ar: 'لماذا تتحدثين وكأنكِ تعرفينني جيدًا؟' },
    { speaker: 'love', mood: 'gentle', en: 'Because I do. Especially when you ignore my texts and say you are busy.', ar: 'لأنني أعرفك فعلًا. خاصة عندما تتجاهل رسائلي وتقول إنك مشغول.' },
    { speaker: 'hero', mood: 'whisper', en: '...', ar: '...' },
    { speaker: 'love', mood: 'sad', en: 'Keep walking. Do not look away from the mirrors ahead.', ar: 'تابع السير. ولا تهرب من المرايا التي أمامك.' },
  ],
  boss_denial_pre: [
    { speaker: 'denial', mood: 'angry', en: 'Go back. Leave the mirrors alone and forget her voice.', ar: 'ارجع. اترك المرايا وشأنها وانسَ صوتها.' },
    { speaker: 'hero', mood: 'neutral', en: 'Tell me the truth. Is she… dead?', ar: 'قل لي الحقيقة. هل… ماتت؟' },
    { speaker: 'denial', mood: 'whisper', en: '...', ar: '...' },
    { speaker: 'denial', mood: 'sad', en: 'There are questions I cannot answer yet.', ar: 'هناك أسئلة لا أستطيع الإجابة عنها بعد.' },
  ],
  boss_denial_mid: [
    { speaker: 'denial', mood: 'angry', en: 'Stop breaking what kept you safe!', ar: 'توقف عن كسر ما كان يحميك!' },
  ],
  boss_denial_post: [
    { speaker: 'denial', mood: 'sad', en: 'I only stood here so you would not hear her laugh in the dark.', ar: 'وقفت هنا فقط كي لا تسمع ضحكتها في الظلام.' },
    { speaker: 'love', mood: 'gentle', en: 'Come on. The city remembers the rest.', ar: 'تعال. المدينة تتذكر البقية.' },
  ],

  // ===== CH. 3: HOLLOW CITY — GREED (Father's death + FIRST name reveal: Karim!) =====
  mother_city: [
    { speaker: 'hero', mood: 'neutral', en: 'Everything here smells like late shifts and unpaid bills… why do I feel exhausted just walking?', ar: 'كل شيء هنا يذكرني بساعات العمل الطويلة والفواتير… لماذا أشعر بهذا التعب بمجرد المشي؟' },
    { speaker: 'mother', mood: 'sad', en: 'After your father died, you stopped resting.', ar: 'بعد وفاة والدك، توقفت عن الراحة.' },
    { speaker: 'hero', mood: 'neutral', en: 'My father… died?', ar: 'والدي… مات؟' },
    { speaker: 'mother', mood: 'gentle', en: 'You took morning and night shifts to cover rent and debts. Every night I left tea by your desk, hoping you would sleep.', ar: 'عملت صباحًا ومساءً لتسدد الإيجار والديون. كل ليلة كنت أترك كوب شاي بجانب مكتبك على أمل أن تنام.' },
    { speaker: 'hero', mood: 'sad', en: 'I just did not want to let anyone down.', ar: 'لم أكن أريد أن أخذل أحدًا.' },
    { speaker: 'mother', mood: 'gentle', en: 'You never had to fix everything by yourself, Karim.', ar: 'لم يكن مطلوبًا منك أن تصلح كل شيء يا كريم.' },
    { speaker: 'hero', mood: 'whisper', en: '…Karim?', ar: '…كريم؟' },
  ],
  boss_greed_pre: [
    { speaker: 'greed', mood: 'angry', en: 'One more shift! One more bill! If you stop working, everyone leaves!', ar: 'ساعة أخرى! فاتورة أخرى! إن توقفت عن العمل، ستفقد كل شيء!' },
    { speaker: 'hero', mood: 'angry', en: 'That never saved anyone. Move out of my way.', ar: 'كل ذلك لم ينقذ أحدًا. ابتعد عن طريقي.' },
  ],
  boss_greed_mid: [
    { speaker: 'greed', mood: 'angry', en: 'Hold tighter! Do not let go of the weight!', ar: 'تمسك أكثر! لا تترك الثقل!' },
  ],
  boss_greed_post: [
    { speaker: 'greed', mood: 'sad', en: 'Go to the station. Face the minute that never stopped chasing you.', ar: 'اذهب إلى المحطة. واجه الدقيقة التي لم تتوقف عن مطاردتك.' },
  ],

  // ===== CH. 4: LAST STATION — 10:15 (Missed call + getting in car, NO crash outcome yet!) =====
  love_station: [
    { speaker: 'hero', mood: 'neutral', en: 'You waited here for me that night… didn’t you?', ar: 'انتظرتِ هنا من أجلي تلك الليلة… أليس كذلك؟' },
    { speaker: 'love', mood: 'sad', en: 'Your mother and I drove out in the rain so you would not have to walk home late.', ar: 'خرجنا أنا ووالدتك تحت المطر لنقلك حتى لا تعود وحدك في وقت متأخر.' },
    { speaker: 'love', mood: 'gentle', en: 'Check the stopped phone near the end of the platform when you are ready.', ar: 'تفقّد الهاتف المتوقف قرب نهاية الرصيف حين تكون مستعدًا.' },
  ],

  // ===== CH. 5: PALE VALLEY — ENVY (Comparison & deleting photos) =====
  love_valley: [
    { speaker: 'hero', mood: 'sad', en: 'Why does the air down here feel heavier the farther I walk?', ar: 'لماذا يبدو الهواء هنا أثقل كلما تابعت السير؟' },
    { speaker: 'love', mood: 'sad', en: 'Because you carried a quiet fear that you were always falling behind everyone else.', ar: 'لأنك كنت تحمل خوفًا صامتًا بأنك متأخر دائمًا عن الآخرين.' },
    { speaker: 'hero', mood: 'sad', en: 'I kept wishing I had enough to feel proud… even for one day.', ar: 'كنت أتمنى أن أملك ما يجعلني أشعر بالرضا… ولو ليوم واحد.' },
    { speaker: 'love', mood: 'gentle', en: 'You never needed to become someone else for me to stay.', ar: 'لم تكن بحاجة أبدًا لأن تصبح شخصًا آخر كي أبقى بجانبك.' },
  ],
  mother_valley: [
    { speaker: 'mother', mood: 'gentle', en: 'Even when you had nothing left to give, you still asked if I had eaten.', ar: 'حتى حين كنت منهكًا تمامًا، كنت تسألني إن كنت قد أكلت.' },
    { speaker: 'hero', mood: 'sad', en: 'I stopped looking at myself in the mirror a long time ago.', ar: 'توقفت عن النظر إلى نفسي في المرآة منذ وقت طويل.' },
  ],
  boss_envy_pre: [
    { speaker: 'envy', mood: 'neutral', en: 'Look how far ahead everyone else is. Who are you beside them?', ar: 'انظر كم سبقك الجميع. من تكون أنت بجانبهم؟' },
    { speaker: 'hero', mood: 'neutral', en: 'I am tired of pretending to be a copy of someone else.', ar: 'تعبت من التظاهر بأنني نسخة عن غيري.' },
  ],
  boss_envy_mid: [
    { speaker: 'envy', mood: 'angry', en: 'Keep the mask on! You are nothing without it!', ar: 'أبقِ القناع! لست شيئًا بدونه!' },
  ],
  boss_envy_post: [
    { speaker: 'envy', mood: 'sad', en: 'Maybe you never had to catch up to anyone.', ar: 'ربما لم يكن عليك اللحاق بأحد أصلًا.' },
  ],

  // ===== CH. 6: SILENT SWAMP — APATHY (Hospital morning, curtains closed, voicemails) =====
  love_swamp: [
    { speaker: 'hero', mood: 'sad', en: 'I thought I had become cold… pushing everyone away like that.', ar: 'ظننت أنني أصبحت قاسيًا… أدفع الجميع بعيدًا عني هكذا.' },
    { speaker: 'love', mood: 'gentle', en: 'You were not cold, Karim. You were just completely worn out.', ar: 'لم تكن بارد القلب يا كريم. كنت فقط مستنزفًا بالكامل.' },
    { speaker: 'love', mood: 'gentle', en: 'Face the stillness ahead. What you kept locked away is waiting inside the fortress.', ar: 'واجه السكون الذي أمامك. فما أخفيته عن نفسك ينتظرك داخل القلعة.' },
  ],
  boss_apathy_pre: [
    { speaker: 'apathy', mood: 'whisper', en: 'Close the curtains. Do not go outside. It hurts less when you feel nothing.', ar: 'أغلق الستائر. لا تخرج. الألم أقل حين لا تشعر بشيء.' },
    { speaker: 'hero', mood: 'sad', en: 'No. I have stayed behind those curtains long enough.', ar: 'لا. لقد بقيت خلف تلك الستائر أكثر من اللازم.' },
  ],
  boss_apathy_mid: [
    { speaker: 'apathy', mood: 'neutral', en: 'Turn the lights off. Nobody expects you anymore.', ar: 'أطفئ الضوء. لم يعد أحد ينتظرك.' },
  ],
  boss_apathy_post: [
    { speaker: 'apathy', mood: 'sad', en: 'The air outside is still waiting whenever you want to breathe.', ar: 'الهواء في الخارج ما زال ينتظرك متى أردت أن تتنفس.' },
  ],

  // ===== CH. 7: ASHEN FORTRESS — WRATH & TRUTH =====
  mother_fortress: [
    { speaker: 'hero', mood: 'angry', en: 'Stop speaking gently to me. Were both of you inside that car?', ar: 'توقفي عن الحديث بهذا الهدوء. هل كنتما داخل السيارة؟' },
    { speaker: 'mother', mood: 'sad', en: '...', ar: '...' },
    { speaker: 'hero', mood: 'angry', en: 'And I was with you… wasn’t I?', ar: 'وأنا كنت معكما… أليس كذلك؟' },
    { speaker: 'mother', mood: 'gentle', en: 'Defeat the anger ahead, Karim. Then I will show you everything that happened on that road.', ar: 'اهزم الغضب الذي أمامك يا كريم. وبعدها سأريك كل ما حدث على ذلك الطريق.' },
  ],
  boss_wrath_pre: [
    { speaker: 'wrath', mood: 'angry', en: 'If you had answered earlier, nothing would have happened! Say it!', ar: 'لو أجبت مبكرًا، لما حدث شيء! اعترف!' },
    { speaker: 'hero', mood: 'angry', en: 'I have shouted that at myself every single night!', ar: 'لقد صرخت بهذه الجملة في وجه نفسي كل ليلة!' },
  ],
  boss_wrath_mid: [
    { speaker: 'wrath', mood: 'angry', en: 'Stay angry! Anger is the only proof you cared!', ar: 'ابقَ غاضبًا! الغضب هو دليلك الوحيد أنك كنت تهتم!' },
  ],
  boss_wrath_post: [
    { speaker: 'wrath', mood: 'sad', en: 'If I stop burning… who will punish you for surviving?', ar: 'إن توقفت عن الاحتراق… فمن سيعاقبك لأنك نجوت؟' },
  ],

  // ===== CH. 8: ABOVE THE NOISE — 5:00 AM =====
  rooftop_moment: [
    { speaker: 'hero', mood: 'neutral', en: 'The air finally feels quiet up here.', ar: 'الهواء هنا هادئ أخيرًا.' },
    { speaker: 'mother', mood: 'gentle', en: 'Do not turn every day that passes into a punishment for one day you could not change.', ar: 'لا تجعل كل يوم يمر عقابًا على يوم لم تستطع تغييره.' },
    { speaker: 'love', mood: 'smile', en: 'Watch the sky turn pale. One door left.', ar: 'انظر كيف يتغير لون السماء. لم يبقَ سوى باب واحد.' },
  ],

  // ===== CH. 9: THE LAST VOID — DESPAIR =====
  love_void: [
    { speaker: 'hero', mood: 'sad', en: 'Everything beyond that white door feels unfamiliar. Without both of you, I am scared to walk into it.', ar: 'كل شيء خلف ذلك الباب الأبيض غريب. بدونكما… أخاف أن أدخله.' },
    { speaker: 'love', mood: 'gentle', en: 'I know you are scared. Walk through anyway.', ar: 'أعرف أنك خائف. اعبر على أي حال.' },
    { speaker: 'mother', mood: 'gentle', en: 'We are proud of the man who survived.', ar: 'نحن فخورتان بالإنسان الذي نجا.' },
  ],
  boss_despair_pre: [
    { speaker: 'despair', mood: 'whisper', en: 'What is waiting out there? Empty mornings. Quiet rooms. Going on without them.', ar: 'ما الذي ينتظرك هناك؟ صباحات فارغة. غرف صامتة. وحياة تمضي دونهما.' },
    { speaker: 'hero', mood: 'sad', en: 'I know it will hurt. I am still going forward.', ar: 'أعرف أن الأمر سيؤلم. لكنني سأمضي قدمًا.' },
  ],
  boss_despair_mid: [
    { speaker: 'despair', mood: 'angry', en: 'You will forget their voices in the daylight!', ar: 'ستنسى أصواتهما حين يطلع النهار!' },
  ],
  boss_despair_post: [
    { speaker: 'despair', mood: 'gentle', en: '...', ar: '...' },
    { speaker: 'despair', mood: 'gentle', en: 'Then let the morning in.', ar: 'إذن، دع الصباح يدخل.' },
  ],

  // ===== CH. 10: FIRST MORNING =====
  ending_room: [
    { speaker: 'hero', mood: 'gentle', en: 'The rain stopped… the clock is ticking again.', ar: 'توقف المطر… والساعة تعمل من جديد.' },
    { speaker: 'mother', mood: 'gentle', en: 'You do not have to be strong every single day, Karim.', ar: 'لست مضطرًا لأن تكون قويًا كل يوم يا كريم.' },
    { speaker: 'hero', mood: 'sad', en: 'What if I wake up tomorrow and feel tired all over again?', ar: 'وماذا لو استيقظت غدًا وشعرت بكل ذلك التعب من جديد؟' },
    { speaker: 'love', mood: 'smile', en: 'Then ask for help. Do not try to go through everything alone this time.', ar: 'عندها اطلب المساعدة. لا تحاول أن تمر بكل شيء وحدك هذه المرة.' },
  ],
  ending_parting: [
    { speaker: 'mother', mood: 'gentle', en: 'Live gently, my son.', ar: 'عِش بهدوء يا بني.' },
    { speaker: 'love', mood: 'smile', en: 'We are glad you stayed.', ar: 'يسعدنا أنك بقيت.' },
  ],

  // ===== WEAPON SHRINE PICKUPS =====
  pickup_mirror_shard: [
    { speaker: 'narrator', mood: 'gentle', en: 'MIRROR SHARD — Fast strikes that shatter shields and restore extra Soul.', ar: 'شظية المرآة — ضربات سريعة تكسر الدروع وتعيد طاقة الروح.' },
  ],
  pickup_bell_hammer: [
    { speaker: 'narrator', mood: 'gentle', en: 'BELL HAMMER — Heavy blows with massive damage and strong knockback.', ar: 'مطرقة الجرس — ضربات ثقيلة بضرر عالٍ وارتداد قوي.' },
  ],
  pickup_lantern_scythe: [
    { speaker: 'narrator', mood: 'gentle', en: 'LANTERN SCYTHE — Wide sweeping arc that restores +3 Vitality per hit.', ar: 'منجل الفانوس — مدى واسع يعيد +3 صحة مع كل إصابة.' },
  ],
};

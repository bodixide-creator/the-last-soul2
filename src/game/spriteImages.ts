export interface ExtractedFrame {
  canvas: HTMLCanvasElement;
  flashCanvas?: HTMLCanvasElement;
  w: number;
  h: number;
}

export interface SpriteSheetPack {
  ready: boolean;
  heroReady: boolean;
  /** 8 core frames: 0=idle,1=walkA,2=walkB,3=run,4=jump,5=fall,6=dash,7=attack */
  hero: ExtractedFrame[];
  /** 8 extra frames: 0=crouch,1=doubleJumpSlash,2=heavyWindup,3=heavySlam,4=hurt,5=kneelInteract,6=soulPulseLantern,7=death */
  heroExtra: ExtractedFrame[];
  /** 4 interaction frames: 0=pullLever,1=reachMemory,2=kindleBrazier,3=lookUpResolve */
  heroInteract: ExtractedFrame[];
  /** 4 dedicated smooth walk frames */
  heroWalk: ExtractedFrame[];
  /** 4 dedicated dynamic sprint/run frames */
  heroRun: ExtractedFrame[];
  /** 4 extra sequential idle breathing/cloak-sway frames */
  heroIdleFluid: ExtractedFrame[];
  /** 4 sequential jump anticipation/launch/apex/fall frames */
  heroJumpFluid: ExtractedFrame[];
  /** 4 in-between walk frames (combined with heroWalk => 8-frame stride!) */
  heroWalkFluid: ExtractedFrame[];
  /** 4 in-between run frames (combined with heroRun => 8-frame sprint!) */
  heroRunFluid: ExtractedFrame[];
  /** 8 sequential interaction, landing recovery & lantern-raise frames */
  heroInteractFluid: ExtractedFrame[];
  /** T1 unified true-alpha PNG Hero sheets (model-sheet locked) */
  heroV2Locomotion: ExtractedFrame[]; // 0..3=walk, 4..7=run
  heroV2Actions: ExtractedFrame[]; // 0=idleFront,1=idleSide,2=jump,3=fall,4=dash,5=windup,6=slash,7=heavySlam
  heroV2Interact: ExtractedFrame[]; // 0=climbA,1=climbB,2=crouch,3=pullLever,4=kneelInspect,5=lanternRaise,6=hurt,7=kneelResolve
  /** T1 unified true-alpha PNG Mother & Love sheets (model-sheet locked) */
  motherV2: ExtractedFrame[]; // 0=idle,1=blink,2=walkA,3=walkB,4=reach,5=kneelComfort,6=heartSmile,7=wave
  loveV2: ExtractedFrame[]; // 0=idle,1=blink,2=walkA,3=walkB,4=reach,5=sorrow,6=heartSmile,7=wave
  /** 4 weapon art illustrations: 0=ashen_blade, 1=mirror_shard, 2=bell_hammer, 3=lantern_scythe */
  weaponIcons: ExtractedFrame[];
  /** Cached PNG data URLs for React HUD weapon slots */
  weaponIconUrls: Partial<Record<'ashen_blade' | 'mirror_shard' | 'bell_hammer' | 'lantern_scythe', string>>;
  /** Cached transparent PNG bust portrait of the hero facing right */
  heroPortraitUrl?: string;
  /** Cached transparent PNG bust portraits for live dialogue box */
  motherPortraitUrl?: string;
  lovePortraitUrl?: string;
  /** 8 looping animated fire flame frames */
  fireFrames: ExtractedFrame[];
  /** 8 animated wrought-iron gothic standing torch frames (full pole + flame) */
  torchFrames: ExtractedFrame[];
  /** 8 sequential gothic stone-and-iron mechanical lever pull frames (skip index 6) */
  leverFrames: ExtractedFrame[];
  /** 8 enemy attack VFX frames */
  enemyVfx: ExtractedFrame[];
  /** 8 hero weapon slash & hit VFX frames */
  slashVfx: ExtractedFrame[];
  /** 4 frames: 0=motherIdle,1=motherReach,2=loveIdle,3=loveSit */
  ghosts: ExtractedFrame[];
  /** 4 extended mother frames: 0=walkA,1=walkB,2=comfort,3=waveGoodbye */
  motherExt: ExtractedFrame[];
  /** 4 extended beloved frames: 0=walkA,1=walkB,2=reachOut,3=heartSmile */
  loveExt: ExtractedFrame[];
  /** 8 fluid Mother frames: 0=idle,1=blink,2=walkA,3=walkB,4=reachOne,5=kneelComfort,6=skip,7=waveBack */
  motherFluid: ExtractedFrame[];
  /** 8 fluid Beloved frames: 0=idle,1=blink,2=skip,3=walkMid,4=reachOne,5=reachBoth,6=heartSmile,7=waveBack */
  loveFluid: ExtractedFrame[];
  /** 8 clean Beloved expression & walk frames: 0..3=walkCycle, 4=sorrow, 5=blinkListen, 6=welcome, 7=waveBack */
  loveExprFluid: ExtractedFrame[];
  /** 8 world obstacle & trap frames:
   * 0=pendulumBlade,1=spikesRetracted,2=spikesExtended,3=crusherBlock,
   * 4=floatingRunePlatform,5=crackedBridgePlank,6=memoryLocketRelic,7=crystalEchoShard */
  worldObstacles: ExtractedFrame[];
  /** 8 animated story collectible frames (2 rows x 4 cols: letter, watch, teacup, photo) */
  collectiblesFrameA: ExtractedFrame[];
  collectiblesFrameB: ExtractedFrame[];
  /** Regular enemies (all facing right) */
  watcher: ExtractedFrame[]; // 4 base frames + 2 motion
  charger: ExtractedFrame[]; // 8 base frames + 2 motion
  fleer: ExtractedFrame[]; // 2 base + 1 blink
  spitter: ExtractedFrame[]; // 2 base + 1 charge
  sentinel: ExtractedFrame[]; // 4 base + 2 motion
  /** Extra motion frames per enemy kind */
  enemiesMotion: ExtractedFrame[]; // 8 frames (2x4)
  /** All 6 bosses (all facing right) */
  denial: ExtractedFrame[]; // 4 base frames
  greed: ExtractedFrame[]; // 4 base frames
  greedAttacks: ExtractedFrame[]; // 4 attack frames
  envy: ExtractedFrame[]; // 4 base frames
  apathy: ExtractedFrame[]; // 4 base frames
  apathyAttacks: ExtractedFrame[]; // 8 attack frames (2x4)
  wrath: ExtractedFrame[]; // 6 base frames (2x3)
  despair: ExtractedFrame[]; // 4 base frames
  /** 8 extra motion frames for Denial, Envy, Wrath, Despair (2x4) */
  bossesExtra: ExtractedFrame[];
  /** 4 story flash prop cards (0=phone, 1=car, 2=mirror, 3=teacup) */
  storyFlash: ExtractedFrame[];
  storyFlashUrls: string[];
  /** Cached HTMLImageElement of parchment letter background for canvas pickups */
  letterBgImage?: HTMLImageElement;
  /** NO FORGIVENESS secret chapter sprite sheets & parallax backdrops */
  nfCharacters: ExtractedFrame[]; // [0..3]=Mara(idle,talk,walk,turn), [4..5]=Witness(idle,lean), [6..7]=Child(idle,walk)
  nfCastAnim: ExtractedFrame[]; // [0..1]=Mara(cold,tired), [2]=Child(point), [3]=skip, [4..7]=MotherEcho(idle,reach,bow,glitch)
  nfBosses: ExtractedFrame[]; // [0..1]=Abandoned, [2..3]=Keeper, [4..5]=Consequence, [6..7]=FinalJudge
  nfEnemies: ExtractedFrame[]; // 0=HollowPatient,1=LeftBehind,2=Prisoner,3=Classmate,4=Furnace,5=Drowned,6=Remembered,7=HollowLunge
  /** Season 2 multi-frame true-alpha brutal monsters (2x4 each, facing right) */
  nfEnemiesStalkers: ExtractedFrame[]; // 0..3=HollowButcher, 4..7=PaleShrieker
  nfEnemiesHeavy: ExtractedFrame[]; // 0..3=IronExecutioner, 4..7=BloodHound
  /** Season 2 multi-frame true-alpha gothic bosses (2x4 each, facing right) */
  nfBossesWardens: ExtractedFrame[]; // 0..3=TheAbandoned, 4..7=TheKeeper
  nfBossesSovereigns: ExtractedFrame[]; // 0..3=TheConsequence, 4..7=TheFinalJudge
  /** T4 unique true-alpha stage exit doorway sheets (2x2) */
  doorsAct1: ExtractedFrame[]; // 0=woods, 1=city, 2=station, 3=valley
  doorsAct2: ExtractedFrame[]; // 0=swamp, 1=fortress, 2=rooftop, 3=void
  nfBgHospital?: HTMLImageElement;
  nfBgCathedral?: HTMLImageElement;
}

export const LETTER_PARCHMENT_URL = '/src/assets/images/letter_parchment_bg_1797885310348.jpg';
export const CAR_ROAD_BG_URL = '/src/assets/images/cutscene_car_road_1797921246461.jpg';
export const HOSPITAL_BG_URL = '/src/assets/images/cutscene_hospital_quiet_1797921248176.jpg';
export const FIRST_MORNING_BG_URL = '/src/assets/images/cutscene_first_morning_1797921249268.jpg';
export const STORYBOARD_WOODS_CITY_URL = '/src/assets/images/cutscene_frames_woods_city_1797922314598.jpg';
export const STORYBOARD_CALL_VALLEY_URL = '/src/assets/images/cutscene_frames_call_valley_1797922314470.jpg';
export const STORYBOARD_SWAMP_ROAD_URL = '/src/assets/images/cutscene_frames_swamp_road_1797922314974.jpg';
export const STORYBOARD_ROOFTOP_DAWN_URL = '/src/assets/images/cutscene_frames_rooftop_dawn_1797922314927.jpg';

export const SPRITE_SHEET_URLS = {
  hero: '/src/assets/images/hero_spritesheet_1797883388360.jpg',
  heroExtra: '/src/assets/images/hero_extra_sheet_1797884285143.jpg',
  heroInteract: '/src/assets/images/hero_interact_sheet_1797919561273.jpg',
  heroWalkRun: '/src/assets/images/hero_walk_run_sheet_1797885305807.jpg',
  heroFluidJumpIdle: '/src/assets/images/hero_fluid_jump_idle_1797965660646.jpg',
  heroFluidStride: '/src/assets/images/hero_fluid_stride_1797965660427.jpg',
  heroFluidInteract: '/src/assets/images/hero_fluid_interact_sheet_1797965676750.jpg',
  heroV2Locomotion: '/src/assets/images/hero_v2_locomotion_final.png',
  heroV2Actions: '/src/assets/images/hero_v2_actions_final.png',
  heroV2Interact: '/src/assets/images/hero_v2_interact_final.png',
  motherV2: '/src/assets/images/mother_v2_anim_final.png',
  loveV2: '/src/assets/images/love_v2_anim_final.png',
  doorsAct1: '/src/assets/images/doors_act1_final.png',
  doorsAct2: '/src/assets/images/doors_act2_final.png',
  weaponIcons: '/src/assets/images/weapons_icons_sheet_1797885306694.jpg',
  fireTorch: '/src/assets/images/fire_torch_sheet_1797885309508.jpg',
  torchAnimated: '/src/assets/images/torch_animated_sheet_1797966379415.jpg',
  leverAnimated: '/src/assets/images/lever_animated_sheet_1797966378565.jpg',
  enemyVfx: '/src/assets/images/enemy_attacks_vfx_sheet_1797885309479.jpg',
  slashVfx: '/src/assets/images/weapon_slashes_vfx_sheet_1797885308483.jpg',
  ghosts: '/src/assets/images/ghost_companions_sheet_1797883388428.jpg',
  ghostsExt: '/src/assets/images/ghosts_extended_sheet_1797919559589.jpg',
  motherFluid: '/src/assets/images/mother_fluid_anim_1797965661269.jpg',
  loveFluid: '/src/assets/images/love_fluid_anim_1797965661829.jpg',
  loveExprFluid: '/src/assets/images/love_fluid_expressions_1797965677577.jpg',
  worldObstacles: '/src/assets/images/world_obstacles_sheet_1797919560438.jpg',
  storyCollectibles: '/src/assets/images/story_collectibles_sheet_1797919574882.jpg',
  enemiesOne: '/src/assets/images/enemies_sheet_one_1797884284537.jpg',
  enemiesTwo: '/src/assets/images/enemies_sheet_two_1797884286755.jpg',
  enemiesMotion: '/src/assets/images/enemies_motion_sheet_1797919560477.jpg',
  denialGreed: '/src/assets/images/bosses_denial_greed_1797884288944.jpg',
  greedAttacks: '/src/assets/images/boss_greed_attacks_sheet_1797913620031.jpg',
  envyApathy: '/src/assets/images/bosses_envy_apathy_1797884287064.jpg',
  apathyAttacks: '/src/assets/images/boss_apathy_attacks_sheet_1797913620765.jpg',
  wrath: '/src/assets/images/boss_wrath_sheet_1797884287539.jpg',
  despair: '/src/assets/images/boss_despair_sheet_1797883388690.jpg',
  bossesExtra: '/src/assets/images/bosses_extra_motion_sheet_1797919574932.jpg',
  storyFlash: '/src/assets/images/story_flash_sheet_1797921250776.jpg',
  letterBg: LETTER_PARCHMENT_URL,
  nfCharacters: '/src/assets/images/nf_characters_sheet_1797979385192.jpg',
  nfCastAnim: '/src/assets/images/nf_cast_anim_sheet_1797979387514.jpg',
  nfBosses: '/src/assets/images/nf_bosses_sheet_1797979388062.jpg',
  nfEnemies: '/src/assets/images/nf_enemies_sheet_1797979388386.jpg',
  nfEnemiesStalkers: '/src/assets/images/nf_enemies_stalkers.png',
  nfEnemiesHeavy: '/src/assets/images/nf_enemies_heavy.png',
  nfBossesWardens: '/src/assets/images/nf_bosses_wardens.png',
  nfBossesSovereigns: '/src/assets/images/nf_bosses_sovereigns.png',
  nfBgHospital: '/src/assets/images/nf_bg_hospital_city_1797979390097.jpg',
  nfBgCathedral: '/src/assets/images/nf_bg_factory_cathedral_1797979390240.jpg',
} as const;

let cachedPack: SpriteSheetPack | null = null;
let loadingStarted = false;
const readyListeners = new Set<(pack: SpriteSheetPack) => void>();

export function onSpritePackReady(cb: (pack: SpriteSheetPack) => void): () => void {
  if (cachedPack?.ready) {
    cb(cachedPack);
    return () => {};
  }
  if (cachedPack?.heroReady) {
    cb(cachedPack);
  }
  readyListeners.add(cb);
  return () => {
    readyListeners.delete(cb);
  };
}

function notifyListeners(): void {
  if (!cachedPack) return;
  readyListeners.forEach((cb) => cb(cachedPack!));
  if (cachedPack.ready) {
    readyListeners.clear();
  }
}

function yieldToMain(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

function buildFlashCanvas(src: HTMLCanvasElement, w: number, h: number): HTMLCanvasElement {
  const fc = document.createElement('canvas');
  fc.width = w;
  fc.height = h;
  const fctx = fc.getContext('2d');
  if (fctx) {
    fctx.drawImage(src, 0, 0);
    fctx.globalCompositeOperation = 'source-in';
    fctx.fillStyle = '#f7f4ee';
    fctx.fillRect(0, 0, w, h);
    fctx.globalCompositeOperation = 'source-over';
  }
  return fc;
}

function prepareChromaCanvas(
  img: HTMLImageElement,
  stripGridLines = false
): HTMLCanvasElement {
  const srcW = img.naturalWidth;
  const srcH = img.naturalHeight;
  const off = document.createElement('canvas');
  off.width = srcW;
  off.height = srcH;
  const octx = off.getContext('2d', { willReadFrequently: true });
  if (!octx) return off;
  octx.drawImage(img, 0, 0);

  const imgData = octx.getImageData(0, 0, srcW, srcH);
  const d = imgData.data;

  for (let i = 0; i < d.length; i += 4) {
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];
    const maxRB = r > b ? r : b;
    const greenExcess = g - maxRB;

    if (g > 105 && greenExcess > 44) {
      d[i + 3] = 0;
    } else if (g > 58 && greenExcess > 20) {
      const alphaFactor = Math.max(0, 1 - (greenExcess - 20) / 26);
      d[i + 3] = Math.round(d[i + 3] * alphaFactor);
      d[i + 1] = Math.min(g, maxRB + 5);
    } else if (greenExcess > 10) {
      d[i + 1] = (g + maxRB) >> 1;
    }
  }

  if (stripGridLines) {
    for (let y = 0; y < srcH; y++) {
      let darkCount = 0;
      for (let x = 0; x < srcW; x++) {
        const idx = (y * srcW + x) * 4;
        if (d[idx + 3] > 180 && d[idx] < 42 && d[idx + 1] < 42 && d[idx + 2] < 42) {
          darkCount++;
        }
      }
      if (darkCount > srcW * 0.58) {
        for (let x = 0; x < srcW; x++) {
          d[(y * srcW + x) * 4 + 3] = 0;
        }
      }
    }
    for (let x = 0; x < srcW; x++) {
      let darkCount = 0;
      for (let y = 0; y < srcH; y++) {
        const idx = (y * srcW + x) * 4;
        if (d[idx + 3] > 180 && d[idx] < 42 && d[idx + 1] < 42 && d[idx + 2] < 42) {
          darkCount++;
        }
      }
      if (darkCount > srcH * 0.58) {
        for (let y = 0; y < srcH; y++) {
          d[(y * srcW + x) * 4 + 3] = 0;
        }
      }
    }
  }

  octx.putImageData(imgData, 0, 0);
  return off;
}

function findBandSplits(
  data: Uint8ClampedArray,
  length: number,
  ortho: number,
  count: number,
  horizontal: boolean
): number[] {
  const density = new Float32Array(length);
  for (let i = 0; i < length; i++) {
    let sum = 0;
    for (let j = 0; j < ortho; j++) {
      const idx = horizontal ? (i * ortho + j) * 4 : (j * length + i) * 4;
      if (data[idx + 3] > 80) sum++;
    }
    density[i] = sum;
  }

  const splits: number[] = [0];
  const approx = length / count;
  const radius = Math.floor(approx * 0.28);

  for (let k = 1; k < count; k++) {
    const center = Math.round(k * approx);
    const start = Math.max(splits[k - 1] + 20, center - radius);
    const end = Math.min(length - 20, center + radius);

    let best = center;
    let minVal = Infinity;
    for (let p = start; p <= end; p++) {
      if (density[p] < minVal) {
        minVal = density[p];
        best = p;
      }
    }
    if (minVal === 0) {
      let s = best;
      let e = best;
      while (s > start && density[s - 1] === 0) s--;
      while (e < end && density[e + 1] === 0) e++;
      best = Math.round((s + e) / 2);
    }
    splits.push(best);
  }
  splits.push(length);
  return splits;
}

function sliceSheetByRows(
  img: HTMLImageElement,
  rows: number,
  cols: number,
  options?: {
    stripGridLines?: boolean;
    makeFlash?: boolean;
    cellInset?: number;
    strictGrid?: boolean;
    keepCellBounds?: boolean;
  }
): ExtractedFrame[][] {
  const off = prepareChromaCanvas(img, options?.stripGridLines ?? false);
  const srcW = off.width;
  const srcH = off.height;
  const octx = off.getContext('2d', { willReadFrequently: true });
  if (!octx) return [];

  const fullData = octx.getImageData(0, 0, srcW, srcH);
  const rowSplits = options?.strictGrid
    ? Array.from({ length: rows + 1 }, (_, i) => Math.round((i * srcH) / rows))
    : findBandSplits(fullData.data, srcH, srcW, rows, true);
  const inset = options?.cellInset ?? 1;
  const result: ExtractedFrame[][] = [];

  for (let r = 0; r < rows; r++) {
    const sy = rowSplits[r] + inset;
    const rowH = Math.max(1, rowSplits[r + 1] - rowSplits[r] - inset * 2);
    const rowData = octx.getImageData(0, sy, srcW, rowH);
    const colSplits = options?.strictGrid
      ? Array.from({ length: cols + 1 }, (_, i) => Math.round((i * srcW) / cols))
      : findBandSplits(rowData.data, srcW, rowH, cols, false);
    const rowFrames: ExtractedFrame[] = [];

    for (let c = 0; c < cols; c++) {
      const sx = colSplits[c] + inset;
      const cellW = Math.max(1, colSplits[c + 1] - colSplits[c] - inset * 2);

      if (options?.keepCellBounds) {
        const fc = document.createElement('canvas');
        fc.width = cellW;
        fc.height = rowH;
        const fctx = fc.getContext('2d');
        if (fctx) {
          fctx.imageSmoothingEnabled = false;
          fctx.drawImage(off, sx, sy, cellW, rowH, 0, 0, cellW, rowH);
        }
        rowFrames.push({
          canvas: fc,
          flashCanvas: options?.makeFlash ? buildFlashCanvas(fc, cellW, rowH) : undefined,
          w: cellW,
          h: rowH,
        });
        continue;
      }

      const cell = octx.getImageData(sx, sy, cellW, rowH);
      const cd = cell.data;

      let minX = cellW;
      let minY = rowH;
      let maxX = -1;
      let maxY = -1;

      for (let y = 1; y < rowH - 1; y++) {
        for (let x = 1; x < cellW - 1; x++) {
          if (cd[(y * cellW + x) * 4 + 3] > 90) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }

      if (maxX <= minX || maxY <= minY) {
        const empty = document.createElement('canvas');
        empty.width = 1;
        empty.height = 1;
        rowFrames.push({ canvas: empty, w: 1, h: 1 });
        continue;
      }

      minX = Math.max(0, minX - 2);
      minY = Math.max(0, minY - 2);
      maxX = Math.min(cellW - 1, maxX + 2);
      maxY = Math.min(rowH - 1, maxY + 2);

      const tw = maxX - minX + 1;
      const th = maxY - minY + 1;
      const fc = document.createElement('canvas');
      fc.width = tw;
      fc.height = th;
      const fctx = fc.getContext('2d');
      if (fctx) {
        fctx.imageSmoothingEnabled = false;
        fctx.drawImage(off, sx + minX, sy + minY, tw, th, 0, 0, tw, th);
      }
      rowFrames.push({
        canvas: fc,
        flashCanvas: options?.makeFlash ? buildFlashCanvas(fc, tw, th) : undefined,
        w: tw,
        h: th,
      });
    }
    result.push(rowFrames);
  }
  return result;
}

/**
 * Slices an already-transparent true-alpha PNG sprite sheet strictly on its uniform grid
 * without any chroma-key destruction, trimming each cell tightly to its opaque bounds.
 */
function slicePngSheet(
  img: HTMLImageElement,
  rows: number,
  cols: number,
  makeFlash = false
): ExtractedFrame[] {
  const srcW = img.naturalWidth;
  const srcH = img.naturalHeight;
  const off = document.createElement('canvas');
  off.width = srcW;
  off.height = srcH;
  const octx = off.getContext('2d', { willReadFrequently: true });
  if (!octx) return [];
  octx.imageSmoothingEnabled = false;
  octx.drawImage(img, 0, 0);

  const cellW = Math.floor(srcW / cols);
  const cellH = Math.floor(srcH / rows);
  const frames: ExtractedFrame[] = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const sx = c * cellW;
      const sy = r * cellH;
      const data = octx.getImageData(sx, sy, cellW, cellH).data;
      let minX = cellW;
      let minY = cellH;
      let maxX = -1;
      let maxY = -1;
      for (let y = 0; y < cellH; y++) {
        for (let x = 0; x < cellW; x++) {
          if (data[(y * cellW + x) * 4 + 3] > 24) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }
      if (maxX <= minX || maxY <= minY) {
        const empty = document.createElement('canvas');
        empty.width = 1;
        empty.height = 1;
        frames.push({ canvas: empty, w: 1, h: 1 });
        continue;
      }
      const tw = maxX - minX + 1;
      const th = maxY - minY + 1;
      const fc = document.createElement('canvas');
      fc.width = tw;
      fc.height = th;
      const fctx = fc.getContext('2d');
      if (fctx) {
        fctx.imageSmoothingEnabled = false;
        fctx.drawImage(off, sx + minX, sy + minY, tw, th, 0, 0, tw, th);
      }
      frames.push({
        canvas: fc,
        flashCanvas: makeFlash ? buildFlashCanvas(fc, tw, th) : undefined,
        w: tw,
        h: th,
      });
    }
  }
  return frames;
}

function cropBustPortrait(base: ExtractedFrame | undefined, cropFrac = 0.54): string | undefined {
  if (!base || base.w <= 4 || base.h <= 4) return undefined;
  try {
    const pc = document.createElement('canvas');
    pc.width = 96;
    pc.height = 96;
    const pctx = pc.getContext('2d');
    if (!pctx) return undefined;
    pctx.imageSmoothingEnabled = false;
    const cropH = Math.round(base.h * cropFrac);
    const cropW = Math.min(base.w, Math.round(cropH * 1.05));
    const sx = Math.max(0, Math.round((base.w - cropW) * 0.48));
    const scale = Math.min(90 / cropW, 90 / cropH);
    const dw = cropW * scale;
    const dh = cropH * scale;
    pctx.drawImage(
      base.canvas,
      sx,
      0,
      cropW,
      cropH,
      Math.round((96 - dw) / 2),
      Math.round(96 - dh),
      Math.round(dw),
      Math.round(dh)
    );
    return pc.toDataURL('image/png');
  } catch {
    return undefined;
  }
}

function loadImage(url: string, highPriority = false): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.referrerPolicy = 'no-referrer';
    if (highPriority) {
      img.decoding = 'sync';
      (img as HTMLImageElement & { fetchPriority?: string }).fetchPriority = 'high';
    } else {
      img.decoding = 'async';
    }
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

export function getSpritePack(): SpriteSheetPack {
  if (!cachedPack) {
    cachedPack = {
      ready: false,
      heroReady: false,
      hero: [],
      heroExtra: [],
      heroInteract: [],
      heroWalk: [],
      heroRun: [],
      heroIdleFluid: [],
      heroJumpFluid: [],
      heroWalkFluid: [],
      heroRunFluid: [],
      heroInteractFluid: [],
      heroV2Locomotion: [],
      heroV2Actions: [],
      heroV2Interact: [],
      motherV2: [],
      loveV2: [],
      doorsAct1: [],
      doorsAct2: [],
      weaponIcons: [],
      weaponIconUrls: {},
      fireFrames: [],
      torchFrames: [],
      leverFrames: [],
      enemyVfx: [],
      slashVfx: [],
      ghosts: [],
      motherExt: [],
      loveExt: [],
      motherFluid: [],
      loveFluid: [],
      loveExprFluid: [],
      worldObstacles: [],
      collectiblesFrameA: [],
      collectiblesFrameB: [],
      watcher: [],
      charger: [],
      fleer: [],
      spitter: [],
      sentinel: [],
      enemiesMotion: [],
      denial: [],
      greed: [],
      greedAttacks: [],
      envy: [],
      apathy: [],
      apathyAttacks: [],
      wrath: [],
      despair: [],
      bossesExtra: [],
      storyFlash: [],
      storyFlashUrls: [],
      nfCharacters: [],
      nfCastAnim: [],
      nfBosses: [],
      nfEnemies: [],
      nfEnemiesStalkers: [],
      nfEnemiesHeavy: [],
      nfBossesWardens: [],
      nfBossesSovereigns: [],
    };
  }

  if (!loadingStarted) {
    loadingStarted = true;
    void (async () => {
      // ===== PHASE 1: CRITICAL (Hero + T1 Unified PNGs + Walk/Run + Ghosts) — renders IMMEDIATELY =====
      const [
        heroImg,
        heroWalkRunImg,
        ghostsImg,
        heroV2LocoImg,
        heroV2ActImg,
        heroV2IntImg,
        motherV2Img,
        loveV2Img,
      ] = await Promise.all([
        loadImage(SPRITE_SHEET_URLS.hero, true),
        loadImage(SPRITE_SHEET_URLS.heroWalkRun, true),
        loadImage(SPRITE_SHEET_URLS.ghosts, true),
        loadImage(SPRITE_SHEET_URLS.heroV2Locomotion, true),
        loadImage(SPRITE_SHEET_URLS.heroV2Actions, true),
        loadImage(SPRITE_SHEET_URLS.heroV2Interact, true),
        loadImage(SPRITE_SHEET_URLS.motherV2, true),
        loadImage(SPRITE_SHEET_URLS.loveV2, true),
      ]);
      if (!cachedPack) return;

      if (heroImg) {
        cachedPack.hero = sliceSheetByRows(heroImg, 2, 4, { makeFlash: true }).flat();
        cachedPack.heroPortraitUrl = cropBustPortrait(cachedPack.hero[0], 0.54);
      }
      if (heroV2LocoImg) {
        cachedPack.heroV2Locomotion = slicePngSheet(heroV2LocoImg, 2, 4, true);
      }
      if (heroV2ActImg) {
        cachedPack.heroV2Actions = slicePngSheet(heroV2ActImg, 2, 4, true);
        if (cachedPack.heroV2Actions[1]) {
          cachedPack.heroPortraitUrl = cropBustPortrait(cachedPack.heroV2Actions[1], 0.54);
        }
      }
      if (heroV2IntImg) {
        cachedPack.heroV2Interact = slicePngSheet(heroV2IntImg, 2, 4, true);
      }
      if (motherV2Img) {
        cachedPack.motherV2 = slicePngSheet(motherV2Img, 2, 4, false);
      }
      if (loveV2Img) {
        cachedPack.loveV2 = slicePngSheet(loveV2Img, 2, 4, false);
      }
      if (heroWalkRunImg) {
        const rows = sliceSheetByRows(heroWalkRunImg, 2, 4, { makeFlash: true });
        cachedPack.heroWalk = rows[0] ?? [];
        cachedPack.heroRun = rows[1] ?? [];
      }
      if (ghostsImg) {
        cachedPack.ghosts = sliceSheetByRows(ghostsImg, 1, 4).flat();
        cachedPack.motherPortraitUrl = cropBustPortrait(cachedPack.motherV2[0] ?? cachedPack.ghosts[0], 0.44);
        cachedPack.lovePortraitUrl = cropBustPortrait(cachedPack.loveV2[0] ?? cachedPack.ghosts[2], 0.44);
      }

      cachedPack.heroReady = true;
      notifyListeners();

      // ===== PHASE 2: INTERACTIONS, EXTENDED GHOSTS, WEAPONS, OBSTACLES =====
      const [
        heroExtraImg,
        heroInteractImg,
        ghostsExtImg,
        weaponIconsImg,
        worldObstaclesImg,
        storyCollectiblesImg,
        storyFlashImg,
        fireTorchImg,
        torchAnimatedImg,
        leverAnimatedImg,
        slashVfxImg,
        doorsAct1Img,
        doorsAct2Img,
      ] = await Promise.all([
        loadImage(SPRITE_SHEET_URLS.heroExtra),
        loadImage(SPRITE_SHEET_URLS.heroInteract),
        loadImage(SPRITE_SHEET_URLS.ghostsExt),
        loadImage(SPRITE_SHEET_URLS.weaponIcons),
        loadImage(SPRITE_SHEET_URLS.worldObstacles),
        loadImage(SPRITE_SHEET_URLS.storyCollectibles),
        loadImage(SPRITE_SHEET_URLS.storyFlash),
        loadImage(SPRITE_SHEET_URLS.fireTorch),
        loadImage(SPRITE_SHEET_URLS.torchAnimated),
        loadImage(SPRITE_SHEET_URLS.leverAnimated),
        loadImage(SPRITE_SHEET_URLS.slashVfx),
        loadImage(SPRITE_SHEET_URLS.doorsAct1),
        loadImage(SPRITE_SHEET_URLS.doorsAct2),
      ]);
      if (!cachedPack) return;
      if (doorsAct1Img) {
        cachedPack.doorsAct1 = slicePngSheet(doorsAct1Img, 2, 2, false);
      }
      if (doorsAct2Img) {
        cachedPack.doorsAct2 = slicePngSheet(doorsAct2Img, 2, 2, false);
      }

      if (heroExtraImg) {
        cachedPack.heroExtra = sliceSheetByRows(heroExtraImg, 2, 4, {
          stripGridLines: true,
          makeFlash: true,
          cellInset: 5,
        }).flat();
      }
      await yieldToMain();
      if (heroInteractImg) {
        cachedPack.heroInteract = sliceSheetByRows(heroInteractImg, 1, 4, {
          makeFlash: true,
          cellInset: 3,
        }).flat();
      }
      await yieldToMain();
      if (ghostsExtImg) {
        const rows = sliceSheetByRows(ghostsExtImg, 2, 4, { cellInset: 3 });
        cachedPack.motherExt = rows[0] ?? [];
        cachedPack.loveExt = rows[1] ?? [];
      }
      await yieldToMain();
      // Load high-frame-count fluid animation sheets in parallel right after critical pack
      const [
        heroFluidJumpIdleImg,
        heroFluidStrideImg,
        heroFluidInteractImg,
        motherFluidImg,
        loveFluidImg,
        loveExprFluidImg,
      ] = await Promise.all([
        loadImage(SPRITE_SHEET_URLS.heroFluidJumpIdle),
        loadImage(SPRITE_SHEET_URLS.heroFluidStride),
        loadImage(SPRITE_SHEET_URLS.heroFluidInteract),
        loadImage(SPRITE_SHEET_URLS.motherFluid),
        loadImage(SPRITE_SHEET_URLS.loveFluid),
        loadImage(SPRITE_SHEET_URLS.loveExprFluid),
      ]);
      if (!cachedPack) return;
      if (heroFluidJumpIdleImg) {
        const rows = sliceSheetByRows(heroFluidJumpIdleImg, 2, 4, { strictGrid: true, makeFlash: true, cellInset: 3 });
        cachedPack.heroIdleFluid = rows[0] ?? [];
        cachedPack.heroJumpFluid = rows[1] ?? [];
      }
      await yieldToMain();
      if (heroFluidStrideImg) {
        const rows = sliceSheetByRows(heroFluidStrideImg, 2, 4, { strictGrid: true, makeFlash: true, cellInset: 3 });
        cachedPack.heroWalkFluid = rows[0] ?? [];
        cachedPack.heroRunFluid = rows[1] ?? [];
      }
      await yieldToMain();
      if (heroFluidInteractImg) {
        cachedPack.heroInteractFluid = sliceSheetByRows(heroFluidInteractImg, 2, 4, {
          strictGrid: true,
          makeFlash: true,
          cellInset: 3,
        }).flat();
      }
      await yieldToMain();
      if (motherFluidImg) {
        cachedPack.motherFluid = sliceSheetByRows(motherFluidImg, 2, 4, { strictGrid: true, cellInset: 3 }).flat();
      }
      await yieldToMain();
      if (loveFluidImg) {
        cachedPack.loveFluid = sliceSheetByRows(loveFluidImg, 2, 4, { strictGrid: true, cellInset: 3 }).flat();
      }
      await yieldToMain();
      if (loveExprFluidImg) {
        cachedPack.loveExprFluid = sliceSheetByRows(loveExprFluidImg, 2, 4, { strictGrid: true, cellInset: 3 }).flat();
      }
      await yieldToMain();
      if (weaponIconsImg) {
        const frames = sliceSheetByRows(weaponIconsImg, 1, 4, { cellInset: 3 }).flat();
        cachedPack.weaponIcons = frames;
        const ids: Array<'ashen_blade' | 'mirror_shard' | 'bell_hammer' | 'lantern_scythe'> = [
          'ashen_blade',
          'mirror_shard',
          'bell_hammer',
          'lantern_scythe',
        ];
        ids.forEach((id, i) => {
          const f = frames[i];
          if (f && f.w > 4 && cachedPack) {
            try {
              cachedPack.weaponIconUrls[id] = f.canvas.toDataURL('image/png');
            } catch {
              // ignore tainted canvas errors
            }
          }
        });
      }
      await yieldToMain();
      if (worldObstaclesImg) {
        cachedPack.worldObstacles = sliceSheetByRows(worldObstaclesImg, 2, 4, { cellInset: 3 }).flat();
      }
      await yieldToMain();
      if (storyCollectiblesImg) {
        const rows = sliceSheetByRows(storyCollectiblesImg, 2, 4, { cellInset: 3 });
        cachedPack.collectiblesFrameA = rows[0] ?? [];
        cachedPack.collectiblesFrameB = rows[1] ?? [];
      }
      if (storyFlashImg) {
        const frames = sliceSheetByRows(storyFlashImg, 1, 4, { strictGrid: true, cellInset: 3 }).flat();
        cachedPack.storyFlash = frames;
        cachedPack.storyFlashUrls = frames.map((f) => {
          if (f.w <= 4) return '';
          try {
            return f.canvas.toDataURL('image/png');
          } catch {
            return '';
          }
        });
      }
      await yieldToMain();
      if (fireTorchImg) {
        cachedPack.fireFrames = sliceSheetByRows(fireTorchImg, 2, 4, {
          stripGridLines: true,
          strictGrid: true,
          cellInset: 6,
        }).flat();
      }
      if (torchAnimatedImg) {
        cachedPack.torchFrames = sliceSheetByRows(torchAnimatedImg, 2, 4, {
          stripGridLines: true,
          strictGrid: true,
          keepCellBounds: true,
          cellInset: 6,
        }).flat();
      }
      if (leverAnimatedImg) {
        cachedPack.leverFrames = sliceSheetByRows(leverAnimatedImg, 2, 4, {
          stripGridLines: true,
          strictGrid: true,
          keepCellBounds: true,
          cellInset: 6,
        }).flat();
      }
      if (slashVfxImg) {
        cachedPack.slashVfx = sliceSheetByRows(slashVfxImg, 2, 4, {
          stripGridLines: true,
          strictGrid: true,
          cellInset: 6,
        }).flat();
      }
      notifyListeners();

      // ===== PHASE 3: ENEMIES, BOSSES, VFX =====
      const [
        enemyVfxImg,
        enemiesOneImg,
        enemiesTwoImg,
        enemiesMotionImg,
        denialGreedImg,
        greedAttacksImg,
        envyApathyImg,
        apathyAttacksImg,
        wrathImg,
        despairImg,
        bossesExtraImg,
        letterBgImg,
      ] = await Promise.all([
        loadImage(SPRITE_SHEET_URLS.enemyVfx),
        loadImage(SPRITE_SHEET_URLS.enemiesOne),
        loadImage(SPRITE_SHEET_URLS.enemiesTwo),
        loadImage(SPRITE_SHEET_URLS.enemiesMotion),
        loadImage(SPRITE_SHEET_URLS.denialGreed),
        loadImage(SPRITE_SHEET_URLS.greedAttacks),
        loadImage(SPRITE_SHEET_URLS.envyApathy),
        loadImage(SPRITE_SHEET_URLS.apathyAttacks),
        loadImage(SPRITE_SHEET_URLS.wrath),
        loadImage(SPRITE_SHEET_URLS.despair),
        loadImage(SPRITE_SHEET_URLS.bossesExtra),
        loadImage(SPRITE_SHEET_URLS.letterBg),
      ]);
      if (!cachedPack) return;

      if (enemyVfxImg) {
        cachedPack.enemyVfx = sliceSheetByRows(enemyVfxImg, 2, 4, { cellInset: 2 }).flat();
      }
      await yieldToMain();
      if (enemiesOneImg) {
        const rows = sliceSheetByRows(enemiesOneImg, 3, 4, { makeFlash: true });
        cachedPack.watcher = rows[0] ?? [];
        cachedPack.charger = [...(rows[1] ?? []), ...(rows[2] ?? [])];
      }
      await yieldToMain();
      if (enemiesTwoImg) {
        const rows = sliceSheetByRows(enemiesTwoImg, 2, 4, { makeFlash: true });
        if (rows[0]) {
          cachedPack.fleer = rows[0].slice(0, 2);
          cachedPack.spitter = rows[0].slice(2, 4);
        }
        cachedPack.sentinel = rows[1] ?? [];
      }
      await yieldToMain();
      if (enemiesMotionImg) {
        cachedPack.enemiesMotion = sliceSheetByRows(enemiesMotionImg, 2, 4, {
          makeFlash: true,
          cellInset: 3,
        }).flat();
      }
      await yieldToMain();
      if (denialGreedImg) {
        const rows = sliceSheetByRows(denialGreedImg, 2, 4, { makeFlash: true });
        cachedPack.denial = rows[0] ?? [];
        cachedPack.greed = rows[1] ?? [];
      }
      await yieldToMain();
      if (greedAttacksImg) {
        cachedPack.greedAttacks = sliceSheetByRows(greedAttacksImg, 1, 4, {
          makeFlash: true,
          cellInset: 3,
        }).flat();
      }
      await yieldToMain();
      if (envyApathyImg) {
        const rows = sliceSheetByRows(envyApathyImg, 2, 4, { makeFlash: true });
        cachedPack.envy = rows[0] ?? [];
        cachedPack.apathy = rows[1] ?? [];
      }
      await yieldToMain();
      if (apathyAttacksImg) {
        cachedPack.apathyAttacks = sliceSheetByRows(apathyAttacksImg, 2, 4, {
          makeFlash: true,
          cellInset: 3,
        }).flat();
      }
      await yieldToMain();
      if (wrathImg) {
        cachedPack.wrath = sliceSheetByRows(wrathImg, 2, 3, { makeFlash: true }).flat();
      }
      if (despairImg) {
        cachedPack.despair = sliceSheetByRows(despairImg, 1, 4, { makeFlash: true }).flat();
      }
      if (bossesExtraImg) {
        cachedPack.bossesExtra = sliceSheetByRows(bossesExtraImg, 2, 4, {
          makeFlash: true,
          cellInset: 3,
        }).flat();
      }
      if (letterBgImg) {
        cachedPack.letterBgImage = letterBgImg;
      }

      // Load NO FORGIVENESS secret chapter sprite sheets & atmospheric backdrops
      const [
        nfCharImg,
        nfCastImg,
        nfBossImg,
        nfEnemyImg,
        nfStalkersImg,
        nfHeavyImg,
        nfBossWardensImg,
        nfBossSovereignsImg,
        nfBgHospImg,
        nfBgCathImg,
      ] = await Promise.all([
        loadImage(SPRITE_SHEET_URLS.nfCharacters),
        loadImage(SPRITE_SHEET_URLS.nfCastAnim),
        loadImage(SPRITE_SHEET_URLS.nfBosses),
        loadImage(SPRITE_SHEET_URLS.nfEnemies),
        loadImage(SPRITE_SHEET_URLS.nfEnemiesStalkers),
        loadImage(SPRITE_SHEET_URLS.nfEnemiesHeavy),
        loadImage(SPRITE_SHEET_URLS.nfBossesWardens),
        loadImage(SPRITE_SHEET_URLS.nfBossesSovereigns),
        loadImage(SPRITE_SHEET_URLS.nfBgHospital),
        loadImage(SPRITE_SHEET_URLS.nfBgCathedral),
      ]);
      if (cachedPack) {
        if (nfCharImg) {
          cachedPack.nfCharacters = sliceSheetByRows(nfCharImg, 2, 4, {
            strictGrid: true,
            makeFlash: true,
            cellInset: 3,
          }).flat();
        }
        await yieldToMain();
        if (nfCastImg) {
          cachedPack.nfCastAnim = sliceSheetByRows(nfCastImg, 2, 4, {
            strictGrid: true,
            makeFlash: false,
            cellInset: 3,
          }).flat();
        }
        await yieldToMain();
        if (nfBossImg) {
          cachedPack.nfBosses = sliceSheetByRows(nfBossImg, 2, 4, {
            strictGrid: true,
            makeFlash: true,
            cellInset: 3,
          }).flat();
        }
        await yieldToMain();
        if (nfEnemyImg) {
          cachedPack.nfEnemies = sliceSheetByRows(nfEnemyImg, 2, 4, {
            strictGrid: true,
            makeFlash: true,
            cellInset: 3,
          }).flat();
        }
        if (nfStalkersImg) {
          cachedPack.nfEnemiesStalkers = slicePngSheet(nfStalkersImg, 2, 4, true);
        }
        if (nfHeavyImg) {
          cachedPack.nfEnemiesHeavy = slicePngSheet(nfHeavyImg, 2, 4, true);
        }
        if (nfBossWardensImg) {
          cachedPack.nfBossesWardens = slicePngSheet(nfBossWardensImg, 2, 4, true);
        }
        if (nfBossSovereignsImg) {
          cachedPack.nfBossesSovereigns = slicePngSheet(nfBossSovereignsImg, 2, 4, true);
        }
        if (nfBgHospImg) cachedPack.nfBgHospital = nfBgHospImg;
        if (nfBgCathImg) cachedPack.nfBgCathedral = nfBgCathImg;
      }

      cachedPack.ready = true;
      notifyListeners();
    })();
  }

  return cachedPack;
}

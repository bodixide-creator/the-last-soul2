import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  CAMPAIGN_AREA_ORDER,
  CHAPTER_LIST,
  evaluateAchievements,
  getUnlockedChapterIds,
} from './systems/achievements';
import { ALL_CHESTS } from './systems/chests';
import { BESTIARY_ENTRIES } from './systems/bestiary';
import { UI_STRINGS } from './localization';
import type { SaveSlotData } from './types';
import type { WayBackProgress } from './wayBack/data';

const DIALECT_TOKENS = [
  'إيه',
  'ايه',
  'ده',
  'دي',
  'مش',
  'عاوز',
  'عشان',
  'ازيك',
  'إزيك',
  'بتاع',
  'كدا',
];

function makeSave(overrides: Partial<SaveSlotData> = {}): SaveSlotData {
  return {
    slot: 1,
    areaId: 'prologue',
    checkpointX: 120,
    checkpointY: 400,
    hp: 100,
    maxHp: 100,
    soul: 50,
    maxSoul: 100,
    playtimeSeconds: 120,
    progressPercent: 10,
    defeatedBosses: [],
    collectedMemories: [],
    triggeredEvents: [],
    openedChests: [],
    encounteredEnemies: [],
    defeatedEnemyCounts: {},
    savedAt: '2026-01-01T00:00:00.000Z',
    thumbnail: '',
    version: 1,
    ...overrides,
  };
}

test('getUnlockedChapterIds unlocks prologue by default and scales with furthest save', () => {
  const empty = getUnlockedChapterIds([null, null, null]);
  assert.deepEqual(Array.from(empty), ['prologue']);

  const mid = getUnlockedChapterIds([
    makeSave({ areaId: 'woods' }),
    makeSave({ slot: 2, areaId: 'fortress' }),
    null,
  ]);
  for (const id of ['prologue', 'woods', 'city', 'station', 'valley', 'swamp', 'fortress'] as const) {
    assert.ok(mid.has(id), `expected ${id} to be unlocked`);
  }
  assert.ok(!mid.has('rooftop'));
  assert.ok(!mid.has('void'));

  const complete = getUnlockedChapterIds([makeSave({ areaId: 'ending' })]);
  assert.equal(complete.size, CHAPTER_LIST.length);
  for (const ch of CHAPTER_LIST) {
    assert.ok(complete.has(ch.areaId));
    assert.ok(CAMPAIGN_AREA_ORDER.includes(ch.areaId));
  }
});

test('evaluateAchievements reports 10 bilingual milestones accurately from empty to complete', () => {
  const emptyWB: WayBackProgress = { collectedKeepsakes: [], completedStages: [] };
  const emptyAch = evaluateAchievements([null, null, null], emptyWB);
  assert.equal(emptyAch.length, 10);
  const ids = new Set(emptyAch.map((a) => a.id));
  assert.equal(ids.size, 10);
  assert.equal(emptyAch.filter((a) => a.unlocked).length, 0);

  // Clean MSA Arabic check across achievements, chapters, and new UI strings
  const arTexts = [
    ...emptyAch.flatMap((a) => [a.titleAr, a.descAr]),
    ...CHAPTER_LIST.flatMap((c) => [c.titleAr, c.conceptAr]),
    UI_STRINGS.ar.chaptersTitle,
    UI_STRINGS.ar.achievementsTitle,
    UI_STRINGS.ar.jukeboxTitle,
    UI_STRINGS.ar.chestsLabel,
    UI_STRINGS.ar.bestiaryLabel,
    UI_STRINGS.ar.replayLabel,
    UI_STRINGS.ar.lockedLabel,
    UI_STRINGS.ar.nowPlayingLabel,
  ];
  for (const text of arTexts) {
    for (const token of DIALECT_TOKENS) {
      assert.ok(
        !new RegExp(`(^|\\s)${token}(\\s|[.!؟،:]|$)`).test(text),
        `Found dialect token "${token}" in "${text}"`
      );
    }
  }

  // Full completion across saves + Way Back
  const fullSave = makeSave({
    areaId: 'ending',
    defeatedBosses: ['denial', 'greed', 'envy', 'apathy', 'wrath', 'despair'],
    openedChests: ALL_CHESTS.map((c) => c.id),
    encounteredEnemies: BESTIARY_ENTRIES.map((e) => e.id),
  });
  const fullWB: WayBackProgress = {
    collectedKeepsakes: ['k1', 'k2', 'k3', 'k4', 'k5', 'k6'],
    completedStages: ['cafe', 'bridge'],
  };
  const fullAch = evaluateAchievements([fullSave, null, null], fullWB);
  assert.equal(fullAch.filter((a) => a.unlocked).length, 10);
});

test('t13 UI & engine wiring covers Stage Bar, JourneyModal, Jukebox, MobileControls, and Save Slot counters', () => {
  const root = process.cwd();
  const read = (rel: string) => fs.readFileSync(path.join(root, rel), 'utf8');

  const gameHud = read('src/components/GameHud.tsx');
  assert.match(gameHud, /data-testid="stage-map-bar"/);
  assert.match(gameHud, /hud\.stageMap/);
  assert.match(gameHud, /dir="ltr"/);

  const overlays = read('src/components/Overlays.tsx');
  assert.match(overlays, /testId:\s*'journey-menu-btn'/);
  assert.match(overlays, /onOpenJourney/);
  assert.match(overlays, /openedChests/);
  assert.match(overlays, /encounteredEnemies/);

  const journey = read('src/components/JourneyModal.tsx');
  assert.match(journey, /data-testid="journey-tab-chapters"/);
  assert.match(journey, /data-testid="journey-tab-achievements"/);

  const wayBack = read('src/components/WayBackView.tsx');
  assert.match(wayBack, /<MobileControls/);

  const museum = read('src/components/MemoryMuseum2D.tsx');
  assert.match(museum, /<MobileControls/);
  assert.match(museum, /data-testid="museum-jukebox-btn"/);
  assert.match(museum, /data-testid="museum-jukebox-panel"/);

  const app = read('src/App.tsx');
  assert.match(app, /JourneyModal/);
  assert.match(app, /setExternalMusicTheme/);

  const engine = read('src/game/engine.ts');
  assert.match(engine, /public startChapter\(/);
  assert.match(engine, /stageMap:/);
});

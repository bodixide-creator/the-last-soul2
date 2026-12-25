import assert from 'node:assert/strict';
import test from 'node:test';
import { SOUNDTRACK_SCORES } from './soundtrack';
import {
  AREA_MUSIC_MAP,
  MUSIC_METADATA,
  computeThemeLoopSeconds,
  selectBossMusicTheme,
} from './systems/musicMeta';

test('T11: way_back and memory_museum themes exist with exact track step lengths', () => {
  for (const id of ['way_back', 'memory_museum'] as const) {
    const score = SOUNDTRACK_SCORES[id];
    assert.ok(score, `missing SOUNDTRACK_SCORES.${id}`);
    assert.ok(score.tracks.length >= 2, `${id} should have multiple layered voices`);
    for (const track of score.tracks) {
      assert.equal(
        track.steps.length,
        score.steps,
        `${id}.${track.instrument} step count (${track.steps.length}) !== ${score.steps}`
      );
    }
    const loopSec = computeThemeLoopSeconds(score);
    assert.ok(Number.isFinite(loopSec) && loopSec > 8, `${id} loop duration should be positive`);
  }
});

test('T11: selectBossMusicTheme escalates cleanly from phase 2 onward', () => {
  assert.equal(selectBossMusicTheme(1), 'boss');
  assert.equal(selectBossMusicTheme(2), 'boss_intense');
  assert.equal(selectBossMusicTheme(4), 'boss_intense');
});

test('T11: MUSIC_METADATA covers every campaign area plus way_back and memory_museum', () => {
  for (const themeId of Object.values(AREA_MUSIC_MAP)) {
    assert.ok(MUSIC_METADATA[themeId], `missing MUSIC_METADATA entry for ${themeId}`);
    assert.ok(SOUNDTRACK_SCORES[themeId], `missing SOUNDTRACK_SCORES entry for ${themeId}`);
  }
  assert.ok(MUSIC_METADATA.way_back);
  assert.ok(MUSIC_METADATA.memory_museum);
  assert.ok(MUSIC_METADATA.boss);
  assert.ok(MUSIC_METADATA.boss_intense);
});

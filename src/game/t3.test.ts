import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CUTSCENES } from './cutscenes';
import { AREAS } from './levels';
import { DIALOGUES } from './localization';
import {
  STORY_EVENTS_BY_AREA,
  findStoryPropInteraction,
  isSafeZoneTrigger,
  isStoryPropUnlocked,
} from './storyEvents';
import type { AreaId, BossId } from './types';

test('T3: scene_call contains no Chapter 7 crash spoilers (no car road flash or brake SFX)', () => {
  const beats = CUTSCENES.scene_call.beats;
  assert.ok(beats.length >= 5, 'scene_call should remain at least 5 beats');
  for (const [idx, beat] of beats.entries()) {
    assert.ok(
      !beat.backdropFlash || !beat.backdropFlash.includes('car_road'),
      `scene_call beat ${idx} must not flash the crash road backdrop`
    );
    assert.ok(
      !beat.panelSheet || !beat.panelSheet.includes('swamp_road'),
      `scene_call beat ${idx} must not use crash storyboard sheet`
    );
    assert.notEqual(
      beat.soundCue,
      'brake',
      `scene_call beat ${idx} must not play brake screech SFX`
    );
    assert.ok(
      !beat.en.toLowerCase().includes('headlights'),
      `scene_call beat ${idx} must not spoil oncoming headlights`
    );
    assert.ok(
      !beat.en.toLowerCase().includes('wipers'),
      `scene_call beat ${idx} must not spoil rushing wipers`
    );
  }
});

test('T3: scene_dawn friend message uses clean Modern Standard Arabic (no Egyptian dialect)', () => {
  const msgBeat = CUTSCENES.scene_dawn.beats.find((b) => Boolean(b.phoneMessage));
  assert.ok(msgBeat?.phoneMessage, 'scene_dawn must contain phoneMessage');
  const combined = `${msgBeat.phoneMessage.msgAr} ${msgBeat.phoneMessage.replyAr}`;
  for (const slang of ['عامل إيه', 'النهارده', 'كويس', 'يلا', 'مختفٍ من زمان']) {
    assert.ok(!combined.includes(slang), `Found colloquial Arabic "${slang}" in scene_dawn phoneMessage`);
  }
  assert.ok(combined.includes('كيف حالك'));
  assert.ok(combined.includes('لنلتقِ'));
});

test('T3: mem_city_2 no longer reveals Karim prematurely before mother_city', () => {
  const mem = AREAS.city.memories.find((m) => m.id === 'mem_city_2');
  assert.ok(mem, 'mem_city_2 must exist');
  assert.ok(!mem.textEn.toLowerCase().includes('karim'));
  assert.ok(!mem.textAr.includes('كريم'));
  // Canonical reveal remains in mother_city
  assert.ok(DIALOGUES.mother_city.some((l) => l.en.includes('Karim') && l.ar.includes('كريم')));
});

test('T3: single-reveal de-duplication holds across station, valley, and swamp', () => {
  const stationText = DIALOGUES.love_station.map((l) => l.en.toLowerCase()).join(' ');
  assert.ok(!stationText.includes('five more minutes'));
  const valleyText = DIALOGUES.love_valley.map((l) => l.en.toLowerCase()).join(' ');
  assert.ok(!valleyText.includes('torn or deleted'));
  const swampText = DIALOGUES.love_swamp.map((l) => l.en.toLowerCase()).join(' ');
  assert.ok(!swampText.includes('hospital room'));
  assert.ok(!swampText.includes('voicemail'));
});

test('T3: every story prop sits squarely on a real solid platform in its area', () => {
  let count = 0;
  for (const [areaId, props] of Object.entries(STORY_EVENTS_BY_AREA) as [AreaId, typeof STORY_EVENTS_BY_AREA[AreaId]][]) {
    const area = AREAS[areaId];
    for (const sp of props) {
      count++;
      const onPlat = area.platforms.some(
        (pl) => sp.x >= pl.x + 12 && sp.x <= pl.x + pl.w - 12 && Math.abs(pl.y - sp.y) <= 2
      );
      assert.ok(onPlat, `Story prop ${areaId}/${sp.id} (${sp.x},${sp.y}) is not squarely on solid ground`);
      assert.ok(sp.labelEn.trim() && sp.labelAr.trim(), `Missing bilingual label on ${sp.id}`);
    }
  }
  assert.ok(count >= 12);
});

test('T3: trig_scene_truth stays locked until wrath boss is defeated', () => {
  const truth = STORY_EVENTS_BY_AREA.fortress.find((p) => p.eventId === 'trig_scene_truth');
  assert.ok(truth);
  assert.equal(truth.triggerType, 'bossDefeated');
  assert.equal(truth.bossId, 'wrath');

  const none = new Set<BossId>();
  const wrathDone = new Set<BossId>(['wrath']);
  const triggered = new Set<string>();
  const nearPlayer = { x: truth.x - 16, y: truth.y - 46, w: 32, h: 46 };

  assert.equal(isStoryPropUnlocked(truth, none), false);
  assert.equal(findStoryPropInteraction(STORY_EVENTS_BY_AREA.fortress, triggered, none, nearPlayer), null);

  assert.equal(isStoryPropUnlocked(truth, wrathDone), true);
  assert.equal(findStoryPropInteraction(STORY_EVENTS_BY_AREA.fortress, triggered, wrathDone, nearPlayer)?.id, truth.id);

  triggered.add(truth.eventId);
  assert.equal(findStoryPropInteraction(STORY_EVENTS_BY_AREA.fortress, triggered, wrathDone, nearPlayer), null);
});

test('T3: isSafeZoneTrigger rejects mid-jump, combat, hurt, boss fights, and nearby threats', () => {
  const safeBase = {
    onGround: true,
    attackTimer: 0,
    dashTimer: 0,
    hurtTimer: 0,
    bossActive: false,
    playerCenterX: 600,
    enemyXs: [],
    hazardXs: [],
  };
  assert.equal(isSafeZoneTrigger(safeBase), true);
  assert.equal(isSafeZoneTrigger({ ...safeBase, onGround: false }), false);
  assert.equal(isSafeZoneTrigger({ ...safeBase, attackTimer: 0.12 }), false);
  assert.equal(isSafeZoneTrigger({ ...safeBase, dashTimer: 0.1 }), false);
  assert.equal(isSafeZoneTrigger({ ...safeBase, hurtTimer: 0.2 }), false);
  assert.equal(isSafeZoneTrigger({ ...safeBase, bossActive: true }), false);
  assert.equal(isSafeZoneTrigger({ ...safeBase, enemyXs: [820] }), false);
  assert.equal(isSafeZoneTrigger({ ...safeBase, enemyXs: [1200] }), true);
  assert.equal(isSafeZoneTrigger({ ...safeBase, hazardXs: [680] }), false);
  assert.equal(isSafeZoneTrigger({ ...safeBase, hazardXs: [900] }), true);
});

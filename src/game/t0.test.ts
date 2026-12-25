import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import {
  BOSS_DAMAGE_TABLE,
  ENEMY_PROFILES,
  getAreaEnemyDamage,
  getBossDamage,
  getSoulDropCount,
} from './enemyData';
import { ALL_MEMORIES, AREAS, BACKDROP_PATHS, GROUND_Y, TOTAL_MEMORIES_COUNT } from './levels';
import * as physics from './physics';
import type { AreaId, EnemyKind } from './types';

test('T0: baked AREAS contains all 10 stages with static coordinates and no runtime mutation', () => {
  const expectedAreas: AreaId[] = [
    'prologue',
    'woods',
    'city',
    'station',
    'valley',
    'swamp',
    'fortress',
    'rooftop',
    'void',
    'ending',
  ];
  assert.deepEqual(Object.keys(AREAS), expectedAreas);
  assert.equal(GROUND_Y, 520);
  assert.equal(TOTAL_MEMORIES_COUNT, 24);
  assert.equal(ALL_MEMORIES.length, 24);

  const expectedWidths: Record<AreaId, number> = {
    prologue: 1280,
    woods: 7480,
    city: 7030,
    station: 4590,
    valley: 7080,
    swamp: 7130,
    fortress: 7540,
    rooftop: 3400,
    void: 4920,
    ending: 1400,
  };
  for (const id of expectedAreas) {
    assert.equal(AREAS[id].width, expectedWidths[id], `Width mismatch for ${id}`);
    assert.ok(AREAS[id].platforms.length >= 1, `Missing platforms for ${id}`);
  }

  // Spot-check baked trap corridor marker props (created by the removed mutator)
  const woodsMarkers = AREAS.woods.props.filter((p) => p.id.endsWith('_marker'));
  const cityMarkers = AREAS.city.props.filter((p) => p.id.endsWith('_marker'));
  const stationMarkers = AREAS.station.props.filter((p) => p.id.endsWith('_marker'));
  const fortressMarkers = AREAS.fortress.props.filter((p) => p.id.endsWith('_marker'));
  assert.equal(woodsMarkers.length, 3);
  assert.equal(cityMarkers.length, 4);
  assert.equal(stationMarkers.length, 3);
  assert.ok(stationMarkers.every((p) => p.kind === 'lantern'));
  assert.equal(fortressMarkers.length, 5);
  assert.equal(AREAS.void.props.filter((p) => p.id.endsWith('_marker')).length, 0);

  // Confirm levels.ts no longer contains the runtime widening mutator
  const levelsSrc = fs.readFileSync(path.join(process.cwd(), 'src/game/levels.ts'), 'utf8');
  assert.ok(!levelsSrc.includes('applyStageWideningAndCorridors'));
});

test('T0: ENEMY_PROFILES and BOSS_DAMAGE_TABLE preserve exact original combat stats', () => {
  const kinds: EnemyKind[] = ['watcher', 'fleer', 'charger', 'spitter', 'sentinel'];
  assert.deepEqual(Object.keys(ENEMY_PROFILES), kinds);

  assert.equal(ENEMY_PROFILES.watcher.maxHp, 62);
  assert.equal(ENEMY_PROFILES.watcher.w, 24);
  assert.equal(ENEMY_PROFILES.watcher.h, 56);
  assert.equal(ENEMY_PROFILES.fleer.maxHp, 28);
  assert.equal(ENEMY_PROFILES.charger.maxHp, 56);
  assert.equal(ENEMY_PROFILES.charger.lungeSpeed, 320);
  assert.equal(ENEMY_PROFILES.spitter.maxHp, 50);
  assert.equal(ENEMY_PROFILES.spitter.projectileSpeed, 230);
  assert.equal(ENEMY_PROFILES.sentinel.maxHp, 90);
  assert.equal(ENEMY_PROFILES.sentinel.soulDrops, 4);

  // Physics re-exports must match enemyData exactly
  assert.strictEqual(physics.BOSS_DAMAGE_TABLE, BOSS_DAMAGE_TABLE);
  assert.strictEqual(physics.getBossDamage, getBossDamage);
  assert.strictEqual(physics.getAreaEnemyDamage, getAreaEnemyDamage);
  assert.strictEqual(physics.getSoulDropCount, getSoulDropCount);

  assert.equal(getSoulDropCount('boss'), 10);
  assert.equal(getSoulDropCount('sentinel'), 4);
  assert.equal(getAreaEnemyDamage('watcher', 1), 12);
  assert.equal(getAreaEnemyDamage('sentinel', 6), Math.round(18 + 5 * 2.5));
  assert.equal(getBossDamage('denial', 'melee', 1), 16);
  assert.equal(getBossDamage('despair', 'heavy', 4), Math.round(45 * 1.18));
});

test('T0: all BACKDROP_PATHS image assets exist on disk', () => {
  for (const [key, url] of Object.entries(BACKDROP_PATHS)) {
    if (!url) continue;
    const rel = url.replace(/^\//, '');
    assert.ok(fs.existsSync(path.join(process.cwd(), rel)), `Missing backdrop ${key}: ${rel}`);
  }
});

test('T0: engine never hardcodes saveToSlot(0) and guards autosaves during load', () => {
  const engineSrc = fs.readFileSync(path.join(process.cwd(), 'src/game/engine.ts'), 'utf8');
  assert.ok(!/saveToSlot\(\s*0\b/.test(engineSrc), 'Found hardcoded saveToSlot(0)');
  assert.ok(engineSrc.includes('private activeSlot = 0;'));
  assert.ok(engineSrc.includes('private isLoadingSave = false;'));
  assert.ok(engineSrc.includes('if (this.isLoadingSave) return false;'));
  assert.ok(engineSrc.includes('this.saveToSlot(this.activeSlot, false)'));
});

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { UI_STRINGS } from './localization';
import type { SaveSlotData } from './types';
import { MUSEUM_EXHIBITS, getMasteredExhibitIds } from './wayBack/museumData';

function makeSave(overrides: Partial<SaveSlotData>): SaveSlotData {
  return {
    slot: 0,
    areaId: 'prologue',
    checkpointX: 120,
    checkpointY: 480,
    hp: 100,
    maxHp: 100,
    soul: 50,
    maxSoul: 100,
    playtimeSeconds: 120,
    progressPercent: 10,
    defeatedBosses: [],
    collectedMemories: [],
    triggeredEvents: [],
    savedAt: '2026-12-24T00:00:00Z',
    thumbnail: '',
    version: 2,
    ...overrides,
  };
}

test('T12 polish: getMasteredExhibitIds accurately tracks campaign progress across save slots', () => {
  assert.equal(getMasteredExhibitIds([null, null, null]).size, 0);

  const mid = getMasteredExhibitIds([makeSave({ areaId: 'woods' }), null, null]);
  assert.equal(mid.has('ex_mother'), true);
  assert.equal(mid.has('ex_city'), false);

  const bossOnly = getMasteredExhibitIds([
    makeSave({ areaId: 'city', defeatedBosses: ['wrath'] }),
  ]);
  assert.equal(bossOnly.has('ex_fortress'), true);
  assert.equal(bossOnly.has('ex_morning'), false);

  const complete = getMasteredExhibitIds([makeSave({ areaId: 'ending' })]);
  assert.equal(complete.size, MUSEUM_EXHIBITS.length);
});

test('T12 polish: live audio, chest lore popup, Bestiary sprites, and mobile polish are wired', () => {
  const app = fs.readFileSync(path.resolve('src/App.tsx'), 'utf8');
  const engine = fs.readFileSync(path.resolve('src/game/engine.ts'), 'utf8');
  const hud = fs.readFileSync(path.resolve('src/components/GameHud.tsx'), 'utf8');
  const bag = fs.readFileSync(path.resolve('src/components/BagModal.tsx'), 'utf8');
  const mobile = fs.readFileSync(path.resolve('src/components/MobileControls.tsx'), 'utf8');

  assert.ok(app.includes("setExternalMusicTheme('way_back'"));
  assert.ok(app.includes("setExternalMusicTheme('memory_museum'"));
  assert.ok(engine.includes('public setExternalMusicTheme'));
  assert.ok(engine.includes('spawnFloatingDamage'));
  assert.ok(engine.includes('recordBestiaryEncounter'));
  assert.ok(!hud.includes('chest-lore-popup'));
  assert.ok(bag.includes('BestiarySprite'));
  assert.ok(mobile.includes('hapticTap'));
  assert.ok(mobile.includes('active:scale-95'));
  assert.ok(UI_STRINGS.ar.bestiaryUnlockedToast.length > 0);
  assert.ok(UI_STRINGS.ar.museumMasteredBadge.length > 0);
});

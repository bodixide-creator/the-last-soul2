import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { SOUNDTRACK_SCORES } from './soundtrack';
import { hasCompletedPart1 } from './systems/achievements';
import type { SaveSlotData } from './types';

function readPngDimensions(filePath: string): { width: number; height: number } {
  const buf = fs.readFileSync(filePath);
  assert.equal(buf.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', `${filePath} must be a PNG`);
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  };
}

function makeMockSave(overrides: Partial<SaveSlotData> = {}): SaveSlotData {
  return {
    slot: 0,
    areaId: 'woods',
    checkpointX: 100,
    checkpointY: 400,
    hp: 100,
    maxHp: 100,
    soul: 50,
    maxSoul: 100,
    playtimeSeconds: 120,
    progressPercent: 20,
    defeatedBosses: [],
    collectedMemories: [],
    triggeredEvents: [],
    openedChests: [],
    encounteredEnemies: [],
    soulsCollected: 0,
    savedAt: '2026-12-25T12:00:00Z',
    thumbnail: '',
    version: 2,
    ...overrides,
  };
}

test('T16: repaired hero and new Season 2 monster sprite sheets are 1024x512 RGBA PNGs', () => {
  const sheets = [
    'src/assets/images/hero_v2_locomotion_final.png',
    'src/assets/images/nf_enemies_stalkers.png',
    'src/assets/images/nf_enemies_heavy.png',
  ];
  for (const rel of sheets) {
    const abs = path.resolve(process.cwd(), rel);
    assert.ok(fs.existsSync(abs), `missing sprite sheet: ${rel}`);
    const dims = readPngDimensions(abs);
    assert.equal(dims.width, 1024, `${rel} width must be 1024`);
    assert.equal(dims.height, 512, `${rel} height must be 512`);
  }
});

test('T16: SharedGamepadPoller and UnifiedDialogueBox are wired across all game modes', () => {
  const gamepadConsumers = [
    'src/game/engine.ts',
    'src/game/noForgiveness/engine.ts',
    'src/components/WayBackView.tsx',
    'src/components/MemoryMuseum2D.tsx',
  ];
  for (const rel of gamepadConsumers) {
    const src = fs.readFileSync(path.resolve(process.cwd(), rel), 'utf8');
    assert.ok(src.includes('SharedGamepadPoller'), `${rel} must use SharedGamepadPoller`);
  }

  const dialogueConsumers = [
    'src/components/GameHud.tsx',
    'src/components/WayBackView.tsx',
    'src/components/NoForgivenessView.tsx',
  ];
  for (const rel of dialogueConsumers) {
    const src = fs.readFileSync(path.resolve(process.cwd(), rel), 'utf8');
    assert.ok(src.includes('UnifiedDialogueBox'), `${rel} must render UnifiedDialogueBox`);
  }
});

test('T16: Part II unlock gate reflects Part I completion accurately', () => {
  assert.equal(hasCompletedPart1([null, null, null]), false);
  assert.equal(hasCompletedPart1([makeMockSave({ areaId: 'fortress' }), null, null]), false);
  assert.equal(
    hasCompletedPart1([makeMockSave({ defeatedBosses: ['despair'] }), null, null]),
    true
  );
  assert.equal(hasCompletedPart1([makeMockSave({ areaId: 'ending' }), null, null]), true);
});

test('T16: Judge flash quotes in Season 2 contain no Egyptian slang', () => {
  const src = fs.readFileSync(path.resolve(process.cwd(), 'src/game/noForgiveness/engine.ts'), 'utf8');
  const match = src.match(/JUDGE_FLASH_QUOTES_AR\s*=\s*\[([\s\S]*?)\]/);
  assert.ok(match, 'JUDGE_FLASH_QUOTES_AR must exist');
  const block = match[1];
  for (const bad of ['مكنتش', 'اللي', 'اتكسر', 'بتاع', 'عاوز', 'عشان', 'كدا', 'مش']) {
    assert.ok(!block.includes(bad), `JUDGE_FLASH_QUOTES_AR contains dialect token "${bad}"`);
  }
});

test('T16: Part II and Season 2 soundtrack themes have multi-layered arrangements', () => {
  const themes = [
    'nf_hospital',
    'nf_prison',
    'nf_factory',
    'nf_boss_keeper',
    'nf_boss_judge',
    'way_back',
    'memory_museum',
  ] as const;
  for (const id of themes) {
    const score = SOUNDTRACK_SCORES[id];
    assert.ok(score, `missing soundtrack score: ${id}`);
    const layerCount = score.tracks.length + (score.drums ? 1 : 0);
    assert.ok(layerCount >= 3, `${id} should have at least 3 layers, got ${layerCount}`);
  }
});

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { getPortraitBackgroundStyle, getSpeakerPortraitRef } from './portraits';
import { classifyGamepadId, getInputGlyphs } from './systems/inputGlyphs';

function readPngDimensions(filePath: string): { width: number; height: number } {
  const buf = fs.readFileSync(filePath);
  assert.equal(buf.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', `${filePath} must be PNG`);
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  };
}

test('T17: new Season 2 boss and portrait atlas sheets are 1024x512 PNGs', () => {
  const assets = [
    'src/assets/images/nf_bosses_wardens.png',
    'src/assets/images/nf_bosses_sovereigns.png',
    'src/assets/images/portraits_cast_a.png',
    'src/assets/images/portraits_cast_b.png',
  ];
  for (const rel of assets) {
    const dims = readPngDimensions(path.resolve(process.cwd(), rel));
    assert.equal(dims.width, 1024, `${rel} width must be 1024`);
    assert.equal(dims.height, 512, `${rel} height must be 512`);
  }
});

test('T17: every speaker across Part I, Part II, and Season 2 maps to a valid portrait cell', () => {
  const speakers = [
    'hero',
    'mother',
    'love',
    'denial',
    'greed',
    'envy',
    'apathy',
    'wrath',
    'despair',
    'karim',
    'youssef',
    'kareem',
    'mara',
    'witness',
    'child',
    'keeper',
    'mother_echo',
    'final_judge',
    'abandoned',
    'consequence',
    'last_memory',
    'unknown',
  ];
  for (const id of speakers) {
    const ref = getSpeakerPortraitRef(id);
    assert.ok(ref, `missing portrait ref for speaker "${id}"`);
    assert.ok(ref.col >= 0 && ref.col <= 3, `invalid col for ${id}`);
    assert.ok(ref.row === 0 || ref.row === 1, `invalid row for ${id}`);
    const style = getPortraitBackgroundStyle(ref);
    assert.equal(style.backgroundSize, '400% 200%');
  }
});

test('T17: input glyph classifier accurately identifies PlayStation, Xbox, and Keyboard', () => {
  assert.equal(classifyGamepadId('DualSense Wireless Controller (Vendor: 054c)'), 'ps');
  assert.equal(classifyGamepadId('Sony Interactive Entertainment Wireless Controller'), 'ps');
  assert.equal(classifyGamepadId('Xbox Wireless Controller (XInput)'), 'xbox');
  assert.equal(getInputGlyphs('ps').parry, 'L1');
  assert.equal(getInputGlyphs('xbox').parry, 'LB');
  assert.equal(getInputGlyphs('keyboard').parry, 'Shift');
  assert.equal(getInputGlyphs('ps').interact, '○');
  assert.equal(getInputGlyphs('xbox').interact, 'B');
});

test('T17: boss sheets, parry/counter, dynamic glyphs, and Season 2 Journey tab are wired', () => {
  const nfEngine = fs.readFileSync(path.resolve('src/game/noForgiveness/engine.ts'), 'utf8');
  const nfView = fs.readFileSync(path.resolve('src/components/NoForgivenessView.tsx'), 'utf8');
  const journey = fs.readFileSync(path.resolve('src/components/JourneyModal.tsx'), 'utf8');
  const indexHtml = fs.readFileSync(path.resolve('index.html'), 'utf8');

  assert.ok(nfEngine.includes('nfBossesWardens'));
  assert.ok(nfEngine.includes('nfBossesSovereigns'));
  assert.ok(nfEngine.includes('tryParry'));
  assert.ok(nfEngine.includes('triggerCounterSuccess'));
  assert.ok(nfView.includes('portraitSpeakerId={activeSpeakerId}'));
  assert.ok(nfView.includes('nf-counter-ready-badge'));
  assert.ok(journey.includes('journey-tab-season2'));
  assert.ok(journey.includes('ending-tracker-'));
  assert.ok(journey.includes("id: 'nf_truth'"));
  assert.ok(journey.includes('AudioTapePlayer'));
  assert.ok(!indexHtml.includes('hero_spritesheet_1797883388360.jpg'));
});

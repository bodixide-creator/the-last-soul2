import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { SPRITE_SHEET_URLS } from './spriteImages';

const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

test('T1: all 3 unified character model sheets exist on disk', () => {
  const sheets = [
    'src/assets/images/hero_model_sheet_1798013679129.jpg',
    'src/assets/images/mother_model_sheet_1798013679630.jpg',
    'src/assets/images/love_model_sheet_1798013680377.jpg',
  ];
  for (const rel of sheets) {
    const abs = path.join(process.cwd(), rel);
    assert.ok(fs.existsSync(abs), `Missing model sheet: ${rel}`);
    assert.ok(fs.statSync(abs).size > 20_000, `Model sheet too small: ${rel}`);
  }
});

test('T1: all 5 unified animation sheets are true-alpha RGBA 1024x512 PNGs', () => {
  const urls = [
    SPRITE_SHEET_URLS.heroV2Locomotion,
    SPRITE_SHEET_URLS.heroV2Actions,
    SPRITE_SHEET_URLS.heroV2Interact,
    SPRITE_SHEET_URLS.motherV2,
    SPRITE_SHEET_URLS.loveV2,
  ];
  for (const url of urls) {
    assert.ok(url.endsWith('.png'), `Expected PNG URL: ${url}`);
    const abs = path.join(process.cwd(), url.replace(/^\//, ''));
    assert.ok(fs.existsSync(abs), `Missing PNG sheet: ${url}`);
    const buf = fs.readFileSync(abs);
    assert.deepEqual(buf.subarray(0, 8), PNG_SIG, `Invalid PNG header: ${url}`);
    const w = buf.readUInt32BE(16);
    const h = buf.readUInt32BE(20);
    const bitDepth = buf[24];
    const colorType = buf[25];
    assert.equal(w, 1024, `Width mismatch for ${url}`);
    assert.equal(h, 512, `Height mismatch for ${url}`);
    assert.equal(bitDepth, 8, `Bit depth mismatch for ${url}`);
    assert.equal(colorType, 6, `Expected RGBA (colorType 6) for ${url}`);
  }
});

test('T1: sprites.ts uses V2 sheets in gameplay and preserves classicIdle title hero', () => {
  const src = fs.readFileSync(path.join(process.cwd(), 'src/game/sprites.ts'), 'utf8');
  assert.ok(src.includes('!classicIdle &&'));
  assert.ok(src.includes('pack.heroV2Locomotion'));
  assert.ok(src.includes('pack.heroV2Actions'));
  assert.ok(src.includes('pack.heroV2Interact'));
  assert.ok(src.includes('pack.motherV2'));
  assert.ok(src.includes('pack.loveV2'));
  assert.ok(src.includes('frame = pack.hero[0];'));
});

test('T1: AnimPreviewDev is gated strictly by import.meta.env.DEV', () => {
  const mainSrc = fs.readFileSync(path.join(process.cwd(), 'src/main.tsx'), 'utf8');
  assert.ok(mainSrc.includes('import.meta.env.DEV'));
  assert.ok(mainSrc.includes("preview_anims"));
});

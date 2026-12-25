import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  MUSEUM_EXHIBITS,
  MUSEUM_GALLERY_BG,
  MUSEUM_WIDTH_2D,
} from './wayBack/museumData';

const SLANG_TOKENS = ['إيه', 'ايه', 'ده', 'دي', 'مش', 'عاوز', 'عشان', 'ازيك', 'إزيك', 'بتاع', 'كدا'];

test('T7: 2D Memory Museum uses authentic pixel-art backdrop and 6 real game scene artworks on disk', () => {
  const bgDisk = MUSEUM_GALLERY_BG.replace(/^\//, '');
  assert.ok(fs.existsSync(bgDisk), `Missing gallery background: ${bgDisk}`);
  assert.equal(MUSEUM_EXHIBITS.length, 6);

  const ids = new Set(MUSEUM_EXHIBITS.map((e) => e.id));
  assert.equal(ids.size, 6);

  for (let i = 0; i < MUSEUM_EXHIBITS.length; i++) {
    const ex = MUSEUM_EXHIBITS[i];
    assert.ok(ex.x2d > 150 && ex.x2d < MUSEUM_WIDTH_2D - 150, `${ex.id} x2d out of bounds`);
    if (i > 0) {
      assert.ok(ex.x2d - MUSEUM_EXHIBITS[i - 1].x2d >= 300, 'Exhibits must have comfortable 2D spacing');
    }
    const diskPath = ex.artSrc.replace(/^\//, '');
    assert.ok(fs.existsSync(diskPath), `Missing authentic artwork asset: ${diskPath}`);
    assert.ok(ex.titleEn.trim().length > 0 && ex.titleAr.trim().length > 0);
    assert.ok(ex.subtitleEn.trim().length > 0 && ex.subtitleAr.trim().length > 0);
    assert.ok(ex.textEn.trim().length > 0 && ex.textAr.trim().length > 0);

    for (const ar of [ex.titleAr, ex.subtitleAr, ex.textAr]) {
      const words = ar.replace(/[«»،.…!:—·]/g, ' ').split(/\s+/).filter(Boolean);
      for (const bad of SLANG_TOKENS) {
        assert.ok(!words.includes(bad), `Unexpected slang token "${bad}" in: ${ar}`);
      }
    }
  }
});

test('T7: MemoryMuseum2D reuses unified T1 drawHero & animated torches with zero Three.js dependency', () => {
  const mSrc = fs.readFileSync('src/components/MemoryMuseum2D.tsx', 'utf8');
  assert.match(mSrc, /drawHero\(/);
  assert.match(mSrc, /torchFrames/);
  assert.doesNotMatch(mSrc, /from ['"]three/);

  const appSrc = fs.readFileSync('src/App.tsx', 'utf8');
  assert.match(appSrc, /MemoryMuseum2D/);
  assert.doesNotMatch(appSrc, /MemoryMuseum3D/);

  const pkg = fs.readFileSync('package.json', 'utf8');
  assert.doesNotMatch(pkg, /"three"/);
});

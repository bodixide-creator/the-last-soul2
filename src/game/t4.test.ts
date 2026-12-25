import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { DOOR_THEMES, createDoorTransition, stepDoorTransition } from './doors';
import { AREAS } from './levels';
import type { AreaId } from './types';

function readPngHeader(relPath: string): { width: number; height: number; colorType: number } {
  const buf = fs.readFileSync(path.join(process.cwd(), relPath));
  assert.deepEqual(
    [...buf.subarray(0, 8)],
    [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
    `${relPath} must be a valid PNG`
  );
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
    colorType: buf.readUInt8(25),
  };
}

test('T4: both stage exit doorway PNG sheets exist as 1024x1024 true-alpha RGBA', () => {
  for (const file of [
    'src/assets/images/doors_act1_final.png',
    'src/assets/images/doors_act2_final.png',
  ]) {
    const h = readPngHeader(file);
    assert.equal(h.width, 1024, `${file} width`);
    assert.equal(h.height, 1024, `${file} height`);
    assert.equal(h.colorType, 6, `${file} must be RGBA colorType 6`);
  }
});

test('T4: all 10 areas have unique themed doorway designs mapped to valid sheet cells', () => {
  const ids = Object.keys(AREAS) as AreaId[];
  const usedSheetCells = new Set<string>();
  for (const id of ids) {
    const theme = DOOR_THEMES[id];
    assert.ok(theme, `Missing DOOR_THEMES entry for ${id}`);
    assert.ok(theme.labelEn.trim() && theme.labelAr.trim());
    if (theme.sheet !== 'procedural') {
      const key = `${theme.sheet}:${theme.cellIndex}`;
      assert.ok(!usedSheetCells.has(key), `Duplicate door artwork cell ${key}`);
      usedSheetCells.add(key);
    }
  }
  assert.equal(usedSheetCells.size, 8, 'All 8 generated doorway cells must be uniquely assigned');
});

test('T4: cinematic door transition progresses smoothly opening -> walking -> fading -> done', () => {
  let st = createDoorTransition('city', 7260, 402, 66, 118, 7200, 32);
  assert.equal(st.phase, 'opening');
  assert.equal(st.openProgress, 0);
  assert.equal(st.fadeAlpha, 0);

  let prevOpen = 0;
  let prevFade = 0;
  const phases = new Set<string>([st.phase]);
  for (let i = 0; i < 160; i++) {
    st = stepDoorTransition(st, 0.01);
    phases.add(st.phase);
    assert.ok(st.openProgress >= prevOpen - 1e-6, 'openProgress must not regress');
    assert.ok(st.fadeAlpha >= prevFade - 1e-6, 'fadeAlpha must not regress');
    prevOpen = st.openProgress;
    prevFade = st.fadeAlpha;
    if (st.phase === 'done') break;
  }

  assert.equal(st.phase, 'done');
  assert.equal(st.openProgress, 1);
  assert.equal(st.fadeAlpha, 1);
  assert.ok(phases.has('opening'));
  assert.ok(phases.has('walking'));
  assert.ok(phases.has('fading'));
  assert.equal(Math.round(st.playerX), 7260 + 33 - 16);
});

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { UI_STRINGS } from './localization';

test('T10: gothic .soul-frame CSS exists with reduced-motion handling', () => {
  const css = fs.readFileSync(path.resolve('src/index.css'), 'utf8');
  assert.ok(css.includes('.soul-frame {'), 'missing .soul-frame rule');
  assert.ok(css.includes('.soul-frame-header'), 'missing .soul-frame-header rule');
  assert.ok(css.includes('prefers-reduced-motion: reduce'), 'missing reduced-motion block');
  assert.ok(css.includes('.soul-frame'), 'reduced-motion block should cover .soul-frame');
});

test('T10: ModalShell uses .soul-frame and BagModal exposes the Bestiary tab', () => {
  const overlays = fs.readFileSync(path.resolve('src/components/Overlays.tsx'), 'utf8');
  const bagModal = fs.readFileSync(path.resolve('src/components/BagModal.tsx'), 'utf8');
  assert.ok(overlays.includes('soul-frame'), 'ModalShell should apply soul-frame class');
  assert.ok(overlays.includes('soul-frame-header'), 'ModalShell should apply soul-frame-header');
  assert.ok(bagModal.includes('bag-tab-${t.id}'));
  assert.ok(bagModal.includes("'bestiary'"));
  assert.ok(UI_STRINGS.en.bagBestiaryTab.length > 0);
  assert.ok(UI_STRINGS.ar.bagBestiaryTab.length > 0);
});

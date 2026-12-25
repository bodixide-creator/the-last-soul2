import test from 'node:test';
import assert from 'node:assert/strict';
import {
  WAY_BACK_STAGES,
  WAY_BACK_STORAGE_KEY,
  loadWayBackProgress,
  saveWayBackProgress,
} from './wayBack/data';
import { UI_STRINGS } from './localization';

const SLANG_TOKENS = ['إيه', 'ايه', 'ده', 'دي', 'مش', 'عاوز', 'عشان', 'ازيك', 'إزيك', 'بتاع', 'كدا'];

test('T6: Way Back defines two complete sunlit recovery stages with valid geometry', () => {
  const cafe = WAY_BACK_STAGES.cafe;
  const bridge = WAY_BACK_STAGES.bridge;

  assert.equal(cafe.nextStage, 'bridge');
  assert.equal(bridge.nextStage, 'museum_preview');

  for (const stage of [cafe, bridge]) {
    assert.ok(stage.width >= 2200, `${stage.id} width too small`);
    assert.ok(stage.spawnX > 0 && stage.spawnX < stage.width);
    assert.ok(stage.exitX > stage.spawnX && stage.exitX < stage.width);
    assert.ok(stage.platforms.length >= 3);
    assert.ok(stage.ladders.length >= 2);
    for (const l of stage.ladders) {
      assert.ok(l.topY < l.bottomY, `${stage.id} ladder inverted`);
      assert.ok(l.x > 0 && l.x < stage.width);
    }
    assert.equal(stage.keepsakes.length, 3);
    for (const k of stage.keepsakes) {
      assert.ok(k.x > 0 && k.x < stage.width);
      assert.ok(k.titleEn.trim().length > 0 && k.titleAr.trim().length > 0);
      assert.ok(k.textEn.trim().length > 0 && k.textAr.trim().length > 0);
    }
  }
});

test('T6: keepsake IDs are unique (6 total) and Arabic copy uses clean MSA', () => {
  const allKeepsakes = [...WAY_BACK_STAGES.cafe.keepsakes, ...WAY_BACK_STAGES.bridge.keepsakes];
  const ids = new Set(allKeepsakes.map((k) => k.id));
  assert.equal(ids.size, 6);

  const arTexts: string[] = [
    WAY_BACK_STAGES.cafe.titleAr,
    WAY_BACK_STAGES.cafe.subtitleAr,
    WAY_BACK_STAGES.bridge.titleAr,
    WAY_BACK_STAGES.bridge.subtitleAr,
    UI_STRINGS.ar.wayBack,
    ...allKeepsakes.flatMap((k) => [k.titleAr, k.textAr]),
    ...(WAY_BACK_STAGES.cafe.npc?.lines.map((l) => l.ar) ?? []),
  ];

  for (const txt of arTexts) {
    const words = txt.replace(/[«»،.…!:—]/g, ' ').split(/\s+/).filter(Boolean);
    for (const bad of SLANG_TOKENS) {
      assert.ok(!words.includes(bad), `Unexpected slang token "${bad}" in: ${txt}`);
    }
  }
});

test('T6: Way Back progress helpers handle missing localStorage safely and Title strings exist', () => {
  assert.ok(WAY_BACK_STORAGE_KEY.includes('wayback'));
  const progress = loadWayBackProgress();
  assert.deepEqual(progress, { collectedKeepsakes: [], completedStages: [] });
  assert.doesNotThrow(() => saveWayBackProgress({ collectedKeepsakes: ['wb_cafe_cup'], completedStages: ['cafe'] }));
  assert.equal(UI_STRINGS.en.wayBack, 'The Way Back');
  assert.equal(UI_STRINGS.ar.wayBack, 'طريق العودة');
});

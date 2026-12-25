import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AREAS } from './levels';
import { BIOME_ATMOSPHERE } from './worldAtmosphere';
import type { AreaId } from './types';

test('T5: every campaign area has a distinct 5-layer biome atmosphere spec', () => {
  const areaIds = Object.keys(AREAS) as AreaId[];
  const silhouettes = new Set<string>();
  for (const id of areaIds) {
    const spec = BIOME_ATMOSPHERE[id];
    assert.ok(spec, `Missing BIOME_ATMOSPHERE for ${id}`);
    assert.equal(spec.parallaxSpeeds.length, 5, `${id} must specify 5 parallax layers`);
    for (let i = 1; i < spec.parallaxSpeeds.length; i++) {
      assert.ok(
        spec.parallaxSpeeds[i] >= spec.parallaxSpeeds[i - 1],
        `${id} parallax speeds must be non-decreasing`
      );
    }
    assert.ok(spec.particleCount >= 10 && spec.particleCount <= 30);
    silhouettes.add(spec.silhouetteKind);
  }
  assert.equal(silhouettes.size, 10, 'Each of the 10 stages must have a distinct silhouette kind');
});

test('T5: outdoor stages feature deep foreground parallax (> 1.1x) while prologue stays locked', () => {
  assert.equal(BIOME_ATMOSPHERE.prologue.parallaxSpeeds[2], 1);
  for (const id of ['woods', 'city', 'station', 'valley', 'swamp', 'fortress', 'rooftop', 'void'] as AreaId[]) {
    assert.ok(BIOME_ATMOSPHERE[id].parallaxSpeeds[4] > 1.15, `${id} foreground layer should exceed 1.15x`);
    assert.ok(BIOME_ATMOSPHERE[id].parallaxSpeeds[1] < 0.45, `${id} far silhouette should sit under 0.45x`);
  }
});

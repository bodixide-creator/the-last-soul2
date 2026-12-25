import test from 'node:test';
import assert from 'node:assert/strict';
import { AREAS } from './levels';
import { SOUNDTRACK_SCORES, type MusicThemeId } from './soundtrack';
import {
  SECRET_DIGITS,
  SECRET_PASSWORD,
  SECRET_STAGE_ORDER,
  getCanonicalPasswordFromDigits,
  validateSecretPassword,
} from './noForgiveness/secretCode';
import { NF_STAGES, NF_STAGES_LIST } from './noForgiveness/stages';
import {
  NF_AUDIO_LOGS,
  NF_POST_ENDING_GATE,
  NF_SCENES,
  PSYCH_PROFILES,
} from './noForgiveness/story';

test('8 secret digits form the exact fixed password and lie inside original area bounds', () => {
  assert.equal(SECRET_DIGITS.length, 8);
  assert.equal(getCanonicalPasswordFromDigits(), SECRET_PASSWORD);

  const ids = new Set<string>();
  for (let i = 0; i < SECRET_DIGITS.length; i++) {
    const d = SECRET_DIGITS[i];
    assert.ok(!ids.has(d.id), `duplicate digit id ${d.id}`);
    ids.add(d.id);
    assert.equal(d.orderIndex, i + 1);
    assert.match(d.digit, /^[0-9]$/);

    const area = AREAS[d.areaId];
    assert.ok(area, `digit ${d.id} references unknown area ${d.areaId}`);
    assert.ok(d.x > 0 && d.x < area.width, `digit ${d.id} x=${d.x} out of area width ${area.width}`);
    assert.ok(d.y > 0 && d.y < area.height, `digit ${d.id} y=${d.y} out of area height ${area.height}`);
  }
});

test('validateSecretPassword enforces exact 8-digit sequence', () => {
  assert.equal(validateSecretPassword(SECRET_PASSWORD), true);
  assert.equal(validateSecretPassword('00000000'), false);
  assert.equal(validateSecretPassword('1015072'), false);
  assert.equal(validateSecretPassword('101507249'), false);
  assert.equal(validateSecretPassword('10150725'), false);
  assert.equal(validateSecretPassword('abcdefgh'), false);
});

test('all 8 secret stages are distinct, chained, and have valid boss arenas & reachable platforms', () => {
  assert.equal(NF_STAGES_LIST.length, 8);
  const variants = new Set(NF_STAGES_LIST.map((s) => s.backdropVariant));
  assert.equal(variants.size, 8, 'each secret stage must have a unique environment variant');

  for (let i = 0; i < SECRET_STAGE_ORDER.length; i++) {
    const id = SECRET_STAGE_ORDER[i];
    const stage = NF_STAGES[id];
    assert.ok(stage, `missing stage ${id}`);
    assert.equal(stage.index, i + 1);
    if (i < SECRET_STAGE_ORDER.length - 1) {
      assert.equal(stage.nextStageId, SECRET_STAGE_ORDER[i + 1]);
    } else {
      assert.equal(stage.isFinalStage, true);
    }

    if (stage.boss) {
      assert.ok(
        stage.boss.triggerX >= stage.boss.arenaMinX,
        `${id} boss triggerX must be inside arenaMinX`
      );
      assert.ok(
        stage.boss.spawnX >= stage.boss.arenaMinX && stage.boss.spawnX <= stage.boss.arenaMaxX,
        `${id} boss spawnX must be inside arena bounds`
      );
      if (stage.boss.preSceneId) {
        assert.ok(NF_SCENES[stage.boss.preSceneId], `missing preScene ${stage.boss.preSceneId}`);
      }
      if (stage.boss.postSceneId) {
        assert.ok(NF_SCENES[stage.boss.postSceneId], `missing postScene ${stage.boss.postSceneId}`);
      }
    }

    if (stage.openingSceneId) {
      assert.ok(NF_SCENES[stage.openingSceneId], `missing openingScene ${stage.openingSceneId}`);
    }

    for (const it of stage.interactables) {
      if (it.sceneId) {
        assert.ok(NF_SCENES[it.sceneId], `missing interact scene ${it.sceneId}`);
      }
    }

    // Reachability check: elevated platforms sit comfortably within double jump reach or ladder height
    for (const p of stage.platforms) {
      if (p.gateId || p.bossGate) continue;
      if (p.y < stage.groundY) {
        const rise = stage.groundY - p.y;
        assert.ok(rise <= 185, `${id} platform rise ${rise}px exceeds comfortable double-jump reach`);
      }
    }
  }
});

test('all NO FORGIVENESS scenes, audio logs, and psychological stages have complete bilingual copy', () => {
  const psychOrders = Object.values(PSYCH_PROFILES).map((p) => p.order).sort((a, b) => a - b);
  assert.deepEqual(psychOrders, [1, 2, 3, 4, 5, 6, 7, 8]);
  for (const p of Object.values(PSYCH_PROFILES)) {
    assert.ok(p.captionEn.length > 0 && p.captionAr.length > 0);
  }

  for (const scene of Object.values(NF_SCENES)) {
    assert.ok(scene.lines.length > 0, `scene ${scene.id} must have lines`);
    for (const line of scene.lines) {
      assert.ok(line.en.trim().length > 0, `empty EN line in ${scene.id}`);
      assert.ok(line.ar.trim().length > 0, `empty AR line in ${scene.id}`);
      if (line.choices) {
        for (const c of line.choices) {
          assert.ok(c.en.trim().length > 0 && c.ar.trim().length > 0);
          assert.ok(c.replyEn.trim().length > 0 && c.replyAr.trim().length > 0);
        }
      }
    }
  }

  assert.equal(NF_AUDIO_LOGS.length, 8);
  for (const log of NF_AUDIO_LOGS) {
    assert.ok(NF_STAGES[log.stageId], `log ${log.id} references unknown stage ${log.stageId}`);
    assert.ok(log.transcriptEn.trim().length > 0 && log.transcriptAr.trim().length > 0);
  }

  assert.ok(NF_POST_ENDING_GATE.promptAr.includes('لقد وصلت إلى النهاية'));
  assert.ok(NF_POST_ENDING_GATE.keypadAcceptedAr.includes('أنت لم تنسَ'));
});

test('all 12 NO FORGIVENESS soundtrack themes have exact aligned step arrays', () => {
  const nfThemes: MusicThemeId[] = [
    'nf_menu',
    'nf_hospital',
    'nf_neighborhood',
    'nf_prison',
    'nf_school',
    'nf_factory',
    'nf_drowned',
    'nf_forest',
    'nf_cathedral',
    'nf_boss_keeper',
    'nf_boss_judge',
    'nf_ending',
  ];

  for (const id of nfThemes) {
    const score = SOUNDTRACK_SCORES[id];
    assert.ok(score, `missing soundtrack score ${id}`);
    assert.ok(score.steps > 0);
    for (const ch of score.chords) {
      assert.ok(ch.step >= 0 && ch.step + ch.len <= score.steps, `chord out of bounds in ${id}`);
    }
    for (const tr of score.tracks) {
      assert.equal(
        tr.steps.length,
        score.steps,
        `track ${tr.instrument} in ${id} expected ${score.steps} steps, got ${tr.steps.length}`
      );
    }
    if (score.drums) {
      assert.equal(
        score.drums.length,
        score.steps,
        `drums in ${id} expected ${score.steps} steps, got ${score.drums.length}`
      );
    }
  }
});

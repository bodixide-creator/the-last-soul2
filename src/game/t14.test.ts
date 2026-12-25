import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  DEFAULT_FEEL_CONFIG,
  createFeelActor,
  finalizeFeelStep,
  stepHorizontalAndJump,
} from './systems/characterFeel';
import { AREAS } from './levels';
import { AREA_LADDERS } from './traversal';
import { CUTSCENES } from './cutscenes';
import { WAY_BACK_STAGES } from './wayBack/data';
import { NF_POST_ENDING_GATE, NF_SCENES, NF_AUDIO_LOGS } from './noForgiveness/story';
import type { AreaId } from './types';

const DIALECT_TOKENS = [
  'إيه',
  'ايه',
  'ده',
  'دي',
  'مش',
  'عايز',
  'عايزك',
  'عايزاك',
  'عشان',
  'إزاي',
  'ازاي',
  'بتاع',
  'كدا',
  'مكنتش',
  'مفيش',
  'اللي',
  'لسه',
  'النهارده',
  'أيوه',
  'أمال',
];

const ARABIC_BOUND_BEFORE = '(?:^|[\\s،.؟!«»"()—…:;])';
const ARABIC_BOUND_AFTER = '(?:$|[\\s،.؟!«»"()—…:;])';

function findDialectToken(text: string): string | null {
  for (const tok of DIALECT_TOKENS) {
    const re = new RegExp(`${ARABIC_BOUND_BEFORE}${tok}${ARABIC_BOUND_AFTER}`);
    if (re.test(text)) return tok;
  }
  return null;
}

test('characterFeel supports coyote time, jump buffering, variable jump cut, squash/stretch, and gait footsteps', () => {
  // 1) Coyote jump after walking off ledge
  const a = createFeelActor(100, 400);
  a.onGround = true;
  stepHorizontalAndJump(a, { dir: 1, running: false, jumpJustPressed: false, jumpHeld: false }, 0.016);
  assert.ok(a.vx > 0, 'actor accelerates horizontally');
  assert.equal(a.coyoteTimer, DEFAULT_FEEL_CONFIG.coyoteMax);

  // Leave ground and jump within coyote window
  a.onGround = false;
  stepHorizontalAndJump(a, { dir: 1, running: false, jumpJustPressed: false, jumpHeld: false }, 0.05);
  const res = stepHorizontalAndJump(
    a,
    { dir: 1, running: false, jumpJustPressed: true, jumpHeld: true },
    0.016
  );
  assert.equal(res.jumped, true, 'coyote jump fires within coyote window');
  assert.ok(a.vy < -400);
  assert.ok(a.scaleX < 1 && a.scaleY > 1, 'jump triggers stretch impulse');

  // 2) Variable jump cut when releasing jump early while rising
  const vyBefore = a.vy;
  stepHorizontalAndJump(a, { dir: 1, running: false, jumpJustPressed: false, jumpHeld: false }, 0.016);
  assert.ok(a.vy > vyBefore + 100, 'releasing jump cuts upward velocity quickly');

  // 3) Jump buffer fires on landing
  const b = createFeelActor(100, 400);
  b.onGround = false;
  b.coyoteTimer = 0;
  stepHorizontalAndJump(b, { dir: 0, running: false, jumpJustPressed: true, jumpHeld: true }, 0.016);
  assert.ok(b.jumpBufferTimer > 0);
  b.onGround = true;
  const bufRes = stepHorizontalAndJump(
    b,
    { dir: 0, running: false, jumpJustPressed: false, jumpHeld: true },
    0.016
  );
  assert.equal(bufRes.jumped, true, 'buffered jump fires upon landing');

  // 4) Landing squash + gait-synced footsteps
  const c = createFeelActor(0, 400);
  c.wasOnGround = false;
  c.onGround = true;
  c.vy = 500;
  const landRes = finalizeFeelStep(c, 500, 0.016);
  assert.equal(landRes.landed, true);
  assert.ok(c.scaleX > 1 && c.scaleY < 1, 'landing triggers squash impulse');

  c.wasOnGround = true;
  c.vx = 235;
  c.footstepDist = DEFAULT_FEEL_CONFIG.stepStride - 1;
  const stepRes = finalizeFeelStep(c, 0, 0.016);
  assert.equal(stepRes.footstep, true, 'footstep fires after covering stride distance');
});

test('every ladder in AREA_LADDERS anchors solidly to real platforms at both topY and bottomY', () => {
  for (const [areaIdStr, ladders] of Object.entries(AREA_LADDERS)) {
    const areaId = areaIdStr as AreaId;
    const area = AREAS[areaId];
    assert.ok(area, `area ${areaId} exists`);
    for (const lad of ladders ?? []) {
      const cx = lad.x + lad.w / 2;
      const topAnchored = area.platforms.some(
        (p) => cx >= p.x - 16 && cx <= p.x + p.w + 16 && Math.abs(p.y - lad.topY) <= 24
      );
      const bottomAnchored = area.platforms.some(
        (p) => cx >= p.x - 16 && cx <= p.x + p.w + 16 && Math.abs(p.y - lad.bottomY) <= 24
      );
      assert.equal(
        topAnchored,
        true,
        `ladder ${lad.id} in ${areaId} topY=${lad.topY} @ cx=${cx} must touch a platform`
      );
      assert.equal(
        bottomAnchored,
        true,
        `ladder ${lad.id} in ${areaId} bottomY=${lad.bottomY} @ cx=${cx} must touch a platform/ground`
      );
    }
  }
});

test('Part I cutscenes tie directly into Part II with Youssef, clean narrator POV, and single name reveal', () => {
  const dawn = CUTSCENES.scene_dawn;
  assert.ok(dawn, 'scene_dawn exists');
  const dawnEn = dawn.beats
    .map((b) => [b.en, b.phoneMessage?.fromEn, b.phoneMessage?.msgEn, b.phoneMessage?.replyEn].filter(Boolean).join(' '))
    .join(' ');
  const dawnAr = dawn.beats
    .map((b) => [b.ar, b.phoneMessage?.fromAr, b.phoneMessage?.msgAr, b.phoneMessage?.replyAr].filter(Boolean).join(' '))
    .join(' ');
  assert.ok(dawnEn.includes('Youssef'), 'scene_dawn EN introduces Youssef');
  assert.ok(dawnAr.includes('يوسف'), 'scene_dawn AR introduces يوسف');
  assert.equal(dawn.beats[4]?.speaker, 'narrator', 'scene_dawn beat 5 uses narrator speaker');

  const letter = CUTSCENES.scene_mother_letter;
  assert.ok(letter, 'scene_mother_letter exists');
  const letterEn = letter.beats.map((b) => b.en).join(' ');
  assert.ok(!letterEn.includes('Karim'), 'scene_mother_letter does not duplicate the Karim reveal');
});

test('Part II ships all 4 cohesive pixel-art assets and reactive Youssef dialogue', () => {
  const requiredImages = [
    'src/assets/images/bg_wayback_cafe_1798170781237.jpg',
    'src/assets/images/bg_wayback_bridge_1798170782754.jpg',
    'src/assets/images/wayback_youssef_sheet_1798170782657.jpg',
    'src/assets/images/wayback_keepsakes_sheet_1798170783288.jpg',
  ];
  for (const rel of requiredImages) {
    const abs = path.resolve(process.cwd(), rel);
    assert.ok(fs.existsSync(abs), `expected asset on disk: ${rel}`);
  }

  const youssef = WAY_BACK_STAGES.cafe.npc;
  assert.ok(youssef, 'npc_youssef exists in cafe');
  assert.equal(youssef.id, 'npc_youssef');
  assert.ok(
    youssef.allCollectedLines && youssef.allCollectedLines.length > 0,
    'npc_youssef has reactive allCollectedLines'
  );
});

test('Part I cutscenes, Part II Way Back, and NO FORGIVENESS use clean Modern Standard Arabic', () => {
  const samples: Array<{ where: string; ar: string }> = [];
  for (const sc of Object.values(CUTSCENES)) {
    for (const b of sc.beats) samples.push({ where: `cutscene:${sc.id}`, ar: b.ar });
  }
  for (const st of Object.values(WAY_BACK_STAGES)) {
    samples.push({ where: `wb:${st.id}:title`, ar: st.titleAr });
    samples.push({ where: `wb:${st.id}:sub`, ar: st.subtitleAr });
    for (const k of st.keepsakes) {
      samples.push({ where: `wb:${k.id}:t`, ar: k.titleAr });
      samples.push({ where: `wb:${k.id}:txt`, ar: k.textAr });
    }
    if (st.npc) {
      for (const l of st.npc.lines) samples.push({ where: `wb:${st.npc.id}`, ar: l.ar });
      for (const l of st.npc.allCollectedLines ?? []) {
        samples.push({ where: `wb:${st.npc.id}:all`, ar: l.ar });
      }
    }
  }
  samples.push({ where: 'nf:gate:prompt', ar: NF_POST_ENDING_GATE.promptAr });
  samples.push({ where: 'nf:gate:stay', ar: NF_POST_ENDING_GATE.stayIllusionAr });
  samples.push({ where: 'nf:gate:wake', ar: NF_POST_ENDING_GATE.wakeTruthAr });
  for (const sc of Object.values(NF_SCENES)) {
    for (const l of sc.lines) {
      samples.push({ where: `nf:${sc.id}`, ar: l.ar });
      for (const c of l.choices ?? []) {
        samples.push({ where: `nf:${sc.id}:choice`, ar: c.ar });
        samples.push({ where: `nf:${sc.id}:reply`, ar: c.replyAr });
      }
    }
  }
  for (const log of NF_AUDIO_LOGS) {
    samples.push({ where: `nf:${log.id}`, ar: log.transcriptAr });
  }

  for (const s of samples) {
    const hit = findDialectToken(s.ar);
    assert.equal(hit, null, `dialect token "${hit}" found in ${s.where}: ${s.ar}`);
  }
});

test('WayBackView, MemoryMuseum2D, and App share characterFeel, T4 doors, gothic HUD, and SFX wiring', () => {
  const wb = fs.readFileSync(path.resolve(process.cwd(), 'src/components/WayBackView.tsx'), 'utf8');
  const mm = fs.readFileSync(path.resolve(process.cwd(), 'src/components/MemoryMuseum2D.tsx'), 'utf8');
  const app = fs.readFileSync(path.resolve(process.cwd(), 'src/App.tsx'), 'utf8');

  assert.ok(wb.includes('sliceChromaGridSheet'), 'WayBackView slices chroma sheets');
  assert.ok(wb.includes('createFeelActor'), 'WayBackView uses shared characterFeel');
  assert.ok(wb.includes('doorsAct2'), 'WayBackView reuses Part I T4 exit doorway');
  assert.ok(wb.includes('wayback-stage-bar'), 'WayBackView has compact top stage bar');
  assert.ok(wb.includes('soul-frame'), 'WayBackView uses gothic soul-frame HUD');
  assert.ok(!/backdrop-blur-/.test(wb), 'WayBackView has zero backdrop-blur utility classes over Canvas2D');

  assert.ok(mm.includes('createFeelActor'), 'MemoryMuseum2D uses shared characterFeel');
  assert.ok(mm.includes('doorsAct2'), 'MemoryMuseum2D reuses Part I T4 return doorway');
  assert.ok(mm.includes('museum-stage-bar'), 'MemoryMuseum2D has compact top stage bar');
  assert.ok(mm.includes('museum-chronicle-modal'), 'MemoryMuseum2D has illuminated Chronicle pedestal modal');

  const sfxMatches = app.match(/onPlaySfx=/g) ?? [];
  assert.ok(sfxMatches.length >= 2, 'App wires onPlaySfx into both WayBackView and MemoryMuseum2D');
});

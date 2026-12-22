import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BOSS_DAMAGE_TABLE,
  PLAYER_PHYSICS,
  PS_GAMEPAD_ACTION_MAP,
  SOUL_REWARD_CONFIG,
  applyVariableJumpCut,
  calculateCampaignProgress,
  canExecuteJump,
  canMendWithSouls,
  clampDt,
  clampPlayerToBossArena,
  computeAttackDamage,
  computeBossPhase,
  computeLanternBonusDamage,
  formatPlaytime,
  getAreaEnemyDamage,
  getBossDamage,
  getMaxHorizontalJumpDistance,
  getMaxJumpHeight,
  getSoulDropCount,
  isBossArenaLocked,
  resolveAxisCollisions,
} from './physics';
import { CUTSCENES } from './cutscenes';
import { DIALOGUES, UI_STRINGS } from './localization';
import { AREAS, ALL_MEMORIES, TOTAL_MEMORIES_COUNT } from './levels';
import { WEAPONS, WEAPON_ORDER } from './weapons';
import {
  advanceRepeatTimer,
  getFirstEnabledIndex,
  readMenuHorizontalDir,
  readMenuVerticalDir,
  stepMenuIndex,
  stepSliderValue,
} from './menuNav';
import {
  DEFAULT_TOUCH_LAYOUT,
  TOUCH_LAYOUT_LIMITS,
  applyOpacityToAll,
  clampTouchSlot,
  mergeTouchLayout,
} from './touchLayout';
import {
  SOUNDTRACK_SCORES,
  noteToFreq,
  noteToMidi,
  type MusicThemeId,
} from './soundtrack';

test('clampDt caps large frame hiccups and rejects negatives', () => {
  assert.equal(clampDt(0.016), 0.016);
  assert.equal(clampDt(0.5), 0.05);
  assert.equal(clampDt(-1), 0);
  assert.equal(clampDt(Number.NaN), 0);
});

test('variable jump cut reduces upward velocity on early release', () => {
  assert.equal(applyVariableJumpCut(-400, true), -400 * PLAYER_PHYSICS.jumpCutMultiplier);
  assert.equal(applyVariableJumpCut(-400, false), -400);
  assert.equal(applyVariableJumpCut(120, true), 120);
});

test('coyote time and double jump availability behave correctly', () => {
  assert.equal(canExecuteJump(true, 0, 0), 'ground');
  assert.equal(canExecuteJump(false, 0.05, 1), 'ground');
  assert.equal(canExecuteJump(false, 0, 1), 'double');
  assert.equal(canExecuteJump(false, 0, 0), null);
});

test('AABB collision stops player on ground and clamps to world bounds', () => {
  const body = {
    x: 100,
    y: 460,
    w: 24,
    h: 44,
    vx: 0,
    vy: 300,
    onGround: false,
    onWall: 0 as -1 | 0 | 1,
  };
  resolveAxisCollisions(body, 0.1, [{ x: 0, y: 500, w: 500, h: 40 }], 500, false);
  assert.equal(body.onGround, true);
  assert.equal(body.y, 456);
  assert.equal(body.vy, 0);

  // Left world clamp
  body.x = 12;
  body.vx = -200;
  resolveAxisCollisions(body, 0.1, [], 500, false);
  assert.equal(body.x, 8);
  assert.equal(body.onWall, -1);
});

test('boss phase transitions match 2-phase bosses and 4-phase Despair', () => {
  assert.equal(computeBossPhase('denial', 100, 100), 1);
  assert.equal(computeBossPhase('denial', 50, 100), 2);
  assert.equal(computeBossPhase('despair', 400, 420), 1);
  assert.equal(computeBossPhase('despair', 280, 420), 2);
  assert.equal(computeBossPhase('despair', 150, 420), 3);
  assert.equal(computeBossPhase('despair', 40, 420), 4);
});

test('attack damage applies dash bonus and boss shield reduction', () => {
  assert.equal(computeAttackDamage(20, false, false, false), 20);
  assert.equal(computeAttackDamage(20, false, true, false), 24);
  assert.ok(computeAttackDamage(20, false, false, true) < computeAttackDamage(38, true, false, true));
});

test('campaign progress scales cleanly between 0 and 100', () => {
  assert.equal(calculateCampaignProgress('prologue', [], [], 13), 0);
  const mid = calculateCampaignProgress('valley', ['denial', 'greed', 'envy'], ['m1', 'm2'], 13);
  assert.ok(mid > 35 && mid < 70);
  assert.equal(
    calculateCampaignProgress(
      'ending',
      ['denial', 'greed', 'envy', 'apathy', 'wrath', 'despair'],
      ALL_MEMORIES.map((m) => m.id),
      ALL_MEMORIES.length
    ),
    100
  );
});

test('jump reach comfortably covers standard level gaps', () => {
  const maxJumpDist = getMaxHorizontalJumpDistance();
  const maxDoubleH = getMaxJumpHeight(true);
  assert.ok(maxJumpDist > 140, `Expected max jump distance > 140, got ${maxJumpDist}`);
  assert.ok(maxDoubleH > 130, `Expected double jump height > 130, got ${maxDoubleH}`);
});

test('all dialogues and UI strings have non-empty English and Arabic translations', () => {
  const enKeys = Object.keys(UI_STRINGS.en);
  const arKeys = Object.keys(UI_STRINGS.ar);
  assert.deepEqual(enKeys.sort(), arKeys.sort());

  for (const [id, lines] of Object.entries(DIALOGUES)) {
    assert.ok(lines.length > 0, `Dialogue ${id} should not be empty`);
    for (const line of lines) {
      assert.ok(line.en.trim().length > 0, `Missing EN text in ${id}`);
      assert.ok(line.ar.trim().length > 0, `Missing AR text in ${id}`);
    }
  }
});

test('all campaign areas exist with valid spawns, transitions, and bosses', () => {
  assert.equal(Object.keys(AREAS).length, 10);
  assert.equal(AREAS.woods.boss?.id, 'denial');
  assert.equal(AREAS.city.boss?.id, 'greed');
  assert.equal(AREAS.city.nextArea, 'station');
  assert.equal(AREAS.station.nextArea, 'valley');
  assert.equal(AREAS.valley.boss?.id, 'envy');
  assert.equal(AREAS.swamp.boss?.id, 'apathy');
  assert.equal(AREAS.fortress.boss?.id, 'wrath');
  assert.equal(AREAS.fortress.nextArea, 'rooftop');
  assert.equal(AREAS.rooftop.nextArea, 'void');
  assert.equal(AREAS.void.boss?.id, 'despair');
  assert.ok(ALL_MEMORIES.length >= 24);
});

test('formatPlaytime renders tabular mm:ss and hh:mm:ss strings', () => {
  assert.equal(formatPlaytime(0), '00:00');
  assert.equal(formatPlaytime(75), '01:15');
  assert.equal(formatPlaytime(3665), '1:01:05');
});

test('all 4 lore weapons are balanced with bilingual names and unique perks', () => {
  assert.equal(WEAPON_ORDER.length, 4);
  for (const id of WEAPON_ORDER) {
    const w = WEAPONS[id];
    assert.ok(w, `Missing weapon ${id}`);
    assert.ok(w.lightDamage > 0 && w.heavyDamage > w.lightDamage);
    assert.ok(w.reach > 0 && w.heavyReach > w.reach);
    assert.ok(w.nameEn.trim() && w.nameAr.trim());
    assert.ok(w.loreEn.trim() && w.loreAr.trim());
    assert.ok(w.perkEn.trim() && w.perkAr.trim());
  }
  assert.equal(WEAPONS.mirror_shard.breaksShieldOnLight, true);
  assert.ok(WEAPONS.bell_hammer.heavyDamage > WEAPONS.ashen_blade.heavyDamage);
  assert.ok(WEAPONS.lantern_scythe.lifesteal > 0);
});

test('every puzzle gate has matching puzzle nodes and valid weapon pickups exist', () => {
  assert.equal(ALL_MEMORIES.length, 24);
  assert.equal(TOTAL_MEMORIES_COUNT, 24);

  let totalPickups = 0;
  for (const [areaId, area] of Object.entries(AREAS)) {
    const gates = new Set(
      area.platforms.map((p) => p.puzzleGateId).filter((g): g is string => Boolean(g))
    );
    const nodes = area.puzzleNodes ?? [];
    for (const gateId of gates) {
      const matching = nodes.filter((n) => n.gateId === gateId);
      assert.ok(matching.length > 0, `Area ${areaId} gate ${gateId} has no matching puzzle nodes`);
    }
    for (const pickup of area.weaponPickups ?? []) {
      assert.ok(WEAPONS[pickup.weaponId], `Invalid weapon pickup ${pickup.weaponId} in ${areaId}`);
      totalPickups += 1;
    }
  }
  assert.equal(totalPickups, 3);
});

test('expanded world bounds encompass boss arenas and dialogues remain grounded and concise', () => {
  assert.ok(AREAS.woods.width >= 6600);
  for (const area of Object.values(AREAS)) {
    if (area.boss) {
      assert.ok(
        area.boss.arenaMaxX < area.width,
        `Boss arena exceeds width in ${area.id}`
      );
    }
  }
  for (const [id, lines] of Object.entries(DIALOGUES)) {
    assert.ok(lines.length <= 18, `Dialogue ${id} should stay concise (got ${lines.length} lines)`);
    for (const line of lines) {
      assert.ok(line.en.length < 220, `Dialogue ${id} EN line too long`);
      assert.ok(line.ar.length < 220, `Dialogue ${id} AR line too long`);
    }
  }
});

test('PlayStation controller remapping matches requested X/Square/Triangle/Circle/L1/R1 actions', () => {
  assert.equal(PS_GAMEPAD_ACTION_MAP[0], 'jump');
  assert.equal(PS_GAMEPAD_ACTION_MAP[1], 'interact');
  assert.equal(PS_GAMEPAD_ACTION_MAP[2], 'attack');
  assert.equal(PS_GAMEPAD_ACTION_MAP[3], 'heavyAttack');
  assert.equal(PS_GAMEPAD_ACTION_MAP[4], 'bag'); // L1 Bag toggle
  assert.equal(PS_GAMEPAD_ACTION_MAP[5], 'switchWeapon'); // R1 Switch weapon
  assert.equal(PS_GAMEPAD_ACTION_MAP[6], 'prevWeapon');
  assert.equal(PS_GAMEPAD_ACTION_MAP[7], 'nextWeapon');
  assert.equal(PS_GAMEPAD_ACTION_MAP[9], 'pause');
});

test('soul rewards scale lantern bonus damage cleanly and gate Mend healing', () => {
  assert.equal(getSoulDropCount('watcher'), 2);
  assert.equal(getSoulDropCount('charger'), 3);
  assert.equal(getSoulDropCount('sentinel'), 4);
  assert.equal(getSoulDropCount('boss'), 10);

  assert.equal(computeLanternBonusDamage(0), 0);
  assert.equal(computeLanternBonusDamage(9), 0);
  assert.equal(computeLanternBonusDamage(10), 2);
  assert.equal(computeLanternBonusDamage(35), 6);
  assert.equal(computeLanternBonusDamage(200), SOUL_REWARD_CONFIG.maxLanternBonusDamage);

  assert.equal(canMendWithSouls(100, 100, 30), false);
  assert.equal(canMendWithSouls(60, 100, 14), false);
  assert.equal(canMendWithSouls(60, 100, 15), true);
  assert.equal(canMendWithSouls(0, 100, 50), false);
});

test('boss and enemy damage scale progressively and Boss 2 / Boss 4 are buffed', () => {
  assert.ok(PLAYER_PHYSICS.jumpVelocity <= -555, 'Jump velocity should be slightly higher');
  assert.ok(PLAYER_PHYSICS.doubleJumpVelocity <= -510, 'Double jump should be slightly higher');

  // Strict progressive boss damage scaling across campaign levels 1..6
  assert.ok(BOSS_DAMAGE_TABLE.greed.melee > BOSS_DAMAGE_TABLE.denial.melee);
  assert.ok(BOSS_DAMAGE_TABLE.envy.melee > BOSS_DAMAGE_TABLE.greed.melee);
  assert.ok(BOSS_DAMAGE_TABLE.apathy.melee > BOSS_DAMAGE_TABLE.envy.melee);
  assert.ok(BOSS_DAMAGE_TABLE.wrath.melee > BOSS_DAMAGE_TABLE.apathy.melee);
  assert.ok(BOSS_DAMAGE_TABLE.despair.melee > BOSS_DAMAGE_TABLE.wrath.melee);

  // Heavy attacks & higher phases deal more damage
  assert.ok(getBossDamage('greed', 'heavy', 1) >= 30);
  assert.ok(getBossDamage('apathy', 'heavy', 1) >= 37);
  assert.ok(getBossDamage('greed', 'melee', 2) > getBossDamage('greed', 'melee', 1));
  assert.ok(getBossDamage('apathy', 'projectile', 2) > getBossDamage('apathy', 'projectile', 1));

  // Regular enemy damage rises smoothly with area level
  assert.ok(getAreaEnemyDamage('watcher', 3) > getAreaEnemyDamage('watcher', 1));
  assert.ok(getAreaEnemyDamage('sentinel', 6) > getAreaEnemyDamage('sentinel', 2));
});

test('all story cutscenes have bilingual beats, live animated actors, and valid optional images', () => {
  const ids = Object.keys(CUTSCENES);
  assert.ok(ids.includes('scene_woods_echo'));
  assert.ok(ids.includes('scene_mother_letter'));
  assert.ok(ids.includes('scene_call'));
  assert.ok(ids.includes('scene_comparison'));
  assert.ok(ids.includes('scene_hospital_rain'));
  assert.ok(ids.includes('scene_truth'));
  assert.ok(ids.includes('scene_rooftop'));
  assert.ok(ids.includes('scene_dawn'));
  assert.equal(ids.length, 8);
  for (const id of ids) {
    const cs = CUTSCENES[id];
    assert.ok(cs.titleEn.trim() && cs.titleAr.trim(), `Missing title in cutscene ${id}`);
    assert.ok(cs.beats.length >= 5, `Cutscene ${id} should have at least 5 detailed beats`);
    for (const beat of cs.beats) {
      assert.ok(Array.isArray(beat.actors) && beat.actors.length >= 1, `Missing live actors in ${id}`);
      assert.ok(beat.camZoom >= 1 && beat.camZoom <= 1.6, `Unexpected camZoom in ${id}`);
      if (beat.image) {
        assert.ok(beat.image.startsWith('/src/assets/images/'), `Bad image path in ${id}`);
      }
      if (beat.backdropFlash) {
        assert.ok(beat.backdropFlash.startsWith('/src/assets/images/'), `Bad backdropFlash path in ${id}`);
      }
      if (beat.panelSheet) {
        assert.ok(beat.panelSheet.startsWith('/src/assets/images/'), `Bad panelSheet path in ${id}`);
        assert.ok(
          beat.panelIndex !== undefined && beat.panelIndex >= 0 && beat.panelIndex <= 7,
          `Invalid panelIndex in ${id}`
        );
      }
      assert.ok(beat.en.trim() && beat.ar.trim(), `Missing beat text in ${id}`);
    }
  }
  const hasPhoneMsg = CUTSCENES.scene_dawn.beats.some((b) => Boolean(b.phoneMessage?.msgAr && b.phoneMessage?.replyAr));
  assert.ok(hasPhoneMsg, 'Final scene_dawn must include the friend phone message + reply card');
  assert.ok(
    CUTSCENES.scene_truth.beats.some((b) => b.flashOverlay === 'white'),
    'scene_truth must include the white flash crash beat'
  );
});

test('10-chapter story enforces strict reveal order and exact closing quote', () => {
  // Name "Karim" / "كريم" must NOT appear in Prologue or Forgotten Woods
  const preCityDialogueIds = [
    'prologue_mother',
    'inspect_bed',
    'inspect_nightstand',
    'inspect_bookshelf',
    'inspect_clock',
    'inspect_photos',
    'inspect_portrait',
    'inspect_window',
    'love_woods',
    'boss_denial_pre',
    'boss_denial_mid',
    'boss_denial_post',
  ];
  for (const id of preCityDialogueIds) {
    for (const line of DIALOGUES[id] ?? []) {
      assert.ok(!line.ar.includes('كريم'), `Premature Arabic name reveal in ${id}: ${line.ar}`);
      assert.ok(!line.en.toLowerCase().includes('karim'), `Premature English name reveal in ${id}: ${line.en}`);
    }
  }
  for (const beat of CUTSCENES.scene_woods_echo.beats) {
    assert.ok(!beat.ar.includes('كريم'), `Premature Arabic name reveal in scene_woods_echo`);
    assert.ok(!beat.en.toLowerCase().includes('karim'), `Premature English name reveal in scene_woods_echo`);
  }
  for (const mem of ALL_MEMORIES.filter((m) => m.areaId === 'prologue' || m.areaId === 'woods')) {
    assert.ok(!mem.textAr.includes('كريم') && !mem.textEn.toLowerCase().includes('karim'), `Premature name in ${mem.id}`);
  }
  // Name FIRST appears in Hollow City (mother_city)
  assert.ok(
    DIALOGUES.mother_city.some((l) => l.ar.includes('كريم') && l.en.includes('Karim')),
    'Karim must be revealed in mother_city'
  );
  // Exact closing quote check
  assert.equal(UI_STRINGS.en.endingQuote3, 'Some things never leave us. We just learn to carry them differently.');
  assert.equal(UI_STRINGS.ar.endingQuote3, 'بعض الأشياء لا تغادرنا أبدًا... نحن فقط نتعلم كيف نحملها بطريقة مختلفة.');
});

test('dynamic level obstacles stay within area bounds and have valid dimensions', () => {
  let obstacleCount = 0;
  for (const area of Object.values(AREAS)) {
    for (const ob of area.obstacles ?? []) {
      obstacleCount++;
      assert.ok(ob.w > 0 && ob.h > 0, `Invalid obstacle size in ${area.id}/${ob.id}`);
      assert.ok(ob.x >= 0 && ob.x < area.width, `Obstacle out of X bounds in ${area.id}/${ob.id}`);
      assert.ok((ob.damage ?? 0) >= 0, `Negative obstacle damage in ${area.id}/${ob.id}`);
      if (ob.period !== undefined) {
        assert.ok(ob.period > 0.5, `Obstacle period too fast in ${area.id}/${ob.id}`);
      }
    }
  }
  assert.ok(obstacleCount >= 30, `Expected rich obstacle variety across campaign, got ${obstacleCount}`);
});

test('all level traps sit in clear, widened corridors with zero overlaps', () => {
  for (const area of Object.values(AREAS)) {
    const obstacles = area.obstacles ?? [];
    if (!obstacles.length) continue;
    const blockers = [
      { kind: 'spawn', id: 'spawn', x: area.spawnX, margin: 150 },
      ...area.checkpoints.map((c) => ({ kind: 'cp', id: c.id, x: c.x, margin: 105 })),
      ...area.memories.map((m) => ({ kind: 'mem', id: m.id, x: m.x, margin: 80 })),
      ...(area.puzzleNodes ?? []).map((p) => ({ kind: 'puz', id: p.id, x: p.x, margin: 80 })),
      ...area.enemies.map((e) => ({ kind: 'en', id: e.id, x: e.x, margin: 75 })),
      ...(area.ghosts ?? []).map((g) => ({ kind: 'gh', id: g.id, x: g.x, margin: 80 })),
    ];

    for (const ob of obstacles) {
      if (ob.kind === 'movingPlatform' || ob.kind === 'crumbleBridge') {
        const left = area.platforms.find((p) => !p.oneWay && !p.bossGate && p.x + p.w <= ob.x + 15 && p.x + p.w >= ob.x - 40);
        const right = area.platforms.find((p) => !p.oneWay && !p.bossGate && p.x >= ob.x + ob.w - 15 && p.x <= ob.x + ob.w + 40);
        assert.ok(left && right, `Gap obstacle ${area.id}/${ob.id} is not aligned with solid edges`);
      } else {
        const cx = ob.kind === 'pendulum' ? ob.x : ob.x + ob.w / 2;
        const hw = ob.kind === 'pendulum' ? 80 : ob.w / 2;
        const ox1 = cx - hw;
        const ox2 = cx + hw;
        const hasGround = area.platforms.some((p) => !p.oneWay && !p.bossGate && p.x <= ox1 && p.x + p.w >= ox2);
        assert.ok(hasGround, `Trap ${area.id}/${ob.id} lacks full solid ground underneath`);
        const cutsOneWay = area.platforms.some(
          (p) => p.oneWay && p.x < ox2 && p.x + p.w > ox1 && p.y >= ob.y - 10 && p.y <= ob.y + ob.h + 150
        );
        assert.ok(!cutsOneWay, `Trap ${area.id}/${ob.id} cuts through an overhead one-way platform`);
        for (const b of blockers) {
          assert.ok(
            Math.abs(b.x - cx) >= hw + b.margin,
            `Trap ${area.id}/${ob.id} is too close to ${b.kind}:${b.id}`
          );
        }
      }
    }
  }
});

test('Arabic localization, dialogues, cutscenes, and memories stay in clear Modern Standard Arabic', () => {
  const colloquialTokens = [
    'عشان',
    'كده',
    'أوي',
    'محدش',
    'إحنا',
    'دلوقتي',
    'مفيش',
    'واحشني',
    'أيوة',
    'برافو',
    'فويس',
    'تلات',
    'لسه',
    'بتجري',
    'بترن',
    'هكلّمهم',
    'متبانش',
    'الهوا ',
    'بصّيت',
    'بتفرّج',
    'أوضتي',
    'بصحى',
    'تاني',
    'الدوشة',
    'إمتى',
    'برضه',
    'تليفونك',
    'بزعق',
    'متعترفش',
    'استخبّى',
    'متقفلش',
    'وحشتوني',
    'ماشي',
    'مش ',
  ];

  const arTexts: Array<{ label: string; text: string }> = [];
  for (const [k, v] of Object.entries(UI_STRINGS.ar)) {
    if (typeof v === 'string') arTexts.push({ label: `UI_STRINGS.ar.${k}`, text: v });
  }
  for (const [id, info] of Object.entries(UI_STRINGS.ar.areas)) {
    arTexts.push({ label: `area.${id}`, text: `${info.name} ${info.concept}` });
  }
  for (const [id, lines] of Object.entries(DIALOGUES)) {
    lines.forEach((line, i) => arTexts.push({ label: `DIALOGUES.${id}[${i}]`, text: line.ar }));
  }
  for (const [id, cs] of Object.entries(CUTSCENES)) {
    arTexts.push({ label: `CUTSCENES.${id}.title`, text: cs.titleAr });
    cs.beats.forEach((b, i) => arTexts.push({ label: `CUTSCENES.${id}.beats[${i}]`, text: b.ar }));
  }
  for (const mem of ALL_MEMORIES) {
    arTexts.push({ label: `MEM.${mem.id}`, text: `${mem.titleAr} ${mem.textAr}` });
  }

  for (const entry of arTexts) {
    for (const token of colloquialTokens) {
      const t = token.trim();
      if (t === 'لسه') {
        assert.ok(
          !/(^|[\s،.؟!«»"'])لسه($|[\s،.؟!«»"'])/.test(entry.text),
          `Found colloquial token "${token}" in ${entry.label}: ${entry.text}`
        );
      } else {
        assert.ok(
          !entry.text.includes(token),
          `Found colloquial token "${token}" in ${entry.label}: ${entry.text}`
        );
      }
    }
  }
});

test('menu gamepad navigation skips disabled items, wraps cleanly, and repeats smoothly', () => {
  const items = [{ disabled: true }, {}, {}, { disabled: true }, {}];
  assert.equal(getFirstEnabledIndex(items), 1);
  assert.equal(getFirstEnabledIndex([{ disabled: true }, { disabled: true }]), -1);

  assert.equal(stepMenuIndex(1, 1, items), 2);
  assert.equal(stepMenuIndex(2, 1, items), 4);
  assert.equal(stepMenuIndex(4, 1, items), 1);
  assert.equal(stepMenuIndex(1, -1, items), 4);

  const buttons = Array.from({ length: 16 }, () => ({ pressed: false }));
  assert.equal(readMenuVerticalDir({ axes: [0, 0], buttons }), 0);
  assert.equal(readMenuVerticalDir({ axes: [0, -0.8], buttons }), -1);
  assert.equal(readMenuVerticalDir({ axes: [0, 0.8], buttons }), 1);

  const dDown = buttons.map((b, i) => ({ pressed: i === 13 }));
  assert.equal(readMenuVerticalDir({ axes: [0, 0], buttons: dDown }), 1);
  const dRight = buttons.map((b, i) => ({ pressed: i === 15 }));
  assert.equal(readMenuHorizontalDir({ axes: [0, 0], buttons: dRight }), 1);

  assert.equal(stepSliderValue(0.5, 1), 0.55);
  assert.equal(stepSliderValue(0.98, 1), 1);
  assert.equal(stepSliderValue(0.02, -1), 0);

  const first = advanceRepeatTimer(true, 1, 0, 0.016);
  assert.equal(first.trigger, true);
  const waiting = advanceRepeatTimer(false, 1, first.nextTimer, 0.1);
  assert.equal(waiting.trigger, false);
  const repeated = advanceRepeatTimer(false, 1, waiting.nextTimer, 0.35);
  assert.equal(repeated.trigger, true);
});

test('every elevated platform across all areas is physically reachable and traps stay clear of patrols and climb arcs', () => {
  const doubleJumpHeight = getMaxJumpHeight(true);

  const simulateJump = (
    srcX: number,
    srcY: number,
    dir: 1 | -1,
    solids: Array<{ x: number; y: number; w: number; h: number; oneWay?: boolean }>,
    worldW: number,
    target: { x: number; y: number; w: number },
    useDouble: boolean,
    dblDelaySec: number
  ): boolean => {
    const body = {
      x: srcX - PLAYER_PHYSICS.width / 2,
      y: srcY - PLAYER_PHYSICS.height,
      w: PLAYER_PHYSICS.width,
      h: PLAYER_PHYSICS.height,
      vx: dir * PLAYER_PHYSICS.moveSpeed,
      vy: PLAYER_PHYSICS.jumpVelocity as number,
      onGround: false,
      onWall: 0 as -1 | 0 | 1,
    };
    let jumped2 = !useDouble;
    const dt = 1 / 60;
    for (let t = 0; t < 2.2; t += dt) {
      if (!jumped2 && t >= dblDelaySec) {
        body.vy = PLAYER_PHYSICS.doubleJumpVelocity;
        jumped2 = true;
      }
      const g = body.vy > 0 ? PLAYER_PHYSICS.gravity * PLAYER_PHYSICS.fallGravityMult : PLAYER_PHYSICS.gravity;
      body.vy = Math.min(PLAYER_PHYSICS.maxFallSpeed, body.vy + g * dt);
      body.vx = dir * PLAYER_PHYSICS.moveSpeed;
      resolveAxisCollisions(body, dt, solids, worldW, false);
      if (body.onGround) {
        const cx = body.x + body.w / 2;
        return Math.abs(body.y + body.h - target.y) < 3 && cx >= target.x && cx <= target.x + target.w;
      }
      if (body.y > 720) return false;
    }
    return false;
  };

  for (const area of Object.values(AREAS)) {
    const solids = area.platforms.filter((p) => !p.oneWay && !p.bossGate);
    const oneWays = area.platforms.filter((p) => p.oneWay);
    if (!solids.length || !oneWays.length) continue;

    const navSolids = [...solids, ...oneWays];
    const groundY = Math.max(...solids.map((s) => s.y));
    const traps = (area.obstacles ?? []).filter(
      (o) => o.kind === 'spikes' || o.kind === 'pendulum' || o.kind === 'crusher'
    );

    const boundsOf = (o: (typeof traps)[number]) => {
      if (o.kind === 'pendulum') {
        const reach = Math.max(70, Math.sin(o.range || 0.72) * (o.h || 254) * 0.55);
        return { x1: o.x - reach, x2: o.x + reach };
      }
      if (o.kind === 'crusher') {
        return { x1: o.x - 10, x2: o.x + o.w + 10 };
      }
      return { x1: o.x, x2: o.x + o.w };
    };

    for (const t of traps) {
      const b = boundsOf(t);
      for (const e of area.enemies) {
        if (Math.abs(e.y - groundY) < 110) {
          assert.ok(
            !(e.patrolMaxX > b.x1 && e.patrolMinX < b.x2),
            `Enemy ${area.id}/${e.id} patrols into trap ${t.id}`
          );
        }
      }
      for (const g of area.platforms.filter((pl) => pl.bossGate)) {
        const gx = g.x + g.w / 2;
        const dist = gx < b.x1 ? b.x1 - gx : gx > b.x2 ? gx - b.x2 : 0;
        assert.ok(dist >= 90, `Trap ${area.id}/${t.id} too close to gate at x=${g.x}`);
      }
      for (const t2 of traps) {
        if (t2.id <= t.id) continue;
        const b2 = boundsOf(t2);
        const dist = b2.x1 > b.x2 ? b2.x1 - b.x2 : b.x1 > b2.x2 ? b.x1 - b2.x2 : -Math.min(b2.x2 - b.x1, b.x2 - b2.x1);
        assert.ok(dist >= 100, `Traps ${area.id}/${t.id} and ${t2.id} are too close (${Math.round(dist)}px)`);
      }
      for (const a of oneWays) {
        for (const c of oneWays) {
          if (c.x <= a.x + a.w) continue;
          if (c.x - (a.x + a.w) < 600 && Math.abs(a.y - c.y) <= 130) {
            assert.ok(
              !(b.x1 < c.x && b.x2 > a.x + a.w),
              `Trap ${area.id}/${t.id} splits elevated climb between ${a.x} and ${c.x}`
            );
          }
        }
      }
    }

    const reachable = new Set(solids);
    let changed = true;
    while (changed) {
      changed = false;
      for (const dst of oneWays) {
        if (reachable.has(dst)) continue;
        for (const src of reachable) {
          const dy = src.y - dst.y;
          const dx = dst.x > src.x + src.w ? dst.x - (src.x + src.w) : src.x > dst.x + dst.w ? src.x - (dst.x + dst.w) : 0;
          if (dx > 340 || dy > doubleJumpHeight || dy < -300) continue;
          if (dst.x < src.x + src.w && dst.x + dst.w > src.x && dy <= doubleJumpHeight - 12) {
            reachable.add(dst);
            changed = true;
            break;
          }
          const dir: 1 | -1 = dst.x >= src.x + src.w ? 1 : -1;
          const fx = dir === 1 ? src.x + src.w - 14 : src.x + 14;
          let ok = simulateJump(fx, src.y, dir, navSolids, area.width, dst, false, 0);
          if (!ok) {
            for (const delay of [0.22, 0.3, 0.36, 0.42, 0.5]) {
              if (simulateJump(fx, src.y, dir, navSolids, area.width, dst, true, delay)) {
                ok = true;
                break;
              }
            }
          }
          if (ok) {
            reachable.add(dst);
            changed = true;
            break;
          }
        }
      }
    }

    for (const dst of oneWays) {
      assert.ok(
        reachable.has(dst),
        `Unreachable elevated platform in ${area.id}: ${dst.x}..${dst.x + dst.w}@y${dst.y}`
      );
    }
  }
});

test('mobile touch layout clamping, hydration, and global opacity work safely', () => {
  const clamped = clampTouchSlot({ x: -12, y: 140, scale: 9, opacity: 0.01 });
  assert.equal(clamped.x, TOUCH_LAYOUT_LIMITS.minX);
  assert.equal(clamped.y, TOUCH_LAYOUT_LIMITS.maxY);
  assert.equal(clamped.scale, TOUCH_LAYOUT_LIMITS.maxScale);
  assert.equal(clamped.opacity, TOUCH_LAYOUT_LIMITS.minOpacity);

  const hydrated = mergeTouchLayout({
    joystick: { x: 22, y: 74, scale: 1.25 },
    jump: { opacity: 0.4 },
  });
  assert.equal(hydrated.joystick.x, 22);
  assert.equal(hydrated.joystick.y, 74);
  assert.equal(hydrated.joystick.scale, 1.25);
  assert.equal(hydrated.joystick.opacity, DEFAULT_TOUCH_LAYOUT.joystick.opacity);
  assert.equal(hydrated.jump.opacity, 0.4);
  assert.equal(hydrated.attack.x, DEFAULT_TOUCH_LAYOUT.attack.x);

  const dimmed = applyOpacityToAll(hydrated, 0.55);
  assert.equal(dimmed.joystick.opacity, 0.55);
  assert.equal(dimmed.jump.opacity, 0.55);
  assert.equal(dimmed.attack.opacity, 0.55);
  assert.equal(dimmed.heavy.opacity, 0.55);
  assert.equal(dimmed.interact.opacity, 0.55);
  assert.equal(dimmed.mend.opacity, 0.55);
});

test('boss arena locks retreat during fight, clamps player safely, and unlocks after victory', () => {
  assert.equal(isBossArenaLocked(null), false);
  assert.equal(isBossArenaLocked({ active: false, defeated: false }), false);
  assert.equal(isBossArenaLocked({ active: true, defeated: false }), true);
  assert.equal(isBossArenaLocked({ active: true, defeated: true }), false);

  const body: { x: number; w: number; vx: number; onWall: -1 | 0 | 1 } = {
    x: 4700,
    w: 24,
    vx: -540,
    onWall: 0,
  };
  clampPlayerToBossArena(body, 4890, 6420);
  assert.equal(body.x, 4890);
  assert.equal(body.vx, 0);
  assert.equal(body.onWall, -1);

  body.x = 6450;
  body.vx = 540;
  body.onWall = 0;
  clampPlayerToBossArena(body, 4890, 6420);
  assert.equal(body.x, 6396);
  assert.equal(body.vx, 0);
  assert.equal(body.onWall, 1);

  for (const area of Object.values(AREAS)) {
    if (!area.boss) continue;
    const gate = area.platforms.find((p) => p.bossGate);
    assert.ok(gate, `Area ${area.id} is missing a bossGate platform`);
    assert.ok(
      gate.x + gate.w <= area.boss.arenaMinX,
      `Area ${area.id} bossGate overlaps arenaMinX`
    );
    assert.ok(
      area.boss.triggerX >= area.boss.arenaMinX,
      `Area ${area.id} boss triggerX should be inside arenaMinX`
    );
  }
});

test('soundtrack compositions cover all themes with exact step counts and valid musical notes', () => {
  assert.equal(noteToMidi('A4'), 69);
  assert.equal(noteToMidi('C4'), 60);
  assert.ok(Math.abs((noteToFreq('A4') ?? 0) - 440) < 0.01);
  assert.equal(noteToMidi('-'), null);
  assert.equal(noteToMidi('_'), null);

  const expectedThemes: MusicThemeId[] = [
    'menu',
    'prologue',
    'woods',
    'city',
    'station',
    'valley',
    'swamp',
    'fortress',
    'rooftop',
    'void',
    'boss',
    'boss_intense',
    'mother',
    'love',
    'cutscene',
    'ending',
    'silence',
  ];
  for (const id of expectedThemes) {
    const score = SOUNDTRACK_SCORES[id];
    assert.ok(score, `Missing score for ${id}`);
    assert.ok(score.bpm > 0, `Invalid bpm for ${id}`);
    if (id === 'silence') continue;
    assert.ok(score.chords.length >= 4, `Theme ${id} should have rich chord progression`);
    assert.ok(score.tracks.length >= 3, `Theme ${id} should layer melody, harmony, and bass`);
    for (const ch of score.chords) {
      assert.ok(ch.step >= 0 && ch.step < score.steps, `Chord out of range in ${id}`);
      for (const n of ch.notes) {
        assert.ok(noteToMidi(n) !== null, `Invalid chord note "${n}" in ${id}`);
      }
    }
    for (const tr of score.tracks) {
      assert.equal(
        tr.steps.length,
        score.steps,
        `Track ${tr.instrument} in ${id} has ${tr.steps.length} steps, expected ${score.steps}`
      );
      for (const tok of tr.steps) {
        if (tok === '-' || tok === '_' || tok === '.') continue;
        assert.ok(noteToMidi(tok) !== null, `Invalid track note "${tok}" in ${id}/${tr.instrument}`);
      }
    }
    if (score.drums) {
      assert.equal(
        score.drums.length,
        score.steps,
        `Drums in ${id} have ${score.drums.length} steps, expected ${score.steps}`
      );
    }
  }
  assert.ok((SOUNDTRACK_SCORES.boss.drums?.length ?? 0) === SOUNDTRACK_SCORES.boss.steps);
  assert.ok((SOUNDTRACK_SCORES.boss_intense.drums?.length ?? 0) === SOUNDTRACK_SCORES.boss_intense.steps);
  assert.ok(SOUNDTRACK_SCORES.boss_intense.bpm > SOUNDTRACK_SCORES.boss.bpm);
});



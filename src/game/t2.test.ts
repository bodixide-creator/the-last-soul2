import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AREAS } from './levels';
import {
  AREA_ELEVATORS,
  AREA_LADDERS,
  createElevatorRuntime,
  findElevatorInteraction,
  findLadderForPlayer,
  isPlayerStandingOnElevator,
  smoothstep,
  stepElevator,
  stepLadderClimb,
} from './traversal';
import type { AreaId } from './types';

test('T2: all placed ladders and elevators lie within valid stage bounds', () => {
  for (const [id, lads] of Object.entries(AREA_LADDERS)) {
    const area = AREAS[id as AreaId];
    assert.ok(area, `Unknown area for ladder: ${id}`);
    for (const l of lads ?? []) {
      assert.ok(l.x >= 0 && l.x + l.w <= area.width, `Ladder out of X bounds: ${l.id}`);
      assert.ok(l.topY < l.bottomY, `Ladder topY >= bottomY: ${l.id}`);
    }
  }
  for (const [id, lifts] of Object.entries(AREA_ELEVATORS)) {
    const area = AREAS[id as AreaId];
    assert.ok(area, `Unknown area for elevator: ${id}`);
    for (const e of lifts ?? []) {
      assert.ok(e.x >= 0 && e.x + e.w <= area.width, `Elevator start out of bounds: ${e.id}`);
      assert.ok(e.endX >= 0 && e.endX + e.w <= area.width, `Elevator end out of bounds: ${e.id}`);
      assert.ok(e.speed > 0, `Elevator speed must be positive: ${e.id}`);
    }
  }
});

test('T2: ladder grab, centering, upward climb, top exit, and bottom exit work cleanly', () => {
  const lad = { id: 'test_lad', x: 500, w: 36, topY: 400, bottomY: 520, style: 'iron' as const };
  const playerAtBase = { x: 502, y: 476, w: 24, h: 44 };

  assert.equal(findLadderForPlayer([lad], playerAtBase)?.id, 'test_lad');
  assert.equal(findLadderForPlayer([lad], { x: 400, y: 476, w: 24, h: 44 }), null);

  // Climb upward several steps until reaching the top ledge
  let p = { ...playerAtBase };
  let detached = 'none';
  for (let i = 0; i < 60; i++) {
    const res = stepLadderClimb(p, lad, true, false, 0.02);
    p.x = res.x;
    p.y = res.y;
    if (res.detached !== 'none') {
      detached = res.detached;
      break;
    }
  }
  assert.equal(detached, 'top');
  assert.equal(p.y + p.h, lad.topY);
  // Centered close to ladder midline (500 + 18 - 12 = 506)
  assert.ok(Math.abs(p.x - 506) < 1.5);

  // Climb back down to bottom
  let pDown = { x: 506, y: 410, w: 24, h: 44 };
  let downDetached = 'none';
  for (let i = 0; i < 60; i++) {
    const res = stepLadderClimb(pDown, lad, false, true, 0.02);
    pDown.x = res.x;
    pDown.y = res.y;
    if (res.detached !== 'none') {
      downDetached = res.detached;
      break;
    }
  }
  assert.equal(downDetached, 'bottom');
  assert.equal(pDown.y + pDown.h, lad.bottomY);
});

test('T2: elevator closes doors, eases smoothly, carries player, arrives, and supports call button', () => {
  assert.equal(smoothstep(0), 0);
  assert.equal(smoothstep(0.5), 0.5);
  assert.equal(smoothstep(1), 1);

  const def = {
    id: 'test_lift',
    x: 1000,
    y: 520,
    endX: 1000,
    endY: 320,
    w: 100,
    h: 18,
    speed: 100,
    style: 'iron' as const,
  };
  const rt = createElevatorRuntime(def);
  assert.equal(rt.doorOpen, 1);

  // Riding from bottom station
  const pOnCab = { x: 1038, y: 476, w: 24, h: 44 };
  assert.equal(isPlayerStandingOnElevator(rt, pOnCab), true);
  const rideMatch = findElevatorInteraction([rt], pOnCab);
  assert.equal(rideMatch?.mode, 'ride');
  assert.equal(rideMatch?.nextTarget, 1);

  // Start moving upward
  rt.targetT = 1;
  rt.moving = true;
  let totalDy = 0;
  let arrived = false;
  for (let i = 0; i < 300; i++) {
    const step = stepElevator(rt, 0.016);
    totalDy += step.dy;
    if (step.arrived) {
      arrived = true;
      break;
    }
  }
  assert.equal(arrived, true);
  assert.equal(rt.moving, false);
  assert.equal(rt.y, 320);
  assert.equal(Math.round(totalDy), -200);

  // Call button at bottom station should summon lift back down
  const pAtBottom = { x: 1038, y: 476, w: 24, h: 44 };
  const callMatch = findElevatorInteraction([rt], pAtBottom);
  assert.equal(callMatch?.mode, 'call');
  assert.equal(callMatch?.nextTarget, 0);

  // Doors open smoothly while docked
  for (let i = 0; i < 30; i++) stepElevator(rt, 0.02);
  assert.equal(rt.doorOpen, 1);
});

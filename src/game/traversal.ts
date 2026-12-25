import type { AreaId, ElevatorDef, ElevatorRuntime, LadderDef, Rect } from './types';

export const LADDER_CLIMB_SPEED = 168;

/**
 * Pure placement tables for interactive ladders & elevators (additive T2 layer;
 * keeps baked AREAS coordinates in levels.ts untouched with 100% parity).
 */
export const AREA_LADDERS: Partial<Record<AreaId, LadderDef[]>> = {
  woods: [
    { id: 'woods_lad_1', x: 548, w: 36, topY: 416, bottomY: 520, style: 'wood' },
    { id: 'woods_lad_2', x: 716, w: 36, topY: 330, bottomY: 520, style: 'wood' },
    { id: 'woods_lad_3', x: 2322, w: 36, topY: 400, bottomY: 520, style: 'wood' },
  ],
  city: [
    { id: 'city_lad_1', x: 484, w: 36, topY: 396, bottomY: 520, style: 'iron' },
  ],
  station: [
    { id: 'station_lad_1', x: 444, w: 36, topY: 400, bottomY: 520, style: 'brass' },
  ],
  swamp: [
    { id: 'swamp_lad_1', x: 1954, w: 36, topY: 392, bottomY: 520, style: 'wood' },
  ],
  fortress: [
    { id: 'fort_lad_1', x: 484, w: 36, topY: 392, bottomY: 520, style: 'iron' },
  ],
};

export const AREA_ELEVATORS: Partial<Record<AreaId, ElevatorDef[]>> = {
  city: [
    {
      id: 'city_lift_1',
      x: 1872,
      y: 520,
      endX: 1872,
      endY: 292,
      w: 104,
      h: 18,
      speed: 145,
      style: 'iron',
    },
  ],
  fortress: [
    {
      id: 'fort_lift_1',
      x: 1898,
      y: 520,
      endX: 1898,
      endY: 290,
      w: 108,
      h: 18,
      speed: 150,
      style: 'brass',
    },
  ],
};

export function getAreaLadders(areaId: AreaId): LadderDef[] {
  return AREA_LADDERS[areaId] ?? [];
}

export function getAreaElevators(areaId: AreaId): ElevatorDef[] {
  return AREA_ELEVATORS[areaId] ?? [];
}

export function createElevatorRuntime(def: ElevatorDef): ElevatorRuntime {
  return {
    def,
    x: def.x,
    y: def.y,
    prevX: def.x,
    prevY: def.y,
    t: 0,
    targetT: 0,
    moving: false,
    doorOpen: 1,
  };
}

/** Smooth ease-in/out curve (cubic smoothstep) for comfortable lift acceleration. */
export function smoothstep(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

export function findLadderForPlayer(ladders: LadderDef[], p: Rect): LadderDef | null {
  const pCx = p.x + p.w / 2;
  const pBottom = p.y + p.h;
  for (const lad of ladders) {
    const withinX = pCx >= lad.x - 10 && pCx <= lad.x + lad.w + 10;
    const withinY = pBottom >= lad.topY - 8 && p.y <= lad.bottomY + 4;
    if (withinX && withinY) return lad;
  }
  return null;
}

export interface LadderStepResult {
  x: number;
  y: number;
  detached: 'none' | 'top' | 'bottom';
  moved: boolean;
}

export function stepLadderClimb(
  p: Rect,
  ladder: LadderDef,
  upHeld: boolean,
  downHeld: boolean,
  dt: number
): LadderStepResult {
  const targetX = ladder.x + ladder.w / 2 - p.w / 2;
  const snapAlpha = Math.min(1, dt * 16);
  const nextX = p.x + (targetX - p.x) * snapAlpha;

  const dir = (downHeld ? 1 : 0) - (upHeld ? 1 : 0);
  const nextY = p.y + dir * LADDER_CLIMB_SPEED * dt;

  // Exit cleanly onto upper ledge when player climbs above top rung
  if (dir < 0 && nextY + p.h <= ladder.topY + 4) {
    return {
      x: nextX,
      y: ladder.topY - p.h,
      detached: 'top',
      moved: true,
    };
  }

  // Exit cleanly onto ground when descending to the bottom
  if (dir > 0 && nextY + p.h >= ladder.bottomY - 2) {
    return {
      x: nextX,
      y: ladder.bottomY - p.h,
      detached: 'bottom',
      moved: true,
    };
  }

  const clampedY = Math.max(ladder.topY - p.h, Math.min(ladder.bottomY - p.h, nextY));
  return {
    x: nextX,
    y: clampedY,
    detached: 'none',
    moved: dir !== 0,
  };
}

export function stepElevator(
  rt: ElevatorRuntime,
  dt: number
): { dx: number; dy: number; arrived: boolean } {
  rt.prevX = rt.x;
  rt.prevY = rt.y;
  let arrived = false;

  const totalDist = Math.max(1, Math.hypot(rt.def.endX - rt.def.x, rt.def.endY - rt.def.y));
  const rate = rt.def.speed / totalDist;

  if (rt.moving) {
    // Doors close quickly before traveling
    rt.doorOpen = Math.max(0, rt.doorOpen - dt * 4.5);
    if (rt.doorOpen <= 0.08) {
      if (rt.t < rt.targetT) {
        rt.t = Math.min(rt.targetT, rt.t + rate * dt);
      } else if (rt.t > rt.targetT) {
        rt.t = Math.max(rt.targetT, rt.t - rate * dt);
      }
      if (rt.t === rt.targetT) {
        rt.moving = false;
        arrived = true;
      }
    }
  } else {
    rt.doorOpen = Math.min(1, rt.doorOpen + dt * 3.8);
  }

  const eased = smoothstep(rt.t);
  rt.x = rt.def.x + (rt.def.endX - rt.def.x) * eased;
  rt.y = rt.def.y + (rt.def.endY - rt.def.y) * eased;

  return {
    dx: rt.x - rt.prevX,
    dy: rt.y - rt.prevY,
    arrived,
  };
}

export interface ElevatorInteractMatch {
  runtime: ElevatorRuntime;
  mode: 'ride' | 'call';
  nextTarget: 0 | 1;
}

export function findElevatorInteraction(
  elevators: ElevatorRuntime[],
  p: Rect
): ElevatorInteractMatch | null {
  const pCx = p.x + p.w / 2;
  const pBottom = p.y + p.h;
  for (const rt of elevators) {
    const def = rt.def;
    const onCab =
      !rt.moving &&
      pCx >= rt.x - 10 &&
      pCx <= rt.x + def.w + 10 &&
      Math.abs(pBottom - rt.y) <= 18;
    if (onCab) {
      return { runtime: rt, mode: 'ride', nextTarget: rt.t < 0.5 ? 1 : 0 };
    }
    // Check bottom station call button
    const nearStart =
      Math.abs(pCx - (def.x + def.w / 2)) <= def.w * 0.72 + 28 &&
      Math.abs(pBottom - def.y) <= 36;
    if (nearStart && rt.t > 0.15) {
      return { runtime: rt, mode: 'call', nextTarget: 0 };
    }
    // Check top station call button
    const nearEnd =
      Math.abs(pCx - (def.endX + def.w / 2)) <= def.w * 0.72 + 28 &&
      Math.abs(pBottom - def.endY) <= 36;
    if (nearEnd && rt.t < 0.85) {
      return { runtime: rt, mode: 'call', nextTarget: 1 };
    }
  }
  return null;
}

export function isPlayerStandingOnElevator(rt: ElevatorRuntime, p: Rect): boolean {
  const pCx = p.x + p.w / 2;
  const pBottom = p.y + p.h;
  return (
    pCx >= rt.prevX - 4 &&
    pCx <= rt.prevX + rt.def.w + 4 &&
    Math.abs(pBottom - rt.prevY) <= 10
  );
}

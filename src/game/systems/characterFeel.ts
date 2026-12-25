/**
 * Shared platformer feel & locomotion physics helper (coyote time, jump buffering,
 * variable jump cut, accel/decel damping, squash-and-stretch, gait-synced footsteps).
 * Keeps Part II (The Way Back) and The Memory Museum 100% consistent with Part I.
 */

export interface FeelActor {
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  onGround: boolean;
  coyoteTimer: number;
  jumpBufferTimer: number;
  scaleX: number;
  scaleY: number;
  footstepDist: number;
  wasOnGround: boolean;
  animTime: number;
}

export interface FeelConfig {
  walkSpeed: number;
  runSpeed: number;
  accelGround: number;
  decelGround: number;
  accelAir: number;
  jumpVel: number;
  gravity: number;
  maxFallSpeed: number;
  coyoteMax: number;
  jumpBufferMax: number;
  stepStride: number;
}

export const DEFAULT_FEEL_CONFIG: FeelConfig = {
  walkSpeed: 235,
  runSpeed: 335,
  accelGround: 2400,
  decelGround: 2600,
  accelAir: 1500,
  jumpVel: -520,
  gravity: 1380,
  maxFallSpeed: 860,
  coyoteMax: 0.11,
  jumpBufferMax: 0.12,
  stepStride: 56,
};

export interface FeelInput {
  dir: -1 | 0 | 1;
  running: boolean;
  jumpJustPressed: boolean;
  jumpHeld: boolean;
}

export interface FeelStepResult {
  jumped: boolean;
  landed: boolean;
  landSpeed: number;
  footstep: boolean;
}

export function createFeelActor(x: number, y: number, w = 32, h = 46): FeelActor {
  return {
    x,
    y,
    w,
    h,
    vx: 0,
    vy: 0,
    facing: 1,
    onGround: false,
    coyoteTimer: 0,
    jumpBufferTimer: 0,
    scaleX: 1,
    scaleY: 1,
    footstepDist: 0,
    wasOnGround: false,
    animTime: 0,
  };
}

export function stepHorizontalAndJump(
  actor: FeelActor,
  input: FeelInput,
  dt: number,
  cfg: FeelConfig = DEFAULT_FEEL_CONFIG
): Pick<FeelStepResult, 'jumped'> {
  const safeDt = Math.min(0.05, Math.max(0.0001, dt));
  actor.wasOnGround = actor.onGround;

  // Coyote & jump buffer decay
  if (actor.onGround) {
    actor.coyoteTimer = cfg.coyoteMax;
  } else {
    actor.coyoteTimer = Math.max(0, actor.coyoteTimer - safeDt);
  }
  if (input.jumpJustPressed) {
    actor.jumpBufferTimer = cfg.jumpBufferMax;
  } else {
    actor.jumpBufferTimer = Math.max(0, actor.jumpBufferTimer - safeDt);
  }

  // Horizontal acceleration / friction
  const targetSpeed = input.dir * (input.running ? cfg.runSpeed : cfg.walkSpeed);
  const rate =
    input.dir === 0
      ? actor.onGround
        ? cfg.decelGround
        : cfg.accelAir * 0.45
      : actor.onGround
      ? cfg.accelGround
      : cfg.accelAir;

  if (actor.vx < targetSpeed) {
    actor.vx = Math.min(targetSpeed, actor.vx + rate * safeDt);
  } else if (actor.vx > targetSpeed) {
    actor.vx = Math.max(targetSpeed, actor.vx - rate * safeDt);
  }
  if (input.dir !== 0) {
    actor.facing = input.dir;
  }

  // Buffered + coyote jump
  let jumped = false;
  if (actor.jumpBufferTimer > 0 && actor.coyoteTimer > 0) {
    actor.vy = cfg.jumpVel;
    actor.onGround = false;
    actor.coyoteTimer = 0;
    actor.jumpBufferTimer = 0;
    actor.scaleX = 0.84;
    actor.scaleY = 1.18;
    jumped = true;
  }

  // Variable jump height cut when released while rising
  if (!input.jumpHeld && actor.vy < -160) {
    actor.vy *= Math.pow(0.45, safeDt * 18);
  }

  // Gravity
  actor.vy = Math.min(cfg.maxFallSpeed, actor.vy + cfg.gravity * safeDt);

  // Damp squash/stretch back toward (1, 1)
  const damp = 1 - Math.exp(-14 * safeDt);
  actor.scaleX += (1 - actor.scaleX) * damp;
  actor.scaleY += (1 - actor.scaleY) * damp;

  return { jumped };
}

export function finalizeFeelStep(
  actor: FeelActor,
  preLandingVy: number,
  dt: number,
  cfg: FeelConfig = DEFAULT_FEEL_CONFIG
): Omit<FeelStepResult, 'jumped'> {
  const safeDt = Math.min(0.05, Math.max(0.0001, dt));
  const landed = !actor.wasOnGround && actor.onGround && preLandingVy > 110;
  if (landed) {
    const impact = Math.min(1, preLandingVy / 650);
    actor.scaleX = 1 + 0.22 * impact;
    actor.scaleY = 1 - 0.2 * impact;
    actor.footstepDist = 0;
  }

  // Gait-synced footsteps (zero skating!)
  let footstep = false;
  const speedAbs = Math.abs(actor.vx);
  if (actor.onGround && speedAbs > 35) {
    actor.footstepDist += speedAbs * safeDt;
    if (actor.footstepDist >= cfg.stepStride) {
      actor.footstepDist -= cfg.stepStride;
      footstep = true;
    }
    actor.animTime += safeDt * (speedAbs / cfg.walkSpeed);
  } else {
    actor.footstepDist = cfg.stepStride * 0.6;
    actor.animTime += safeDt;
  }

  return { landed, landSpeed: landed ? preLandingVy : 0, footstep };
}

/**
 * Extracts crisp sprites from a chroma-keyed (#00FF00) grid sheet into an array of canvases.
 */
export function sliceChromaGridSheet(
  img: HTMLImageElement,
  cols: number,
  rows: number,
  count: number
): HTMLCanvasElement[] {
  const out: HTMLCanvasElement[] = [];
  const srcW = img.naturalWidth;
  const srcH = img.naturalHeight;
  if (!srcW || !srcH) return out;
  const cellW = Math.floor(srcW / cols);
  const cellH = Math.floor(srcH / rows);

  const off = document.createElement('canvas');
  off.width = srcW;
  off.height = srcH;
  const octx = off.getContext('2d', { willReadFrequently: true });
  if (!octx) return out;
  octx.drawImage(img, 0, 0);

  const data = octx.getImageData(0, 0, srcW, srcH);
  const d = data.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];
    const maxRB = r > b ? r : b;
    const greenExcess = g - maxRB;
    if (g > 105 && greenExcess > 44) {
      d[i + 3] = 0;
    } else if (g > 58 && greenExcess > 18) {
      d[i + 3] = Math.round(d[i + 3] * Math.max(0, 1 - (greenExcess - 18) / 28));
      d[i + 1] = Math.min(g, maxRB + 4);
    } else if (greenExcess > 10) {
      d[i + 1] = (g + maxRB) >> 1;
    }
  }
  octx.putImageData(data, 0, 0);

  for (let idx = 0; idx < count; idx++) {
    const c = idx % cols;
    const r = Math.floor(idx / cols);
    const sx = c * cellW;
    const sy = r * cellH;
    const cellData = octx.getImageData(sx, sy, cellW, cellH).data;
    let minX = cellW;
    let minY = cellH;
    let maxX = -1;
    let maxY = -1;
    for (let y = 0; y < cellH; y++) {
      for (let x = 0; x < cellW; x++) {
        if (cellData[(y * cellW + x) * 4 + 3] > 28) {
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX < minX || maxY < minY) {
      continue;
    }
    const tw = maxX - minX + 1;
    const th = maxY - minY + 1;
    const canvas = document.createElement('canvas');
    canvas.width = tw;
    canvas.height = th;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(off, sx + minX, sy + minY, tw, th, 0, 0, tw, th);
    }
    out.push(canvas);
  }
  return out;
}

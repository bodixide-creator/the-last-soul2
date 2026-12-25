import type { AreaId, BossId, Rect } from './types';

export const PLAYER_PHYSICS = {
  width: 24,
  height: 44,
  moveSpeed: 235,
  runSpeed: 280,
  accelGround: 1900,
  decelGround: 2200,
  accelAir: 1350,
  decelAir: 420,
  gravity: 1580,
  fallGravityMult: 1.28,
  maxFallSpeed: 640,
  jumpVelocity: -560,
  doubleJumpVelocity: -516,
  jumpCutMultiplier: 0.45,
  coyoteTime: 0.11,
  jumpBufferTime: 0.13,
  dashSpeed: 540,
  dashDuration: 0.18,
  dashCooldown: 0.65,
  attackLightDuration: 0.28,
  attackHeavyDuration: 0.46,
  attackLightDamage: 20,
  attackHeavyDamage: 38,
  soulPulseCost: 28,
  soulPulseCooldown: 1.25,
  soulPulseRadius: 150,
  soulPulseDamage: 24,
  soulPulseHeal: 18,
  invulnDuration: 0.85,
  maxHp: 100,
  maxSoul: 100,
} as const;

export const CAMPAIGN_AREA_ORDER: AreaId[] = [
  'prologue',
  'woods',
  'city',
  'station',
  'valley',
  'swamp',
  'fortress',
  'rooftop',
  'void',
  'ending',
];

export const ALL_BOSS_IDS: BossId[] = [
  'denial',
  'greed',
  'envy',
  'apathy',
  'wrath',
  'despair',
];

export function clampDt(rawDt: number): number {
  if (!Number.isFinite(rawDt) || rawDt < 0) return 0;
  return Math.min(rawDt, 0.05);
}

export function rectsOverlap(a: Rect, b: Rect): boolean {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

export function approach(current: number, target: number, delta: number): number {
  if (current < target) return Math.min(current + delta, target);
  if (current > target) return Math.max(current - delta, target);
  return target;
}

export interface MovingBody {
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  onGround: boolean;
  onWall: -1 | 0 | 1;
}

export interface SolidSurface extends Rect {
  oneWay?: boolean;
}

export function resolveAxisCollisions(
  body: MovingBody,
  dt: number,
  solids: SolidSurface[],
  worldWidth: number,
  dropThroughOneWay = false
): void {
  const prevBottom = body.y + body.h;

  // Horizontal pass
  body.x += body.vx * dt;
  body.onWall = 0;

  if (body.x < 8) {
    body.x = 8;
    body.vx = 0;
    body.onWall = -1;
  } else if (body.x + body.w > worldWidth - 8) {
    body.x = worldWidth - 8 - body.w;
    body.vx = 0;
    body.onWall = 1;
  }

  for (const s of solids) {
    if (s.oneWay) continue;
    if (rectsOverlap(body, s)) {
      if (body.vx > 0) {
        body.x = s.x - body.w;
        body.vx = 0;
        body.onWall = 1;
      } else if (body.vx < 0) {
        body.x = s.x + s.w;
        body.vx = 0;
        body.onWall = -1;
      }
    }
  }

  // Vertical pass
  body.y += body.vy * dt;
  body.onGround = false;

  for (const s of solids) {
    if (s.oneWay) {
      if (dropThroughOneWay) continue;
      if (
        body.vy >= 0 &&
        prevBottom <= s.y + 8 &&
        body.x + body.w > s.x + 2 &&
        body.x < s.x + s.w - 2 &&
        body.y + body.h >= s.y &&
        body.y + body.h <= s.y + Math.max(18, body.vy * dt + 12)
      ) {
        body.y = s.y - body.h;
        body.vy = 0;
        body.onGround = true;
      }
      continue;
    }

    if (rectsOverlap(body, s)) {
      if (body.vy > 0) {
        body.y = s.y - body.h;
        body.vy = 0;
        body.onGround = true;
      } else if (body.vy < 0) {
        body.y = s.y + s.h;
        body.vy = 0;
      }
    }
  }
}

export function isBossArenaLocked(
  boss: { active: boolean; defeated: boolean } | null | undefined
): boolean {
  return Boolean(boss && boss.active && !boss.defeated);
}

export function clampPlayerToBossArena(
  body: { x: number; w: number; vx: number; onWall: -1 | 0 | 1 },
  arenaMinX: number,
  arenaMaxX: number
): void {
  const maxX = Math.max(arenaMinX, arenaMaxX - body.w);
  if (body.x < arenaMinX) {
    body.x = arenaMinX;
    if (body.vx < 0) body.vx = 0;
    body.onWall = -1;
  } else if (body.x > maxX) {
    body.x = maxX;
    if (body.vx > 0) body.vx = 0;
    body.onWall = 1;
  }
}

export function applyVariableJumpCut(vy: number, jumpReleased: boolean): number {
  if (jumpReleased && vy < -80) {
    return vy * PLAYER_PHYSICS.jumpCutMultiplier;
  }
  return vy;
}

export function canExecuteJump(
  onGround: boolean,
  coyoteTimer: number,
  jumpsRemaining: number
): 'ground' | 'double' | null {
  if (onGround || coyoteTimer > 0) return 'ground';
  if (jumpsRemaining > 0) return 'double';
  return null;
}

export function getMaxHorizontalJumpDistance(): number {
  const airTime = (2 * Math.abs(PLAYER_PHYSICS.jumpVelocity)) / PLAYER_PHYSICS.gravity;
  return PLAYER_PHYSICS.moveSpeed * airTime;
}

export function getMaxJumpHeight(withDoubleJump = false): number {
  const single =
    (PLAYER_PHYSICS.jumpVelocity * PLAYER_PHYSICS.jumpVelocity) /
    (2 * PLAYER_PHYSICS.gravity);
  if (!withDoubleJump) return single;
  const dbl =
    (PLAYER_PHYSICS.doubleJumpVelocity * PLAYER_PHYSICS.doubleJumpVelocity) /
    (2 * PLAYER_PHYSICS.gravity);
  return single + dbl * 0.9;
}

export function computeBossPhase(
  bossId: BossId,
  hp: number,
  maxHp: number
): number {
  if (maxHp <= 0) return 1;
  const ratio = Math.max(0, Math.min(1, hp / maxHp));
  if (bossId === 'despair') {
    if (ratio > 0.75) return 1;
    if (ratio > 0.5) return 2;
    if (ratio > 0.25) return 3;
    return 4;
  }
  if (ratio > 0.55) return 1;
  return 2;
}

export function calculateCampaignProgress(
  areaId: AreaId,
  defeatedBosses: BossId[],
  collectedMemories: string[],
  totalMemories = 15
): number {
  const areaIdx = Math.max(0, CAMPAIGN_AREA_ORDER.indexOf(areaId));
  const areaShare = (areaIdx / (CAMPAIGN_AREA_ORDER.length - 1)) * 45;
  const bossShare = (Math.min(defeatedBosses.length, ALL_BOSS_IDS.length) / ALL_BOSS_IDS.length) * 40;
  const memShare = (Math.min(collectedMemories.length, totalMemories) / Math.max(1, totalMemories)) * 15;
  return Math.max(0, Math.min(100, Math.round(areaShare + bossShare + memShare)));
}

export function computeAttackDamage(
  baseDamage: number,
  isHeavy: boolean,
  isDashAttack: boolean,
  bossShielded: boolean
): number {
  let dmg = baseDamage;
  if (isHeavy) dmg *= 1.0;
  if (isDashAttack) dmg *= 1.2;
  if (bossShielded) dmg *= isHeavy ? 0.55 : 0.2;
  return Math.max(1, Math.round(dmg));
}

export {
  BOSS_DAMAGE_TABLE,
  ENEMY_PROFILES,
  getAreaEnemyDamage,
  getBossDamage,
  getSoulDropCount,
  type BossDamageProfile,
  type EnemyProfile,
} from './enemyData';

export const SOUL_REWARD_CONFIG = {
  healPerOrb: 4,
  soulPerOrb: 12,
  soulsPerLanternTier: 10,
  bonusDamagePerTier: 2,
  maxLanternBonusDamage: 12,
  mendCostSouls: 15,
  mendHealAmount: 35,
  magnetRadius: 170,
  collectRadius: 28,
} as const;

export const PS_GAMEPAD_ACTION_MAP = {
  0: 'jump', // Cross (✕) -> Jump & skip dialogue
  1: 'interact', // Circle (○) -> Interact & advance dialogue
  2: 'attack', // Square (□) -> Light Sword
  3: 'heavyAttack', // Triangle (△) -> Heavy Sword
  4: 'bag', // L1 -> Open/Close Bag
  5: 'switchWeapon', // R1 -> Switch Weapon
  6: 'prevWeapon', // L2 -> Previous Weapon
  7: 'nextWeapon', // R2 -> Next Weapon
  9: 'pause', // Options
} as const;

export function computeLanternBonusDamage(soulsCollected: number): number {
  if (!Number.isFinite(soulsCollected) || soulsCollected <= 0) return 0;
  const tiers = Math.floor(soulsCollected / SOUL_REWARD_CONFIG.soulsPerLanternTier);
  return Math.min(SOUL_REWARD_CONFIG.maxLanternBonusDamage, tiers * SOUL_REWARD_CONFIG.bonusDamagePerTier);
}

export function canMendWithSouls(hp: number, maxHp: number, soulsCollected: number): boolean {
  return (
    soulsCollected >= SOUL_REWARD_CONFIG.mendCostSouls &&
    hp > 0 &&
    hp < maxHp
  );
}

export function formatPlaytime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  const hrs = Math.floor(mins / 60);
  if (hrs > 0) {
    return `${hrs}:${String(mins % 60).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

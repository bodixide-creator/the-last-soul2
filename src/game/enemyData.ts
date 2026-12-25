import type { BossId, EnemyKind } from './types';

export interface EnemyProfile {
  kind: EnemyKind;
  w: number;
  h: number;
  maxHp: number;
  patrolSpeed: number;
  chaseSpeedMult: number;
  lungeSpeed: number;
  attackWindup: number;
  attackDuration: number;
  attackCooldown: number;
  attackRange: number;
  hitRangeBonus: number;
  baseDamage: number;
  defense: number;
  soulDrops: number;
  flying: boolean;
  projectileSpeed?: number;
  projectileVy?: number;
  projectileGravity?: number;
  projectileColor?: string;
}

/**
 * Single source of truth for all regular enemy stats, dimensions, speeds,
 * damage scaling bases, and combat timings across The Last Soul.
 * Exact parity values unified from engine.ts and physics.ts (T0).
 */
export const ENEMY_PROFILES: Record<EnemyKind, EnemyProfile> = {
  watcher: {
    kind: 'watcher',
    w: 24,
    h: 56,
    maxHp: 62,
    patrolSpeed: 58,
    chaseSpeedMult: 1.15,
    lungeSpeed: 220,
    attackWindup: 0.44,
    attackDuration: 0.28,
    attackCooldown: 1.35,
    attackRange: 110,
    hitRangeBonus: 14,
    baseDamage: 12,
    defense: 0,
    soulDrops: 2,
    flying: false,
  },
  fleer: {
    kind: 'fleer',
    w: 22,
    h: 36,
    maxHp: 28,
    patrolSpeed: 45,
    chaseSpeedMult: 1.0,
    lungeSpeed: 175, // flee speed
    attackWindup: 0,
    attackDuration: 0,
    attackCooldown: 0,
    attackRange: 220, // flee trigger radius
    hitRangeBonus: 0,
    baseDamage: 8,
    defense: 0,
    soulDrops: 2,
    flying: true,
  },
  charger: {
    kind: 'charger',
    w: 34,
    h: 36,
    maxHp: 56,
    patrolSpeed: 78,
    chaseSpeedMult: 1.15,
    lungeSpeed: 320,
    attackWindup: 0.44,
    attackDuration: 0.36,
    attackCooldown: 1.35,
    attackRange: 290,
    hitRangeBonus: 14,
    baseDamage: 14,
    defense: 0,
    soulDrops: 3,
    flying: false,
  },
  spitter: {
    kind: 'spitter',
    w: 28,
    h: 48,
    maxHp: 50,
    patrolSpeed: 45,
    chaseSpeedMult: 1.0,
    lungeSpeed: 80, // retreat speed
    attackWindup: 0.55,
    attackDuration: 0.28,
    attackCooldown: 2.2,
    attackRange: 380,
    hitRangeBonus: 0,
    baseDamage: 13,
    defense: 0,
    soulDrops: 2,
    flying: true,
    projectileSpeed: 230,
    projectileVy: -95,
    projectileGravity: 210,
    projectileColor: '#b494d4',
  },
  sentinel: {
    kind: 'sentinel',
    w: 30,
    h: 62,
    maxHp: 90,
    patrolSpeed: 42,
    chaseSpeedMult: 1.15,
    lungeSpeed: 120,
    attackWindup: 0.62,
    attackDuration: 0.28,
    attackCooldown: 1.8,
    attackRange: 110,
    hitRangeBonus: 30,
    baseDamage: 18,
    defense: 0,
    soulDrops: 4,
    flying: false,
  },
};

export interface BossDamageProfile {
  level: number;
  melee: number;
  heavy: number;
  projectile: number;
  hazard: number;
}

/**
 * Progressive damage scaling across all 6 Shadow Bosses.
 * Boss 2 (Greed) and Boss 4 (Apathy) are noticeably stronger with heavy close/far punish attacks.
 */
export const BOSS_DAMAGE_TABLE: Record<BossId, BossDamageProfile> = {
  denial: { level: 1, melee: 16, heavy: 20, projectile: 13, hazard: 15 },
  greed: { level: 2, melee: 26, heavy: 31, projectile: 21, hazard: 26 },
  envy: { level: 3, melee: 27, heavy: 32, projectile: 22, hazard: 27 },
  apathy: { level: 4, melee: 33, heavy: 38, projectile: 27, hazard: 32 },
  wrath: { level: 5, melee: 36, heavy: 42, projectile: 29, hazard: 36 },
  despair: { level: 6, melee: 39, heavy: 45, projectile: 31, hazard: 39 },
};

export function getBossDamage(
  bossId: BossId,
  attackType: 'melee' | 'heavy' | 'projectile' | 'hazard',
  phase = 1
): number {
  const profile = BOSS_DAMAGE_TABLE[bossId];
  const base = profile[attackType];
  const phaseMult = phase >= 4 ? 1.18 : phase >= 3 ? 1.12 : phase >= 2 ? 1.08 : 1;
  return Math.round(base * phaseMult);
}

/**
 * Scales regular enemy damage upward cleanly with area level index.
 */
export function getAreaEnemyDamage(kind: EnemyKind, areaIndex: number): number {
  const base = ENEMY_PROFILES[kind].baseDamage;
  const clampedStage = Math.max(1, Math.min(8, areaIndex));
  const stageBonus = (clampedStage - 1) * 2.5;
  return Math.round(base + stageBonus);
}

export function getSoulDropCount(kind: EnemyKind | 'boss'): number {
  if (kind === 'boss') return 10;
  return ENEMY_PROFILES[kind].soulDrops;
}

import assert from 'node:assert/strict';
import test from 'node:test';
import { BOSS_DAMAGE_TABLE, ENEMY_PROFILES } from './enemyData';
import { BESTIARY_ENTRIES, isBestiaryEntryUnlocked } from './systems/bestiary';
import type { BossId, EnemyKind } from './types';

const SLANG_TOKENS = ['إيه', 'ايه', 'ده', 'دي', 'مش', 'عاوز', 'عشان', 'ازيك', 'إزيك', 'بتاع', 'كدا'];

test('T9: bestiary covers all 5 regular enemies and all 6 shadow bosses with unique IDs', () => {
  const enemies = BESTIARY_ENTRIES.filter((e) => e.category === 'enemy');
  const bosses = BESTIARY_ENTRIES.filter((e) => e.category === 'boss');
  assert.equal(enemies.length, 5);
  assert.equal(bosses.length, 6);

  const ids = new Set(BESTIARY_ENTRIES.map((e) => e.id));
  assert.equal(ids.size, 11);

  for (const entry of BESTIARY_ENTRIES) {
    assert.ok(entry.hp > 0 && entry.damage > 0, `${entry.id} stats must be positive`);
    const arText = `${entry.nameAr} ${entry.roleAr} ${entry.regionAr} ${entry.tacticAr} ${entry.loreAr}`;
    for (const token of SLANG_TOKENS) {
      assert.ok(
        !new RegExp(`(^|\\s|[،.])(${token})(\\s|[،.!؟]|$)`).test(arText),
        `bestiary ${entry.id} contains slang token "${token}"`
      );
    }
  }
});

test('T9: bestiary stats stay synchronized with ENEMY_PROFILES and BOSS_DAMAGE_TABLE', () => {
  for (const entry of BESTIARY_ENTRIES) {
    if (entry.category === 'enemy') {
      const profile = ENEMY_PROFILES[entry.id as EnemyKind];
      assert.equal(entry.hp, profile.maxHp, `${entry.id} hp mismatch`);
      assert.equal(entry.damage, profile.baseDamage, `${entry.id} dmg mismatch`);
    } else {
      const dmg = BOSS_DAMAGE_TABLE[entry.id as BossId];
      assert.equal(entry.damage, dmg.melee, `${entry.id} boss melee dmg mismatch`);
    }
  }
});

test('T9: isBestiaryEntryUnlocked unlocks on encounter or boss defeat', () => {
  const watcher = BESTIARY_ENTRIES.find((e) => e.id === 'watcher')!;
  const denial = BESTIARY_ENTRIES.find((e) => e.id === 'denial')!;

  assert.equal(isBestiaryEntryUnlocked(watcher, [], []), false);
  assert.equal(isBestiaryEntryUnlocked(watcher, ['watcher'], []), true);
  assert.equal(isBestiaryEntryUnlocked(denial, [], []), false);
  assert.equal(isBestiaryEntryUnlocked(denial, ['denial'], []), true);
  assert.equal(isBestiaryEntryUnlocked(denial, [], ['denial']), true);
});

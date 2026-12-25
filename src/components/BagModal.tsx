import React, { useEffect, useState } from 'react';
import { Flame, Heart, Lock, Sparkles, Sword, BookOpen, Package, Skull } from 'lucide-react';
import { ALL_MEMORIES } from '../game/levels';
import { UI_STRINGS } from '../game/localization';
import { SOUL_REWARD_CONFIG } from '../game/physics';
import { getSpritePack, onSpritePackReady } from '../game/spriteImages';
import { BESTIARY_ENTRIES, isBestiaryEntryUnlocked } from '../game/systems/bestiary';
import { WEAPONS, WEAPON_ORDER } from '../game/weapons';
import type { HudSnapshot, Language, WeaponId } from '../game/types';
import { MemoriesPuzzleBoard } from './MemoriesBoard';
import { BestiarySprite } from './BestiarySprite';
import { ModalShell, OverlayButton } from './Overlays';

export const BagModal: React.FC<{
  hud: HudSnapshot;
  lang: Language;
  onSelectWeapon: (id: WeaponId) => void;
  onMend: () => void;
  onClose: () => void;
}> = ({ hud, lang, onSelectWeapon, onMend, onClose }) => {
  const ui = UI_STRINGS[lang];
  const isRtl = lang === 'ar';
  const [tab, setTab] = useState<'weapons' | 'memories' | 'items' | 'bestiary'>('weapons');
  const [weaponUrls, setWeaponUrls] = useState<Partial<Record<WeaponId, string>>>(
    () => ({ ...getSpritePack().weaponIconUrls })
  );

  useEffect(() => {
    return onSpritePackReady((pack) => {
      setWeaponUrls({ ...pack.weaponIconUrls });
    });
  }, []);

  const unlockedBestiaryCount = BESTIARY_ENTRIES.filter((entry) =>
    isBestiaryEntryUnlocked(entry, hud.encounteredEnemies, hud.defeatedBosses)
  ).length;

  const tabs: { id: 'weapons' | 'memories' | 'items' | 'bestiary'; label: string; count?: string; icon: React.ReactNode }[] = [
    {
      id: 'weapons',
      label: ui.bagWeaponsTab,
      count: `${hud.unlockedWeapons.length}/${WEAPON_ORDER.length}`,
      icon: <Sword className="w-3.5 h-3.5" />,
    },
    {
      id: 'memories',
      label: ui.bagMemoriesTab,
      count: `${hud.collectedMemories.length}/${ALL_MEMORIES.length}`,
      icon: <BookOpen className="w-3.5 h-3.5" />,
    },
    {
      id: 'items',
      label: ui.bagItemsTab,
      icon: <Package className="w-3.5 h-3.5" />,
    },
    {
      id: 'bestiary',
      label: ui.bagBestiaryTab,
      count: `${unlockedBestiaryCount}/${BESTIARY_ENTRIES.length}`,
      icon: <Skull className="w-3.5 h-3.5" />,
    },
  ];

  return (
    <ModalShell
      title={`${ui.bagLabel} · ${hud.isPlayStationController ? 'L1' : 'I'}`}
      lang={lang}
      maxWidth="max-w-2xl"
    >
      {/* Sleek horizontal tab bar */}
      <div className="flex items-center gap-2 mb-4 pb-2 border-b border-[#d6cfc2]/12 overflow-x-auto">
        {tabs.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              data-testid={`bag-tab-${t.id}`}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs border transition-colors whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-[#dfdace] text-[#0c0e12] border-[#dfdace] font-semibold'
                  : 'bg-transparent text-[#bfb9ae] border-[#d6cfc2]/20 hover:border-[#d6cfc2]/45'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
              {t.count && (
                <span className={`font-mono text-[10px] tabular-nums ${active ? 'text-[#282b33]' : 'text-[#8c877f]'}`}>
                  {t.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Weapons Arsenal */}
      {tab === 'weapons' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
          {WEAPON_ORDER.map((wid) => {
            const w = WEAPONS[wid];
            const unlocked = hud.unlockedWeapons.includes(wid);
            const active = hud.activeWeaponId === wid;
            const url = weaponUrls[wid];
            return (
              <div
                key={wid}
                className={`p-3 border transition-colors flex flex-col justify-between gap-2 ${
                  active
                    ? 'border-[#e8dfc8] bg-[#1a1e28]'
                    : unlocked
                    ? 'border-[#d6cfc2]/22 bg-[#12151c]'
                    : 'border-[#d6cfc2]/10 bg-[#0d0f14] opacity-55'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 shrink-0 flex items-center justify-center border border-[#d6cfc2]/16 bg-[#0a0c10]">
                    {url ? (
                      <img
                        src={url}
                        alt={isRtl ? w.nameAr : w.nameEn}
                        className={`w-10 h-10 object-contain ${unlocked ? '' : 'grayscale opacity-35'}`}
                      />
                    ) : unlocked ? (
                      <Sword className="w-5 h-5 text-[#dfdace]" />
                    ) : (
                      <Lock className="w-4 h-4 text-[#78746d]" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display-auto text-sm text-[#ece6da] truncate">
                        {unlocked ? (isRtl ? w.nameAr : w.nameEn) : ui.undiscoveredLabel}
                      </span>
                      {active && (
                        <span className="text-[10px] font-mono text-[#ecd69e] shrink-0">
                          {ui.equippedLabel}
                        </span>
                      )}
                    </div>
                    {unlocked ? (
                      <>
                        <p className="text-[11px] text-[#9ec4e6] mt-0.5 leading-snug">
                          {isRtl ? w.perkAr : w.perkEn}
                        </p>
                        <p className="text-[10px] text-[#989389] mt-1 leading-snug line-clamp-2">
                          {isRtl ? w.loreAr : w.loreEn}
                        </p>
                      </>
                    ) : (
                      <p className="text-[11px] text-[#6d6a64] mt-1">
                        {isRtl ? 'استكشف العالم للعثور عليه.' : 'Explore the realms to recover it.'}
                      </p>
                    )}
                  </div>
                </div>

                {unlocked && (
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#d6cfc2]/10">
                    <div className="flex items-center gap-3 text-[10px] font-mono tabular-nums text-[#bdb7ac]">
                      <span>{ui.damageLabel} {w.lightDamage + hud.lanternBonusDamage}</span>
                      <span>{ui.heavyLabel} {w.heavyDamage + hud.lanternBonusDamage}</span>
                      <span>{ui.reachLabel} {w.reach}</span>
                    </div>
                    <button
                      type="button"
                      disabled={active}
                      onClick={() => onSelectWeapon(wid)}
                      className={`px-2.5 py-1 text-[11px] border cursor-pointer disabled:cursor-default ${
                        active
                          ? 'border-[#dfdace]/30 text-[#dfdace]/60'
                          : 'border-[#dfdace]/55 text-[#f2ece0] hover:bg-[#dfdace] hover:text-[#0c0e12] transition-colors'
                      }`}
                    >
                      {active ? ui.equippedLabel : ui.equipLabel}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Tab 2: Interlocking Jigsaw Puzzle Memories */}
      {tab === 'memories' && (
        <MemoriesPuzzleBoard lang={lang} collectedIds={hud.collectedMemories} />
      )}

      {/* Tab 3: Lantern, Souls & Relics */}
      {tab === 'items' && (
        <div className="space-y-3 mb-4">
          <div className="p-3.5 border border-[#d6cfc2]/18 bg-[#12151c] flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 flex items-center justify-center border border-[#c9b99b]/35 bg-[#1b1a16] text-[#f2d694]">
                <Flame className="w-5 h-5" />
              </div>
              <div>
                <div className="font-display-auto text-sm text-[#ece6da]">
                  {ui.soulsLabel}: <span className="font-mono tabular-nums text-[#b8e2ff]">{hud.soulsCollected}</span>
                </div>
                <div className="text-[11px] text-[#a59f94] mt-0.5">
                  {ui.lanternTierLabel}: <span className="font-mono text-[#f2d694]">+{hud.lanternBonusDamage}</span>{' '}
                  {isRtl ? '(كل 10 أرواح تزيد الضرر)' : '(+2 damage every 10 souls)'}
                </div>
              </div>
            </div>
            <button
              type="button"
              disabled={!hud.canMend}
              onClick={onMend}
              className="px-3 py-1.5 text-xs border border-[#f5d590]/55 text-[#f5e3be] hover:bg-[#f5d590]/20 disabled:opacity-35 disabled:cursor-not-allowed flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <Heart className="w-3.5 h-3.5" />
              <span>
                {ui.mendAction} ({SOUL_REWARD_CONFIG.mendCostSouls})
              </span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="p-3 border border-[#d6cfc2]/14 bg-[#10131a]">
              <div className="text-[10px] tracking-[0.12em] text-[#8d8a84] mb-1">
                {ui.bossesSilencedLabel}
              </div>
              <div className="font-mono text-lg tabular-nums text-[#eae5da]">
                {hud.defeatedBosses.length} / 6
              </div>
            </div>
            <div className="p-3 border border-[#d6cfc2]/14 bg-[#10131a]">
              <div className="text-[10px] tracking-[0.12em] text-[#8d8a84] mb-1">
                {ui.memoriesCollectedLabel}
              </div>
              <div className="font-mono text-lg tabular-nums text-[#eae5da]">
                {hud.collectedMemories.length} / {ALL_MEMORIES.length}
              </div>
            </div>
            <div className="p-3 border border-[#d6cfc2]/14 bg-[#10131a] col-span-2 sm:col-span-1">
              <div className="text-[10px] tracking-[0.12em] text-[#8d8a84] mb-1 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-[#c9b99b]" />
                <span>{ui.progress}</span>
              </div>
              <div className="font-mono text-lg tabular-nums text-[#eae5da]">
                {hud.progressPercent}%
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Bestiary Encyclopedia */}
      {tab === 'bestiary' && (
        <div className="space-y-4 mb-4">
          {(['enemy', 'boss'] as const).map((group) => {
            const entries = BESTIARY_ENTRIES.filter((e) => e.category === group);
            return (
              <div key={group}>
                <div className="text-[11px] font-display-auto tracking-[0.14em] text-[#c9b99b] mb-2">
                  {group === 'enemy' ? ui.bestiaryEnemiesGroup : ui.bestiaryBossesGroup}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {entries.map((entry) => {
                    const unlocked = isBestiaryEntryUnlocked(
                      entry,
                      hud.encounteredEnemies,
                      hud.defeatedBosses
                    );
                    const defeatedCount =
                      group === 'boss'
                        ? hud.defeatedBosses.includes(entry.id as HudSnapshot['defeatedBosses'][number])
                          ? 1
                          : 0
                        : hud.defeatedEnemyCounts[entry.id] ?? 0;
                    return (
                      <div
                        key={entry.id}
                        className={`p-3 border transition-colors ${
                          unlocked
                            ? group === 'boss'
                              ? 'border-[#d6b77f]/30 bg-[#15141a]'
                              : 'border-[#d6cfc2]/20 bg-[#12151c]'
                            : 'border-[#d6cfc2]/10 bg-[#0d0f14] opacity-60'
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <BestiarySprite id={entry.id} category={entry.category} unlocked={unlocked} />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <div className="font-display-auto text-sm text-[#ece6da] truncate">
                                  {unlocked ? (isRtl ? entry.nameAr : entry.nameEn) : ui.undiscoveredLabel}
                                </div>
                                <div className="text-[10px] text-[#9b958b] mt-0.5 leading-snug">
                                  {unlocked
                                    ? `${isRtl ? entry.roleAr : entry.roleEn} · ${isRtl ? entry.regionAr : entry.regionEn}`
                                    : ui.bestiaryLockedHint}
                                </div>
                              </div>
                              {!unlocked && <Lock className="w-3.5 h-3.5 text-[#78746d] shrink-0 mt-0.5" />}
                            </div>
                          </div>
                        </div>

                        {unlocked && (
                          <>
                            <p className="text-[10.5px] text-[#bdb7ac] mt-2 leading-relaxed">
                              {isRtl ? entry.loreAr : entry.loreEn}
                            </p>
                            <p className="text-[10px] text-[#9ec4e6] mt-1.5 leading-snug">
                              {ui.bestiaryTacticLabel}: {isRtl ? entry.tacticAr : entry.tacticEn}
                            </p>
                            <div className="flex items-center gap-3 text-[10px] font-mono tabular-nums text-[#cfc9be] mt-2 pt-2 border-t border-[#d6cfc2]/10">
                              <span>{ui.bestiaryHpLabel} {entry.hp}</span>
                              <span>{ui.bestiaryDmgLabel} {entry.damage}</span>
                              <span>{ui.bestiaryDefeatedLabel} {defeatedCount}</span>
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="flex items-center justify-between gap-3">
        <span className="text-[11px] text-[#8d8a84]">
          {tab === 'memories' && hud.collectedMemories.length > 0 ? ui.puzzleSelectHint : ''}
        </span>
        <OverlayButton onClick={onClose}>{ui.close}</OverlayButton>
      </div>
    </ModalShell>
  );
};

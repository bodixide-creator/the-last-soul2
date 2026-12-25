import React, { useEffect, useState } from 'react';
import { Backpack, Gamepad2, Pause, Volume2, VolumeX } from 'lucide-react';
import { ALL_MEMORIES } from '../game/levels';
import { UI_STRINGS } from '../game/localization';
import { LETTER_PARCHMENT_URL, getSpritePack, onSpritePackReady } from '../game/spriteImages';
import { WEAPONS, WEAPON_ORDER } from '../game/weapons';
import { UnifiedDialogueBox } from './UnifiedDialogueBox';
import type { HudSnapshot, Language, WeaponId } from '../game/types';

interface GameHudProps {
  hud: HudSnapshot;
  lang: Language;
  muted: boolean;
  subtitles: boolean;
  onToggleMute: () => void;
  onOpenPause: () => void;
  onOpenBag: () => void;
  onAdvanceDialogue: () => void;
  onSelectWeapon: (id: WeaponId) => void;
  onMend: () => void;
  onDismissChestPopup?: () => void;
}

export const GameHud: React.FC<GameHudProps> = ({
  hud,
  lang,
  muted,
  subtitles,
  onToggleMute,
  onOpenPause,
  onOpenBag,
  onAdvanceDialogue,
  onSelectWeapon,
  onMend,
  onDismissChestPopup,
}) => {
  const ui = UI_STRINGS[lang];
  const isRtl = lang === 'ar';
  const showPlayChrome = hud.mode === 'playing' || hud.mode === 'dialogue';
  const [weaponUrls, setWeaponUrls] = useState<Partial<Record<WeaponId, string>>>(
    () => ({ ...getSpritePack().weaponIconUrls })
  );
  const [heroPortraitUrl, setHeroPortraitUrl] = useState<string | undefined>(
    () => getSpritePack().heroPortraitUrl
  );

  useEffect(() => {
    return onSpritePackReady((pack) => {
      setWeaponUrls({ ...pack.weaponIconUrls });
      setHeroPortraitUrl(pack.heroPortraitUrl);
    });
  }, []);

  if (hud.mode === 'intro') {
    return (
      <div
        className="fixed inset-0 pointer-events-none flex items-center justify-center px-8"
        dir={isRtl ? 'rtl' : 'ltr'}
      >
        {hud.introPhase?.active && (
          <div
            style={{ opacity: hud.introPhase.opacity }}
            className="text-center max-w-2xl space-y-4"
          >
            <p className="font-mono text-[11px] tracking-[0.28em] text-[#c9b99b]/80 uppercase">
              {isRtl ? 'الساعة ٠٣:٠٠ · غرفة هادئة' : '03:00 AM · A QUIET ROOM'}
            </p>
            <p className="font-display-auto text-2xl md:text-3xl tracking-wide text-[#f0e9dc] leading-relaxed">
              {ui.introQuote}
            </p>
            <p className="text-sm md:text-base text-[#b9b0a1] leading-relaxed">
              {isRtl
                ? 'بعد رحيل والده، احتمى كريم بساعات العمل والصمت. وفي العاشرة والربع ليلة العاصفة، قلب هاتفه ولم يُجب.'
                : 'After losing his father, Karim hid behind late shifts and silence. At 10:15 PM during the storm, he flipped his phone face-down.'}
            </p>
          </div>
        )}
      </div>
    );
  }

  if (hud.mode === 'ending') {
    const ep = hud.endingPhase;
    if (!ep) return null;
    if (ep.stage === 'quote' || ep.stage === 'title') {
      return (
        <div
          className="fixed inset-0 flex flex-col items-center justify-center text-[#1a1816] px-8 transition-opacity duration-700"
          style={{
            background:
              'linear-gradient(180deg, #f8e8d2 0%, #f5efe7 48%, #e9edf2 100%)',
          }}
          dir={isRtl ? 'rtl' : 'ltr'}
        >
          {ep.stage === 'quote' ? (
            <div className="text-center space-y-6 max-w-2xl animate-subtle-in">
              <p className="font-display-auto text-2xl md:text-3xl tracking-wide leading-relaxed text-[#1f1b17]">
                {ui.endingQuote1}
              </p>
              {ep.quoteIndex >= 2 && (
                <p className="font-display-auto text-xl md:text-2xl tracking-wide leading-relaxed text-[#3a3026] animate-subtle-in">
                  {ui.endingQuote2}
                </p>
              )}
              {ep.quoteIndex >= 3 && (
                <p className="font-display-auto text-xl md:text-2xl tracking-wide leading-relaxed text-[#6b4d2e] animate-subtle-in">
                  {ui.endingQuote3}
                </p>
              )}
            </div>
          ) : (
            <div className="text-center space-y-6 animate-subtle-in">
              <h1 className="font-display-auto text-3xl md:text-5xl tracking-[0.22em] text-[#1a1714]">
                {ui.endingEnd}
              </h1>
              <p className="text-base md:text-lg text-[#4c4033] max-w-lg mx-auto leading-relaxed">
                {ui.endingQuote3}
              </p>
              <p className="text-sm text-[#665e54] tabular-nums">
                {ui.memoriesCollectedLabel}: {hud.collectedMemories.length} / {ALL_MEMORIES.length}
              </p>
            </div>
          )}
        </div>
      );
    }
    return null;
  }

  if (!showPlayChrome) return null;

  const hpPct = Math.max(0, Math.min(100, (hud.hp / hud.maxHp) * 100));
  const ghostPct = Math.max(0, Math.min(100, (hud.ghostHp / hud.maxHp) * 100));
  const soulPct = Math.max(0, Math.min(100, (hud.soul / hud.maxSoul) * 100));

  const speakerColor = (speaker: string) => {
    switch (speaker) {
      case 'mother':
        return '#b8d4ed';
      case 'love':
        return '#c6c9eb';
      case 'hero':
        return '#e6dfc8';
      case 'wrath':
        return '#d9726c';
      case 'envy':
        return '#b9a2db';
      case 'apathy':
        return '#9db598';
      case 'greed':
        return '#d4ba85';
      case 'despair':
        return '#edf1f7';
      default:
        return '#b5c6d6';
    }
  };

  return (
    <div className="fixed inset-0 pointer-events-none flex flex-col justify-between p-2.5 lg:p-5" dir={isRtl ? 'rtl' : 'ltr'}>
      {/* Top Row: Vitality/Soul cluster (start) + Compact Stage Bar (center) + Utility icons (end) */}
      <div className="flex items-start justify-between gap-3">
        {/* Classic Retro Transparent Vitality & Soul Cluster with Side Hero Portrait (NO box background) */}
        <div className="flex items-start gap-2.5 lg:gap-3 drop-shadow-[0_2px_4px_rgba(0,0,0,0.92)]">
          {/* Transparent side-profile Hero bust portrait */}
          <div className="relative w-12 h-12 lg:w-16 lg:h-16 shrink-0 flex items-end justify-center overflow-visible">
            {heroPortraitUrl ? (
              <img
                src={heroPortraitUrl}
                alt=""
                className="w-12 h-12 lg:w-16 lg:h-16 object-contain game-canvas-pixel"
                style={{
                  transform: isRtl ? 'scaleX(-1)' : undefined,
                  filter: hud.hp <= 25 ? 'drop-shadow(0 0 6px rgba(190,62,64,0.85))' : 'drop-shadow(0 2px 5px rgba(0,0,0,0.95))',
                }}
              />
            ) : (
              <svg viewBox="0 0 24 24" className="w-9 h-9" aria-hidden="true">
                <path
                  d="M9 3h6l-1 3h-4L9 3zm-2 4h10l1 9-3 4H9l-3-4 1-9z"
                  fill="#1b1e26"
                  stroke="#c9b99b"
                  strokeWidth="1.2"
                />
                <rect x="9.5" y="9.5" width="5" height="6.5" rx="1" fill="#ecd29e" />
              </svg>
            )}
          </div>

          <div className="flex flex-col gap-1 min-w-[138px] lg:min-w-[178px] pt-0.5">
            {/* HP bar */}
            <div className="flex items-baseline justify-between gap-2 leading-none">
              <span className="text-[9px] lg:text-[10px] tracking-[0.14em] text-[#e0d8c8] font-medium">
                {ui.hpLabel}
              </span>
              <span className="text-[11px] lg:text-xs font-mono tabular-nums text-[#f5efe2]">
                {hud.hp}
              </span>
            </div>
            <div className="relative h-2 lg:h-2.5 w-full bg-[#07090d]/70 border border-[#dfd4bd]/28 overflow-hidden">
              <div
                className="absolute inset-y-0 start-0 bg-[#e6c992]/50"
                style={{ width: `${ghostPct}%` }}
              />
              <div
                className="absolute inset-y-0 start-0"
                style={{
                  width: `${hpPct}%`,
                  backgroundColor: hud.hp < 30 ? '#b63f41' : '#dcd0b6',
                }}
              />
            </div>

            {/* Soul bar */}
            <div className="flex items-baseline justify-between gap-2 leading-none pt-0.5">
              <span className="text-[9px] lg:text-[10px] tracking-[0.14em] text-[#b4cde3] font-medium">
                {ui.soulLabel}
              </span>
              <span className="text-[10px] lg:text-[11px] font-mono tabular-nums text-[#d8e8f8]">
                {hud.soul}
              </span>
            </div>
            <div className="relative h-1.5 w-full bg-[#07090d]/70 border border-[#9ac0e3]/28 overflow-hidden">
              <div
                className="absolute inset-y-0 start-0 bg-[#8ec2f0]"
                style={{ width: `${soulPct}%` }}
              />
            </div>

            {/* Souls counter + Lantern bonus + Mend cue */}
            <div className="flex items-center justify-between gap-2 pt-0.5 text-[10px] font-mono tabular-nums pointer-events-auto leading-none">
              <div className="flex items-center gap-1 text-[#b8dffb]">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#c9eaff]" />
                <span>{ui.soulsLabel} {hud.soulsCollected}</span>
                {hud.lanternBonusDamage > 0 && (
                  <span className="text-[#f5da98]">+{hud.lanternBonusDamage}</span>
                )}
              </div>
              {hud.canMend && (
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onMend();
                  }}
                  className="text-[#f8da94] hover:underline cursor-pointer"
                >
                  [F] {ui.mendAction}
                </button>
              )}
            </div>

            {/* Direct Tap-to-Switch Real-Art Weapon Icons (transparent floating slots) */}
            <div
              className="flex items-center gap-1.5 pt-1 pointer-events-auto"
              aria-label={isRtl ? 'الأسلحة' : 'Weapons'}
            >
              {WEAPON_ORDER.map((wid, idx) => {
                const unlocked = hud.unlockedWeapons.includes(wid);
                const active = hud.activeWeaponId === wid;
                const wDef = WEAPONS[wid];
                const iconUrl = weaponUrls[wid];
                if (!unlocked) return null;
                return (
                  <button
                    key={wid}
                    type="button"
                    tabIndex={-1}
                    aria-pressed={active}
                    data-testid={`hud-weapon-${wid}`}
                    title={`${idx + 1}: ${isRtl ? wDef.nameAr : wDef.nameEn} — ${isRtl ? wDef.perkAr : wDef.perkEn}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      e.currentTarget.blur();
                      onSelectWeapon(wid);
                    }}
                    className={`w-8 h-8 lg:w-8 lg:h-8 flex items-center justify-center border transition-transform active:scale-90 cursor-pointer touch-manipulation ${
                      active
                        ? 'border-[#f4e8ca] bg-[#e6d5b2]/18 scale-105'
                        : 'border-[#d6cfc2]/28 bg-[#0b0e14]/35 hover:border-[#e8dfc8]/65 opacity-75 hover:opacity-100'
                    }`}
                  >
                    {iconUrl ? (
                      <img
                        src={iconUrl}
                        alt={isRtl ? wDef.nameAr : wDef.nameEn}
                        className="w-6 h-6 object-contain pointer-events-none"
                      />
                    ) : (
                      <span className="text-[10px] font-mono text-[#eae2d2]">{idx + 1}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Center quiet objective text + Compact Stage Bar + Seal Gate puzzle rune pips */}
        <div className="hidden sm:flex flex-col items-center gap-1.5 pt-1 text-center shrink-0">
          {hud.stageMap && hud.mode === 'playing' && (
            <div
              data-testid="stage-map-bar"
              dir="ltr"
              aria-label={isRtl ? 'شريط تقدّم المرحلة' : 'Stage progress map'}
              title={
                isRtl
                  ? 'المعالم: ذهبي (صندوق) · أزرق (ذكرى) · قرمزي (زعيم) · باب (خروج)'
                  : 'Markers: Amber (Chest) · Blue (Memory) · Crimson (Boss) · Brass (Exit)'
              }
              className="relative w-40 md:w-52 lg:w-64 h-2 bg-[#090b10]/72 border border-[#c9b99b]/32 shadow-[0_2px_6px_rgba(0,0,0,0.65)]"
            >
              {/* subtle hairline progress fill behind player */}
              <div
                className="absolute inset-y-0 left-0 bg-[#dfd4bd]/14"
                style={{
                  width: `${Math.max(0, Math.min(100, (hud.stageMap.playerX / Math.max(1, hud.stageMap.areaWidth)) * 100))}%`,
                }}
              />
              {/* Memories */}
              {hud.stageMap.memories.map((m, idx) => {
                const pct = Math.max(2, Math.min(98, (m.x / Math.max(1, hud.stageMap!.areaWidth)) * 100));
                return (
                  <span
                    key={`mem-${idx}`}
                    className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
                    style={{
                      left: `${pct}%`,
                      width: m.collected ? 3 : 5,
                      height: m.collected ? 3 : 5,
                      backgroundColor: m.collected ? 'rgba(158, 196, 230, 0.25)' : '#9ec4e6',
                      boxShadow: m.collected ? undefined : '0 0 5px rgba(158, 196, 230, 0.75)',
                    }}
                  />
                );
              })}
              {/* Chests */}
              {hud.stageMap.chests.map((c, idx) => {
                const pct = Math.max(2, Math.min(98, (c.x / Math.max(1, hud.stageMap!.areaWidth)) * 100));
                return (
                  <span
                    key={`ch-${idx}`}
                    className="absolute -top-0.5 -translate-x-1/2 rounded-[1px]"
                    style={{
                      left: `${pct}%`,
                      width: c.opened ? 3 : 5,
                      height: c.opened ? 3 : 5,
                      backgroundColor: c.opened ? 'rgba(242, 201, 107, 0.28)' : '#f2c96b',
                      boxShadow: c.opened ? undefined : '0 0 5px rgba(242, 201, 107, 0.85)',
                    }}
                  />
                );
              })}
              {/* Undefeated boss tick */}
              {hud.stageMap.bossX !== null && (
                <span
                  data-testid="stage-map-boss"
                  className="absolute -top-1 -bottom-1 w-[3px] -translate-x-1/2 bg-[#d95b55]"
                  style={{
                    left: `${Math.max(2, Math.min(98, (hud.stageMap.bossX / Math.max(1, hud.stageMap.areaWidth)) * 100))}%`,
                    boxShadow: '0 0 6px rgba(217, 91, 85, 0.9)',
                  }}
                />
              )}
              {/* Exit door tick */}
              {hud.stageMap.exitX !== null && (
                <span
                  data-testid="stage-map-exit"
                  className="absolute -top-1 -bottom-1 w-[3px] -translate-x-1/2 bg-[#e0c27d] border border-[#2c2214]/80"
                  style={{
                    left: `${Math.max(2, Math.min(98, (hud.stageMap.exitX / Math.max(1, hud.stageMap.areaWidth)) * 100))}%`,
                  }}
                />
              )}
              {/* Player diamond marker */}
              <span
                data-testid="stage-map-player"
                className="absolute top-1/2 w-2.5 h-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-[#f7f3ea] border border-[#0b0e14]"
                style={{
                  left: `${Math.max(1, Math.min(99, (hud.stageMap.playerX / Math.max(1, hud.stageMap.areaWidth)) * 100))}%`,
                  boxShadow: '0 0 5px rgba(247, 243, 234, 0.85)',
                }}
              />
            </div>
          )}
          {!hud.areaBannerText && (
            <p className="hidden md:block text-xs tracking-[0.12em] text-[#c8c4bc]/80">
              {ui[hud.objectiveKey as keyof typeof ui] as string}
            </p>
          )}
          {hud.activePuzzleStatus && !hud.boss && !hud.areaBannerText && (
            <div
              className="flex items-center gap-2 px-2.5 py-1 border border-[#96b8db]/28"
              style={{ backgroundColor: 'rgba(9, 12, 18, 0.72)' }}
            >
              <div className="flex items-center gap-1.5">
                {Array.from({ length: hud.activePuzzleStatus.total }).map((_, idx) => {
                  const lit = idx < hud.activePuzzleStatus!.activated;
                  return (
                    <span
                      key={idx}
                      className="inline-block w-2 h-2 rotate-45 border"
                      style={{
                        borderColor: lit ? '#b8dfff' : 'rgba(150,184,219,0.4)',
                        backgroundColor: lit ? '#8ecae6' : 'transparent',
                      }}
                    />
                  );
                })}
              </div>
              <span className="text-[10px] font-mono tabular-nums tracking-[0.1em] text-[#c6d6e8]">
                {hud.activePuzzleStatus.activated}/{hud.activePuzzleStatus.total}
              </span>
            </div>
          )}
        </div>

        {/* Top-Right transparent utility icons (Bag far away from touch action buttons!) */}
        <div className="flex items-center gap-1.5 pointer-events-auto">
          {hud.controllerConnected && (
            <div
              className="h-8 lg:h-9 px-2 flex items-center gap-1 border border-[#8ecae6]/30 text-[#b7d6ee] text-[10px] font-mono tracking-wider"
              style={{ backgroundColor: 'rgba(9, 11, 15, 0.45)' }}
              title={hud.isPlayStationController ? 'PlayStation Controller' : 'Gamepad'}
            >
              <Gamepad2 className="w-3.5 h-3.5" />
              <span>{hud.isPlayStationController ? 'PS' : 'PAD'}</span>
            </div>
          )}
          <button
            type="button"
            tabIndex={-1}
            data-testid="hud-bag-btn"
            onClick={(e) => {
              e.stopPropagation();
              e.currentTarget.blur();
              onOpenBag();
            }}
            aria-label={ui.bagLabel}
            title={`${ui.bagLabel} (${hud.isPlayStationController ? 'L1' : 'I'})`}
            className="w-8 h-8 lg:w-9 lg:h-9 flex items-center justify-center border border-[#d6cfc2]/28 text-[#efe8da] hover:bg-[#1d2028]/60 active:scale-90 transition-all cursor-pointer touch-manipulation"
            style={{ backgroundColor: 'rgba(9, 11, 15, 0.35)' }}
          >
            <Backpack className="w-4 h-4" />
          </button>
          <button
            type="button"
            tabIndex={-1}
            onPointerDown={(e) => {
              e.stopPropagation();
              e.currentTarget.blur();
              onToggleMute();
            }}
            aria-label={muted ? 'Unmute' : 'Mute'}
            title={muted ? 'Unmute (M)' : 'Mute (M)'}
            className="w-8 h-8 lg:w-9 lg:h-9 flex items-center justify-center border border-[#d6cfc2]/24 text-[#dcd7cd] hover:bg-[#1d2028]/60 active:scale-90 transition-all cursor-pointer"
            style={{ backgroundColor: 'rgba(9, 11, 15, 0.32)' }}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <button
            type="button"
            tabIndex={-1}
            onPointerDown={(e) => {
              e.stopPropagation();
              e.currentTarget.blur();
              onOpenPause();
            }}
            aria-label={ui.paused}
            title={`${ui.paused} (Esc)`}
            className="w-8 h-8 lg:w-9 lg:h-9 flex items-center justify-center border border-[#d6cfc2]/24 text-[#dcd7cd] hover:bg-[#1d2028]/60 active:scale-90 transition-all cursor-pointer"
            style={{ backgroundColor: 'rgba(9, 11, 15, 0.32)' }}
          >
            <Pause className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Area Title Banner */}
      {hud.areaBannerText && hud.mode === 'playing' && (
        <div
          className="fixed top-4 lg:top-24 left-1/2 -translate-x-1/2 text-center pointer-events-none max-w-[44vw] lg:max-w-none"
          style={{ opacity: hud.areaBannerAlpha }}
        >
          <div className="font-display-auto text-sm sm:text-lg lg:text-3xl tracking-[0.14em] lg:tracking-[0.2em] text-[#ede8de] leading-snug">
            {hud.areaBannerText}
          </div>
          {hud.areaBannerSub && (
            <div className="text-[10px] lg:text-xs tracking-[0.18em] lg:tracking-[0.24em] text-[#a39e94] mt-0.5 lg:mt-1">
              {hud.areaBannerSub}
            </div>
          )}
        </div>
      )}

      {/* Toast message (Checkpoint / Save / Boss Defeated) */}
      {hud.toastText && (
        <div className="fixed top-20 end-5 text-xs tracking-wide text-[#e8d9b8] px-3 py-1.5 border border-[#c9b99b]/25 animate-subtle-in" style={{ backgroundColor: 'rgba(10, 12, 16, 0.84)' }}>
          {hud.toastText}
        </div>
      )}

      {/* Lost Memory / Aged Parchment Letter Popup */}
      {hud.memoryPopup && hud.mode === 'playing' && (
        <div
          className="fixed top-28 start-5 w-[310px] p-2.5 border border-[#6e5a40]/60 shadow-2xl animate-subtle-in overflow-hidden"
          style={
            hud.memoryPopup.kind === 'letter' || hud.memoryPopup.kind === 'photo'
              ? {
                  backgroundImage: `url(${LETTER_PARCHMENT_URL})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }
              : { backgroundColor: 'rgba(9, 12, 18, 0.9)' }
          }
        >
          <div
            className={`px-4 py-3 ${
              hud.memoryPopup.kind === 'letter' || hud.memoryPopup.kind === 'photo'
                ? 'mx-auto max-w-[84%] bg-[#e9d5ac]/88 border border-[#8e6d43]/35 text-[#261b12]'
                : 'text-[#e8edf2]'
            }`}
          >
            <div
              className={`text-[10px] tracking-[0.16em] mb-1 font-semibold ${
                hud.memoryPopup.kind === 'letter' || hud.memoryPopup.kind === 'photo'
                  ? 'text-[#5c3e26]'
                  : 'text-[#9bb8d6]'
              }`}
            >
              {ui.memoriesCollectedLabel}
            </div>
            <div className="font-display-auto text-sm font-semibold mb-1.5">
              {hud.memoryPopup.title}
            </div>
            <p
              className={`text-xs leading-relaxed ${
                hud.memoryPopup.kind === 'letter' || hud.memoryPopup.kind === 'photo'
                  ? 'text-[#312316]'
                  : 'text-[#bfc5cf]'
              }`}
            >
              {hud.memoryPopup.text}
            </p>
          </div>
        </div>
      )}

      {/* Chests are now instant souls-only bursts (no lore popup) */}

      {/* Bottom Area: Boss Bar / Interact Prompt / Dialogue */}
      <div className="flex flex-col items-center gap-3 w-full">
        {/* Contextual Interact Hint */}
        {hud.promptHint && hud.mode === 'playing' && (
          <div
            className="flex items-center gap-2 px-3 py-1.5 border border-[#d6cfc2]/25 text-xs text-[#e8e3d8] animate-subtle-in"
            style={{ backgroundColor: 'rgba(9, 11, 15, 0.8)' }}
          >
            <span className="font-mono text-[11px] px-1.5 py-0.5 border border-[#d6cfc2]/35 text-[#dfdace]">
              {hud.promptHint.key}
            </span>
            <span>{hud.promptHint.text}</span>
          </div>
        )}

        {/* Active Boss Health Bar */}
        {hud.boss && hud.mode === 'playing' && (
          <div className="w-full max-w-xl px-4 pb-1">
            <div className="flex items-baseline justify-between mb-1.5">
              <span className="font-display-auto text-sm md:text-base tracking-[0.18em] text-[#ebe6dc]">
                {hud.boss.name}
              </span>
              <span className="text-[11px] font-mono tabular-nums text-[#a6a098]">
                {ui.phaseLabel} {hud.boss.phase}/{hud.boss.maxPhases}
              </span>
            </div>
            <div
              className="relative h-2.5 w-full border border-[#d6cfc2]/25 overflow-hidden"
              style={{ backgroundColor: 'rgba(12, 13, 18, 0.85)' }}
            >
              <div
                className="absolute inset-y-0 start-0 bg-[#e6d5b8]/45"
                style={{ width: `${(hud.boss.ghostHp / hud.boss.maxHp) * 100}%` }}
              />
              <div
                className="absolute inset-y-0 start-0 bg-[#9e383b]"
                style={{ width: `${(hud.boss.hp / hud.boss.maxHp) * 100}%` }}
              />
            </div>
          </div>
        )}

        {/* Unified Ornate Gothic Dialogue Box */}
        {hud.dialogue && subtitles && hud.mode === 'dialogue' && (() => {
          const accent = speakerColor(hud.dialogue.speaker);
          const pack = getSpritePack();
          const dPortrait =
            hud.dialogue.speaker === 'mother'
              ? pack.motherPortraitUrl
              : hud.dialogue.speaker === 'love'
              ? pack.lovePortraitUrl
              : hud.dialogue.speaker === 'hero'
              ? heroPortraitUrl
              : undefined;
          return (
            <UnifiedDialogueBox
              speaker={ui.speakers[hud.dialogue.speaker] ?? ''}
              speakerColor={accent}
              portraitSpeakerId={hud.dialogue.speaker}
              portraitUrl={dPortrait}
              text={hud.dialogue.visibleText}
              complete={hud.dialogue.complete}
              lang={lang}
              hintText={ui.skipHint}
              onAdvance={onAdvanceDialogue}
              testId="part1-dialogue-box"
            />
          );
        })()}
      </div>
    </div>
  );
};

import React, { useEffect, useRef, useState } from 'react';
import { Headphones, Lock, Pause, Play, Volume2, VolumeX, X } from 'lucide-react';
import { NoForgivenessEngine } from '../game/noForgiveness/engine';
import { NF_STAGES_LIST } from '../game/noForgiveness/stages';
import { NF_AUDIO_LOGS, NF_POST_ENDING_GATE, NF_SPEAKER_NAMES } from '../game/noForgiveness/story';
import type { NfSnapshot, SecretStageId } from '../game/noForgiveness/types';
import type { GameSettings, HudSnapshot } from '../game/types';
import { AudioTapePlayer } from './AudioTapePlayer';
import { MobileControls } from './MobileControls';
import { UnifiedDialogueBox } from './UnifiedDialogueBox';
import { getInputGlyphs } from '../game/systems/inputGlyphs';

const INITIAL_NF_SNAP: NfSnapshot = {
  phase: 'opening_black',
  stageId: 'nf_awakening',
  stageIndex: 1,
  stageTitle: 'THE AWAKENING',
  stageSubtitle: 'ABANDONED HOSPITAL',
  hp: 100,
  maxHp: 100,
  psychCaption: null,
  psychCaptionAlpha: 0,
  bannerText: null,
  bannerSub: null,
  bannerAlpha: 0,
  promptHint: null,
  boss: null,
  activeScene: null,
  activeAudioLog: null,
  collectedLogsCount: 0,
  collectedAudioLogIds: [],
  totalLogsCount: 8,
  flashQuote: null,
  openingLines: [],
  endingStep: 0,
  glitchIntensity: 0,
  toastText: null,
  unlockedStages: ['nf_awakening'],
  lang: 'en',
  muted: false,
  isElevatorMessage: null,
  puzzleHint: null,
  controllerConnected: false,
  inputDevice: 'keyboard',
  counterReady: false,
  parryActive: false,
};

export const NoForgivenessView: React.FC<{
  settings: GameSettings;
  initialStageId?: SecretStageId;
  onExitToTitle: () => void;
  onToggleMute: () => void;
}> = ({ settings, initialStageId, onExitToTitle, onToggleMute }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<NoForgivenessEngine | null>(null);
  const [snap, setSnap] = useState<NfSnapshot>({ ...INITIAL_NF_SNAP, lang: settings.language });
  const [showStageSelect, setShowStageSelect] = useState(false);
  const [showTapeArchive, setShowTapeArchive] = useState(false);

  const isRtl = settings.language === 'ar';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const engine = new NoForgivenessEngine(canvas, settings, initialStageId, (next) => {
      setSnap(next);
    });
    engineRef.current = engine;
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
    // Mount once per chapter session
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    engineRef.current?.applySettings(settings);
  }, [settings]);

  // Adapt minimal HUD snapshot for MobileControls reuse (preserves user's custom touchLayout!)
  const mobileHudStub: HudSnapshot = {
    mode: snap.phase === 'playing' ? 'playing' : 'paused',
    areaId: 'woods',
    areaIndex: snap.stageIndex,
    hp: snap.hp,
    maxHp: snap.maxHp,
    ghostHp: snap.hp,
    soul: 0,
    maxSoul: 100,
    objectiveKey: 'objectiveFindSoul',
    areaBannerText: null,
    areaBannerSub: null,
    areaBannerAlpha: 0,
    promptHint: snap.promptHint ? { text: snap.promptHint.label, key: snap.promptHint.key } : null,
    boss: null,
    dialogue: null,
    cutscene: null,
    memoryPopup: null,
    chestPopup: null,
    collectedMemories: [],
    defeatedBosses: [],
    playtimeSeconds: 0,
    progressPercent: 0,
    damageTaken: 0,
    enemiesDefeated: 0,
    introPhase: null,
    endingPhase: null,
    canContinue: false,
    deathReasonKey: 'deathSlain',
    toastText: null,
    soulPulseCooldown: 0,
    dashCooldown: 1,
    unlockedWeapons: ['ashen_blade'],
    activeWeaponId: 'ashen_blade',
    activePuzzleStatus: null,
    controllerConnected: snap.controllerConnected,
    isPlayStationController: false,
    soulsCollected: 0,
    lanternBonusDamage: 0,
    canMend: false,
    openedChests: [],
    encounteredEnemies: [],
    defeatedEnemyCounts: {},
  };

  const activeLine = snap.activeScene ? snap.activeScene.lines[snap.activeScene.lineIndex] : null;
  const activeSpeakerId = snap.activeScene?.selectedReply?.speaker ?? activeLine?.speaker ?? 'narrator';
  const activeSpeakerMeta = NF_SPEAKER_NAMES[activeSpeakerId];
  const fullLineText = snap.activeScene?.selectedReply
    ? (isRtl ? snap.activeScene.selectedReply.ar : snap.activeScene.selectedReply.en)
    : activeLine
    ? (isRtl ? activeLine.ar : activeLine.en)
    : '';
  const visibleText = snap.activeScene ? fullLineText.slice(0, Math.floor(snap.activeScene.charIndex)) : '';

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      data-testid="nf-chapter-root"
      className="fixed inset-0 z-[80] bg-[#050507] overflow-hidden select-none"
    >
      <canvas
        ref={canvasRef}
        data-testid="nf-canvas"
        className="block w-full h-full game-canvas-pixel"
      />

      {/* Opening black hospital line */}
      {snap.phase === 'opening_black' && (
        <div className="fixed inset-0 bg-[#030304] flex items-center justify-center p-8 text-center">
          <p className="text-lg sm:text-2xl text-[#d6cfc4] font-light tracking-[0.06em] animate-subtle-in">
            {isRtl ? NF_POST_ENDING_GATE.openingBlackAr : NF_POST_ENDING_GATE.openingBlackEn}
          </p>
        </div>
      )}

      {/* Minimal Dark-Grey / Muted-Red / Pale-White HUD (NO anger/regret meter!) */}
      {(snap.phase === 'playing' || snap.phase === 'scene') && (
        <div className="pointer-events-none fixed inset-x-0 top-0 p-4 sm:p-6 flex items-start justify-between">
          <div className="flex flex-col gap-2">
            <div className="w-40 sm:w-48 h-2 bg-[#141317]/90 border border-[#726b6e]/35 overflow-hidden">
              <div
                className="h-full bg-[#9a3636] transition-all duration-150"
                style={{ width: `${Math.max(0, Math.min(100, (snap.hp / snap.maxHp) * 100))}%` }}
              />
            </div>
            <div className="flex items-center gap-3 text-[10px] tracking-[0.2em] text-[#b4aeb0]/75 uppercase">
              <span>{snap.stageIndex} / 8 · {snap.stageTitle}</span>
              <button
                type="button"
                data-testid="nf-open-tapes-btn"
                onClick={() => setShowTapeArchive(true)}
                className="pointer-events-auto flex items-center gap-1.5 px-2 py-0.5 border border-[#726b6e]/30 bg-[#0c0b0e]/75 hover:border-[#b44c4c] hover:text-[#f0e6d8] transition-colors cursor-pointer"
              >
                <Headphones className="w-3 h-3 text-[#b44c4c]" />
                <span>{snap.collectedLogsCount}/{snap.totalLogsCount}</span>
              </button>
            </div>
            {snap.counterReady && (
              <div
                data-testid="nf-counter-ready-badge"
                className="self-start px-2.5 py-0.5 border border-[#f5d47a]/75 bg-[#2a210c]/90 text-[10px] tracking-[0.2em] uppercase text-[#ffe49c]"
              >
                {isRtl ? 'ضربة مرتدة جاهزة · ×2.2' : 'COUNTER READY · ×2.2'}
              </div>
            )}
          </div>

          <div className="pointer-events-auto flex items-center gap-2">
            <button
              type="button"
              aria-label={isRtl ? 'كتم الصوت' : 'Mute'}
              onClick={onToggleMute}
              className="w-9 h-9 border border-[#6e686c]/35 bg-[#0c0b0e]/80 hover:border-[#a83e3e] text-[#c8c2ba] flex items-center justify-center cursor-pointer"
            >
              {snap.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              aria-label={isRtl ? 'إيقاف مؤقت' : 'Pause'}
              onClick={() => {
                window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape' }));
              }}
              className="w-9 h-9 border border-[#6e686c]/35 bg-[#0c0b0e]/80 hover:border-[#a83e3e] text-[#c8c2ba] flex items-center justify-center cursor-pointer"
            >
              <Pause className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Boss Bar (subtle crimson hairline aesthetic) */}
      {snap.boss && snap.phase === 'playing' && (
        <div className="pointer-events-none fixed bottom-8 inset-x-0 flex flex-col items-center px-6">
          <div className="w-full max-w-lg">
            <div className="flex items-center justify-between text-xs tracking-[0.22em] text-[#e2dad0] mb-1.5 uppercase">
              <span>{snap.boss.name}</span>
              <span className="text-[10px] text-[#b44c4c]">
                {snap.boss.maxPhases > 1 ? `${snap.boss.phase} / ${snap.boss.maxPhases}` : ''}
              </span>
            </div>
            <div className="w-full h-2.5 bg-[#0f0d10]/90 border border-[#8e3636]/55">
              <div
                className="h-full bg-[#9e2f32] transition-all duration-150"
                style={{ width: `${Math.max(0, (snap.boss.hp / snap.boss.maxHp) * 100)}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Final Judge Phase 3 narrative memory flash */}
      {snap.flashQuote && (
        <div className="pointer-events-none fixed inset-x-0 top-24 flex justify-center px-6">
          <p className="text-base sm:text-xl text-[#dcd2c4]/85 italic tracking-wide bg-[#080608]/70 px-5 py-2 border-y border-[#9a3a3a]/35">
            {snap.flashQuote}
          </p>
        </div>
      )}

      {/* Elevator error flash */}
      {snap.isElevatorMessage && (
        <div className="fixed inset-0 bg-[#050406]/88 flex items-center justify-center p-8 text-center">
          <p className="text-lg sm:text-2xl text-[#c85656] tracking-wide font-light">
            {snap.isElevatorMessage}
          </p>
        </div>
      )}

      {/* Stage banner & psychological transition flash */}
      {snap.bannerText && snap.phase === 'playing' && (
        <div
          className="pointer-events-none fixed inset-x-0 top-20 flex flex-col items-center text-center transition-opacity duration-500"
          style={{ opacity: snap.bannerAlpha }}
        >
          <span
            className="text-[10px] tracking-[0.34em] text-[#cf5d5d] uppercase mb-1"
            style={{ textShadow: '0 2px 10px rgba(0,0,0,0.95), 0 0 2px rgba(0,0,0,0.9)' }}
          >
            {snap.bannerSub}
          </span>
          <h2
            className="text-2xl sm:text-3xl tracking-[0.14em] text-[#f2ece0] font-light"
            style={{ textShadow: '0 3px 16px rgba(0,0,0,0.95), 0 1px 3px rgba(0,0,0,0.95)' }}
          >
            {snap.bannerText}
          </h2>
          {snap.psychCaption && (
            <span
              className="text-[10px] tracking-[0.28em] text-[#d1cbc2] mt-2"
              style={{ textShadow: '0 2px 10px rgba(0,0,0,0.98), 0 0 3px rgba(0,0,0,0.95)' }}
            >
              {snap.psychCaption}
            </span>
          )}
        </div>
      )}

      {/* Interact prompt */}
      {snap.promptHint && snap.phase === 'playing' && (
        <div className="pointer-events-none fixed bottom-24 inset-x-0 flex justify-center px-4">
          <div className="px-4 py-1.5 bg-[#0c0b0e]/88 border border-[#8c8480]/35 text-xs text-[#e0d8cc] flex items-center gap-2">
            <span className="font-mono text-[#c45656] border border-[#c45656]/50 px-1.5 py-0.5 text-[10px]">
              {snap.promptHint.key}
            </span>
            <span>{snap.promptHint.label}</span>
          </div>
        </div>
      )}

      {/* Toast feedback */}
      {snap.toastText && snap.phase === 'playing' && (
        <div className="pointer-events-none fixed top-20 inset-x-0 flex justify-center px-4">
          <div className="px-5 py-2 bg-[#0e0c10]/92 border border-[#9a3a3a]/45 text-xs sm:text-sm text-[#e4dcd0]">
            {snap.toastText}
          </div>
        </div>
      )}

      {/* Unified Ornate Gothic Dialogue Box (identical across Part I, Part II & Season 2) */}
      {(snap.phase === 'scene' || snap.phase === 'ending_room') && snap.activeScene && (
        <div
          data-testid="nf-dialogue-box"
          className="fixed inset-x-0 bottom-0 p-4 sm:p-8 flex justify-center bg-gradient-to-t from-[#040406] via-[#040406]/80 to-transparent pointer-events-none"
        >
          <UnifiedDialogueBox
            speaker={isRtl ? activeSpeakerMeta.ar : activeSpeakerMeta.en}
            speakerColor={activeSpeakerMeta.color}
            portraitSpeakerId={activeSpeakerId}
            text={visibleText}
            complete={snap.activeScene.complete}
            lang={settings.language}
            pageLabel={`${snap.activeScene.lineIndex + 1} / ${snap.activeScene.lines.length}`}
            choices={
              snap.activeScene.awaitingChoice && activeLine?.choices && !snap.activeScene.selectedReply
                ? activeLine.choices.map((opt) => ({ id: opt.id, label: isRtl ? opt.ar : opt.en }))
                : undefined
            }
            onChoice={(id) => engineRef.current?.chooseDialogueOption(id)}
            onAdvance={() => engineRef.current?.advanceScene()}
            onSkip={snap.phase !== 'ending_room' ? () => engineRef.current?.skipScene() : undefined}
            testId="nf-unified-dialogue-box"
          />
        </div>
      )}

      {/* Realistic Magnetic Cassette Deck Audio Log Player */}
      {snap.phase === 'audiolog' && snap.activeAudioLog && (
        <AudioTapePlayer
          log={snap.activeAudioLog}
          lang={settings.language}
          muted={snap.muted}
          onClose={() => engineRef.current?.closeAudioLog()}
        />
      )}

      {/* Closing Fade to Black + THE END / NO FORGIVENESS */}
      {snap.phase === 'ending_black' && (
        <div className="fixed inset-0 bg-[#030304] flex items-center justify-center p-8 text-center">
          <p className="max-w-xl text-lg sm:text-2xl text-[#ded7cc] font-light leading-relaxed animate-subtle-in">
            {isRtl ? NF_POST_ENDING_GATE.closingQuoteAr : NF_POST_ENDING_GATE.closingQuoteEn}
          </p>
        </div>
      )}
      {snap.phase === 'ending_title' && (
        <div className="fixed inset-0 bg-[#020203] flex flex-col items-center justify-center p-8 text-center">
          <h1 className="text-3xl sm:text-5xl tracking-[0.28em] text-[#e6dfd4] font-light mb-3">
            {NF_POST_ENDING_GATE.closingEndEn}
          </h1>
          <p className="text-xs sm:text-sm tracking-[0.42em] text-[#a83a3a] mb-12">
            {NF_POST_ENDING_GATE.closingSubEn}
          </p>
          <button
            type="button"
            onClick={onExitToTitle}
            className="px-7 py-2.5 text-xs tracking-[0.22em] border border-[#dcd4c8]/35 text-[#dcd4c8] hover:bg-[#1a181e] cursor-pointer"
          >
            {isRtl ? 'القائمة الرئيسية' : 'MAIN MENU'}
          </button>
        </div>
      )}

      {/* Pause / Replay Stage Select Modal */}
      {snap.phase === 'paused' && (
        <div className="fixed inset-0 bg-[#050406]/82 flex items-center justify-center p-6">
          <div className="w-full max-w-md border border-[#726b6e]/40 bg-[#0c0b0e] p-6">
            <h2 className="text-sm tracking-[0.26em] text-[#dcd4c8] uppercase mb-5 text-center">
              {showStageSelect
                ? (isRtl ? 'اختيار المرحلة' : 'SELECT STAGE')
                : 'NO FORGIVENESS'}
            </h2>

            {showStageSelect ? (
              <div className="flex flex-col gap-2 max-h-72 overflow-y-auto mb-5">
                {NF_STAGES_LIST.map((st) => {
                  const unlocked = snap.unlockedStages.includes(st.id);
                  return (
                    <button
                      key={st.id}
                      type="button"
                      disabled={!unlocked}
                      onClick={() => {
                        setShowStageSelect(false);
                        engineRef.current?.selectStage(st.id);
                      }}
                      className="px-4 py-2 text-xs text-start border border-[#3e3a40] bg-[#141218] hover:border-[#9a3a3a] text-[#e2dad0] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                    >
                      {st.index}. {isRtl ? st.titleAr : st.titleEn}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setShowStageSelect(false)}
                  className="mt-2 px-4 py-2 text-xs border border-[#5e585e] text-[#b4aca6] cursor-pointer"
                >
                  {isRtl ? 'رجوع' : 'BACK'}
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => engineRef.current?.resume()}
                  className="px-5 py-2.5 text-sm border border-[#dcd4c8] bg-[#dcd4c8] text-[#0c0b0e] cursor-pointer"
                >
                  {isRtl ? 'استئناف' : 'RESUME'}
                </button>
                <button
                  type="button"
                  onClick={() => engineRef.current?.restartStage()}
                  className="px-5 py-2.5 text-sm border border-[#524c50] text-[#dcd4c8] hover:border-[#a83e3e] cursor-pointer"
                >
                  {isRtl ? 'إعادة المرحلة' : 'RESTART STAGE'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowStageSelect(true)}
                  className="px-5 py-2.5 text-sm border border-[#524c50] text-[#dcd4c8] hover:border-[#a83e3e] cursor-pointer"
                >
                  {isRtl ? 'المراحل المفتوحة' : 'STAGES'}
                </button>
                <button
                  type="button"
                  data-testid="nf-pause-tapes-btn"
                  onClick={() => setShowTapeArchive(true)}
                  className="px-5 py-2.5 text-sm border border-[#524c50] text-[#dcd4c8] hover:border-[#a83e3e] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Headphones className="w-4 h-4 text-[#b44c4c]" />
                  <span>
                    {isRtl
                      ? `التسجيلات (${snap.collectedLogsCount}/${snap.totalLogsCount})`
                      : `RECORDINGS (${snap.collectedLogsCount}/${snap.totalLogsCount})`}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={onExitToTitle}
                  className="px-5 py-2.5 text-sm border border-[#9a3a3a]/60 text-[#d8a2a2] hover:bg-[#241012] cursor-pointer"
                >
                  {isRtl ? 'القائمة الرئيسية' : 'MAIN MENU'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Game Over */}
      {snap.phase === 'gameover' && (
        <div className="fixed inset-0 bg-[#050406]/88 flex flex-col items-center justify-center p-6 text-center">
          <h2 className="text-3xl tracking-[0.22em] text-[#b44848] font-light mb-6">
            {isRtl ? 'سقطت الذاكرة' : 'MEMORY SHATTERED'}
          </h2>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onExitToTitle}
              className="px-6 py-2.5 text-sm border border-[#5a5458] text-[#c8c0b8] cursor-pointer"
            >
              {isRtl ? 'القائمة الرئيسية' : 'MAIN MENU'}
            </button>
            <button
              type="button"
              onClick={() => engineRef.current?.restartStage()}
              className="px-6 py-2.5 text-sm border border-[#dcd4c8] bg-[#dcd4c8] text-[#0c0b0e] cursor-pointer"
            >
              {isRtl ? 'حاول مجددًا' : 'TRY AGAIN'}
            </button>
          </div>
        </div>
      )}

      {/* Tape Archive Drawer (listen & replay any discovered voice recording) */}
      {showTapeArchive && (
        <div
          data-testid="nf-tape-archive"
          className="fixed inset-0 z-[85] bg-[#040406]/86 flex items-center justify-center p-4 sm:p-6"
          onClick={() => setShowTapeArchive(false)}
        >
          <div
            className="w-full max-w-xl border border-[#8e3636]/50 bg-[#0b0a0d] p-5 sm:p-6 shadow-2xl max-h-[85vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#3a3338]/70">
              <div className="flex items-center gap-2.5">
                <Headphones className="w-4 h-4 text-[#c25454]" />
                <h2 className="text-sm sm:text-base tracking-[0.2em] text-[#ebe4d8] uppercase">
                  {isRtl ? 'أرشيف التسجيلات الصوتية' : 'AUDIO LOG ARCHIVE'}
                </h2>
              </div>
              <button
                type="button"
                aria-label={isRtl ? 'إغلاق' : 'Close'}
                onClick={() => setShowTapeArchive(false)}
                className="w-8 h-8 flex items-center justify-center border border-[#524c50] text-[#b4aca6] hover:text-[#f4eee4] hover:border-[#b44c4c] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-col gap-2 overflow-y-auto pr-1">
              {NF_AUDIO_LOGS.map((log) => {
                const unlocked = snap.collectedAudioLogIds.includes(log.id);
                const stageMeta = NF_STAGES_LIST.find((s) => s.id === log.stageId);
                const sp = NF_SPEAKER_NAMES[log.speaker];
                return (
                  <button
                    key={log.id}
                    type="button"
                    data-testid={`nf-archive-item-${log.id}`}
                    disabled={!unlocked}
                    onClick={() => {
                      setShowTapeArchive(false);
                      engineRef.current?.openAudioLogById(log.id);
                    }}
                    className={`w-full flex items-center justify-between gap-3 px-4 py-3 border text-start transition-colors ${
                      unlocked
                        ? 'border-[#5a4a4e] bg-[#141013] hover:border-[#b44c4c] hover:bg-[#1e1215] cursor-pointer'
                        : 'border-[#2c292e] bg-[#0d0c0f]/70 opacity-55 cursor-not-allowed'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs sm:text-sm text-[#e6dfd2] truncate">
                        {unlocked ? (
                          <Play className="w-3.5 h-3.5 text-[#c25454] shrink-0" />
                        ) : (
                          <Lock className="w-3.5 h-3.5 text-[#706a6c] shrink-0" />
                        )}
                        <span className="truncate">
                          {isRtl ? log.titleAr : log.titleEn}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#98908c] mt-0.5 truncate">
                        {unlocked
                          ? isRtl
                            ? sp.ar
                            : sp.en
                          : stageMeta
                          ? isRtl
                            ? `مغلق · ${stageMeta.titleAr}`
                            : `Locked · ${stageMeta.titleEn}`
                          : isRtl
                          ? 'مغلق'
                          : 'Locked'}
                      </div>
                    </div>
                    <span className="font-mono text-[11px] text-[#8c8480] shrink-0">
                      {unlocked ? log.durationLabel : '--:--'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Dynamic Keyboard / PlayStation / Xbox control bar */}
      {snap.phase === 'playing' && !snap.boss && (() => {
        const g = getInputGlyphs(snap.inputDevice);
        return (
          <div className="pointer-events-none fixed bottom-3 inset-x-0 text-center text-[11px] text-[#c8c0b4]/70 tracking-wide px-4 hidden sm:block">
            {isRtl
              ? `${g.move} حركة · ${g.jump} قفز · ${g.attack} هجوم · ${g.parry} صدّ · ${g.dash} اندفاع/تفادٍ مثالي · ${g.interact} تفاعل`
              : `${g.move} Move · ${g.jump} Jump · ${g.attack} Attack · ${g.parry} Parry · ${g.dash} Dash · ${g.interact} Interact`}
          </div>
        );
      })()}

      {/* Seamless Mobile Controls reuse with user's custom touchLayout */}
      {snap.phase === 'playing' && (
        <MobileControls
          hud={mobileHudStub}
          lang={settings.language}
          setting={settings.showTouchControls ?? 'auto'}
          layout={settings.touchLayout}
          onMove={(dir) => {
            engineRef.current?.setVirtualMove('left', dir === -1);
            engineRef.current?.setVirtualMove('right', dir === 1);
          }}
          onAction={(action) => {
            if (action === 'mend') return;
            engineRef.current?.triggerVirtualAction(action);
          }}
          onReleaseJump={() => engineRef.current?.releaseVirtualJump()}
        />
      )}
    </div>
  );
};

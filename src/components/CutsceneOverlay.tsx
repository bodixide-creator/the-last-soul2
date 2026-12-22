import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, FastForward, MessageCircle } from 'lucide-react';
import { UI_STRINGS } from '../game/localization';
import { getSpritePack, onSpritePackReady } from '../game/spriteImages';
import type { ActiveCutsceneState, Language, SpeakerId } from '../game/types';

interface CutsceneOverlayProps {
  cutscene: ActiveCutsceneState;
  lang: Language;
  onAdvance: () => void;
  onSkip: () => void;
}

/**
 * Live In-World Cinematic Overlay:
 * Transparent center window reveals the real animated Canvas2D characters
 * (hero, mother, beloved) moving, turning, reaching, comforting, and waving
 * inside the actual game world — framed by bespoke detailed 2x4 pixel-art
 * storyboard panels (32 unique scenes), full-bleed memory backdrops,
 * white-flash crash climax, silence beats, floating prop cards, and the
 * final friend phone-message card.
 */
export const CutsceneOverlay: React.FC<CutsceneOverlayProps> = ({
  cutscene,
  lang,
  onAdvance,
  onSkip,
}) => {
  const ui = UI_STRINGS[lang];
  const isRtl = lang === 'ar';
  const beat = cutscene.beats[cutscene.beatIndex] ?? cutscene.beats[0];
  const title = isRtl ? cutscene.titleAr : cutscene.titleEn;

  const [portraits, setPortraits] = useState(() => {
    const p = getSpritePack();
    return {
      hero: p.heroPortraitUrl,
      mother: p.motherPortraitUrl,
      love: p.lovePortraitUrl,
      flashUrls: [...p.storyFlashUrls],
    };
  });

  useEffect(() => {
    return onSpritePackReady((p) => {
      setPortraits({
        hero: p.heroPortraitUrl,
        mother: p.motherPortraitUrl,
        love: p.lovePortraitUrl,
        flashUrls: [...p.storyFlashUrls],
      });
    });
  }, []);

  const speakerAccent = (speaker: SpeakerId) => {
    switch (speaker) {
      case 'mother':
        return '#9cc8f0';
      case 'love':
        return '#c6baf5';
      case 'hero':
        return '#efd5a4';
      default:
        return '#c2cbd8';
    }
  };

  const portraitUrl =
    beat.speaker === 'mother'
      ? portraits.mother
      : beat.speaker === 'love'
      ? portraits.love
      : beat.speaker === 'hero'
      ? portraits.hero
      : undefined;

  const flashPropUrl =
    beat.flashPropIndex !== undefined ? portraits.flashUrls[beat.flashPropIndex] : undefined;

  const particles = useMemo(
    () =>
      Array.from({ length: beat.effect === 'rain' ? 24 : beat.effect === 'none' ? 0 : 14 }).map(
        (_, i) => ({
          id: i,
          left: `${(i * 21.3 + 4) % 100}%`,
          delay: `${(i * 0.27) % 2.2}s`,
          duration:
            beat.effect === 'rain'
              ? `${0.62 + (i % 5) * 0.14}s`
              : `${4.2 + (i % 5) * 0.9}s`,
          size: beat.effect === 'rain' ? 2 : 2 + (i % 3),
          opacity: 0.24 + (i % 4) * 0.14,
        })
      ),
    [beat.effect]
  );

  const memoryTintStyle =
    beat.memoryTint === 'pastWarm'
      ? 'rgba(130, 88, 46, 0.14)'
      : beat.memoryTint === 'pastRain'
      ? 'rgba(34, 52, 82, 0.18)'
      : beat.memoryTint === 'hopeDawn'
      ? 'rgba(255, 206, 146, 0.14)'
      : 'rgba(0, 0, 0, 0)';

  const accent = speakerAccent(beat.speaker);
  const isWhiteFlash = beat.flashOverlay === 'white';
  const isSilence = Boolean(beat.isSilence);

  // Exact 2x4 storyboard sheet slice coordinates
  const hasPanel = Boolean(beat.panelSheet && beat.panelIndex !== undefined);
  const pIdx = beat.panelIndex ?? 0;
  const panelCol = pIdx % 4;
  const panelRow = Math.floor(pIdx / 4);
  const panelPosX = `${(panelCol / 3) * 100}%`;
  const panelPosY = `${panelRow * 100}%`;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-between overflow-hidden select-none pointer-events-auto"
      dir={isRtl ? 'rtl' : 'ltr'}
      data-testid="cutscene-overlay"
      onClick={onAdvance}
    >
      {/* Optional cinematic backdrop flash (rainy road headlights, hospital room, first morning) */}
      {beat.backdropFlash && (
        <div
          key={beat.backdropFlash}
          className="absolute inset-0 pointer-events-none transition-opacity duration-700"
          style={{ opacity: beat.backdropOpacity ?? 0.62 }}
        >
          <img src={beat.backdropFlash} alt="" className="w-full h-full object-cover" />
        </div>
      )}

      {/* Full-screen white flash transition for road accident climax */}
      {isWhiteFlash && (
        <div
          className="absolute inset-0 pointer-events-none transition-opacity duration-500"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(255,255,255,0.98) 0%, rgba(244,247,252,0.94) 100%)',
          }}
        />
      )}

      {/* Subtle flashback wash & soft vignette */}
      {!isWhiteFlash && (
        <>
          <div
            className="absolute inset-0 pointer-events-none transition-colors duration-700"
            style={{ backgroundColor: memoryTintStyle }}
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(0,0,0,0) 46%, rgba(4,5,9,0.62) 100%)',
            }}
          />
        </>
      )}

      {/* Lightweight live particles over the scene */}
      {particles.length > 0 && !isWhiteFlash && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {particles.map((pt) => (
            <span
              key={pt.id}
              className={
                beat.effect === 'rain'
                  ? 'cutscene-rain-drop'
                  : beat.effect === 'dawn'
                  ? 'cutscene-dawn-mote'
                  : 'cutscene-dust-mote'
              }
              style={{
                left: pt.left,
                animationDelay: pt.delay,
                animationDuration: pt.duration,
                width: `${pt.size}px`,
                height: beat.effect === 'rain' ? '22px' : `${pt.size}px`,
                opacity: pt.opacity,
              }}
            />
          ))}
        </div>
      )}

      {/* Top widescreen cinematic letterbox bar */}
      <div
        className="relative z-10 h-14 md:h-16 bg-[#050608]/96 flex items-center justify-between px-5 md:px-10 border-b border-[#e8dcc2]/18 animate-letterbox-top"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 min-w-0">
          <span
            className="inline-block w-2 h-2 rotate-45 shrink-0"
            style={{ backgroundColor: cutscene.isMemoryFlashback ? '#a5c4e8' : '#ecd4a2' }}
          />
          <span className="font-display-auto text-xs md:text-sm tracking-[0.16em] text-[#ece3cf] truncate">
            {title}
          </span>
          <span className="hidden sm:inline text-[11px] font-mono tabular-nums text-[#8f97a6]">
            {cutscene.beatIndex + 1} / {cutscene.beats.length}
          </span>
        </div>

        <button
          type="button"
          data-testid="cutscene-skip-btn"
          onClick={onSkip}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs tracking-[0.1em] text-[#d4cec2] border border-[#d6cfc2]/28 hover:border-[#f0e6d0]/70 hover:text-[#fff9ed] transition-colors cursor-pointer"
        >
          <FastForward className="w-3.5 h-3.5" />
          <span>{ui.cutsceneSkip}</span>
        </button>
      </div>

      {/* Center detailed storyboard frame + live actors + optional phone card */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-start pt-3 md:pt-4 gap-3 pointer-events-none px-4">
        {hasPanel && !isWhiteFlash && !beat.phoneMessage && (
          <div
            key={`${beat.panelSheet}-${beat.panelIndex}`}
            data-testid="cutscene-panel-frame"
            className="relative w-44 h-48 sm:w-52 sm:h-56 md:w-60 md:h-64 border-2 bg-[#07090e] shadow-2xl overflow-hidden animate-subtle-in"
            style={{
              borderColor: `${accent}88`,
              boxShadow: '0 18px 46px rgba(0,0,0,0.72), inset 0 0 0 1px rgba(255,255,255,0.08)',
            }}
          >
            {/* Exact CSS-cropped panel from 2x4 pixel-art storyboard sheet */}
            <div
              className="w-full h-full game-canvas-pixel transition-transform duration-1000"
              style={{
                backgroundImage: `url(${beat.panelSheet})`,
                backgroundSize: '400% 200%',
                backgroundPosition: `${panelPosX} ${panelPosY}`,
                backgroundRepeat: 'no-repeat',
                transform: 'scale(1.06)',
              }}
            />
            {/* Corner ornaments */}
            <span
              className="absolute top-1 start-1 w-2.5 h-2.5 border-t-2 border-s-2"
              style={{ borderColor: accent }}
            />
            <span
              className="absolute top-1 end-1 w-2.5 h-2.5 border-t-2 border-e-2"
              style={{ borderColor: accent }}
            />
            <span
              className="absolute bottom-1 start-1 w-2.5 h-2.5 border-b-2 border-s-2"
              style={{ borderColor: accent }}
            />
            <span
              className="absolute bottom-1 end-1 w-2.5 h-2.5 border-b-2 border-e-2"
              style={{ borderColor: accent }}
            />
          </div>
        )}

        {flashPropUrl && !hasPanel && !beat.phoneMessage && (
          <div
            className="w-24 h-24 md:w-28 md:h-28 p-2 border bg-[#07090d]/82 shadow-2xl animate-subtle-in mt-6"
            style={{ borderColor: `${accent}66` }}
          >
            <img
              src={flashPropUrl}
              alt=""
              className="w-full h-full object-contain game-canvas-pixel"
            />
          </div>
        )}

        {beat.phoneMessage && (
          <div
            className="w-full max-w-sm border rounded-lg p-4 md:p-5 bg-[#0c1018]/94 shadow-2xl animate-subtle-in mt-auto mb-auto"
            style={{
              borderColor: 'rgba(236, 217, 180, 0.42)',
              boxShadow: '0 22px 54px rgba(0,0,0,0.62)',
            }}
            data-testid="cutscene-phone-card"
          >
            <div className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b border-[#e8dcc2]/15">
              <div className="flex items-center gap-2 text-[#ecd4a2]">
                <MessageCircle className="w-4 h-4" />
                <span className="text-xs font-semibold tracking-[0.1em]">
                  {isRtl ? beat.phoneMessage.fromAr : beat.phoneMessage.fromEn}
                </span>
              </div>
              <span className="text-[11px] font-mono text-[#a6aebd]">08:12 AM</span>
            </div>

            <div className="space-y-2.5">
              <div className="max-w-[92%] px-3.5 py-2.5 rounded-md bg-[#182130] border border-[#9cc8f0]/25 text-sm leading-relaxed text-[#f0f4fa]">
                {isRtl ? beat.phoneMessage.msgAr : beat.phoneMessage.msgEn}
              </div>
              <div className="flex justify-end">
                <div className="max-w-[90%] px-3.5 py-2.5 rounded-md bg-[#3c3424] border border-[#ecd4a2]/40 text-sm leading-relaxed text-[#fff6e3]">
                  {isRtl ? beat.phoneMessage.replyAr : beat.phoneMessage.replyEn}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom crafted dialogue box + letterbox bar */}
      <div className="relative z-10 flex flex-col items-center animate-letterbox-bottom">
        {/* Crafted Ornate Dialogue Box */}
        <div className="w-full max-w-3xl px-4 md:px-6 pb-3 md:pb-4">
          <div
            className="relative flex items-end gap-4 px-5 py-4 md:px-6 md:py-5 border animate-subtle-in"
            style={{
              background: isSilence
                ? 'linear-gradient(180deg, rgba(11, 14, 21, 0.72) 0%, rgba(6, 8, 12, 0.84) 100%)'
                : 'linear-gradient(180deg, rgba(11, 14, 21, 0.9) 0%, rgba(6, 8, 12, 0.96) 100%)',
              borderColor: `${accent}55`,
              boxShadow: '0 12px 38px rgba(0,0,0,0.68)',
            }}
          >
            {/* Subtle corner brackets */}
            <span
              className="absolute top-0 start-0 w-3 h-3 border-t-2 border-s-2 pointer-events-none"
              style={{ borderColor: accent }}
            />
            <span
              className="absolute top-0 end-0 w-3 h-3 border-t-2 border-e-2 pointer-events-none"
              style={{ borderColor: accent }}
            />
            <span
              className="absolute bottom-0 start-0 w-3 h-3 border-b-2 border-s-2 pointer-events-none"
              style={{ borderColor: accent }}
            />
            <span
              className="absolute bottom-0 end-0 w-3 h-3 border-b-2 border-e-2 pointer-events-none"
              style={{ borderColor: accent }}
            />

            {/* Real Character Portrait Badge */}
            {portraitUrl && !isSilence && (
              <div
                className="hidden sm:flex shrink-0 w-16 h-16 md:w-20 md:h-20 items-end justify-center overflow-hidden border"
                style={{
                  borderColor: `${accent}66`,
                  background:
                    'radial-gradient(circle at center, rgba(255,255,255,0.08) 0%, rgba(5,7,11,0.9) 100%)',
                }}
              >
                <img
                  src={portraitUrl}
                  alt=""
                  className="w-full h-full object-contain game-canvas-pixel"
                  style={{ transform: isRtl ? 'scaleX(-1)' : undefined }}
                />
              </div>
            )}

            <div className="flex-1 min-w-0">
              {ui.speakers[beat.speaker] && !isSilence && (
                <div className="flex items-center gap-2 mb-1.5">
                  <span
                    className="font-display-auto text-xs md:text-sm font-semibold tracking-[0.14em]"
                    style={{ color: accent }}
                  >
                    {ui.speakers[beat.speaker]}
                  </span>
                  <span className="flex-1 h-px opacity-30" style={{ backgroundColor: accent }} />
                </div>
              )}
              <p
                className={`text-base sm:text-lg md:text-xl leading-relaxed min-h-[2.4em] ${
                  isSilence ? 'text-center tracking-[0.3em] text-[#cbd2df]/80' : 'text-[#f7f1e4]'
                }`}
              >
                {cutscene.visibleText}
                {!cutscene.complete && (
                  <span
                    className="inline-block w-1.5 h-5 align-middle ms-1 animate-caret"
                    style={{ backgroundColor: accent }}
                  />
                )}
              </p>
            </div>
          </div>
        </div>

        {/* Footer controls bar */}
        <div
          className="w-full h-12 md:h-14 bg-[#050608]/96 border-t border-[#e8dcc2]/15 flex items-center justify-between px-5 md:px-10"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center gap-1.5 flex-wrap" aria-hidden="true">
            {cutscene.beats.map((_, idx) => (
              <span
                key={idx}
                className="h-1.5 transition-all duration-300"
                style={{
                  width: idx === cutscene.beatIndex ? '24px' : '7px',
                  backgroundColor:
                    idx === cutscene.beatIndex
                      ? accent
                      : idx < cutscene.beatIndex
                      ? `${accent}70`
                      : 'rgba(214, 207, 194, 0.22)',
                }}
              />
            ))}
          </div>

          <button
            type="button"
            data-testid="cutscene-next-btn"
            onClick={onAdvance}
            className="flex items-center gap-1.5 px-4 py-1.5 text-xs md:text-sm tracking-[0.12em] text-[#101319] bg-[#ecd9b4] hover:bg-[#f7e9cb] transition-colors cursor-pointer font-semibold"
          >
            <span>{ui.cutsceneNext}</span>
            {isRtl ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
};

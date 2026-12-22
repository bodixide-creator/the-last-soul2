import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, FastForward } from 'lucide-react';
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
 * inside the actual game world. Only widescreen letterbox bars, subtle memory
 * tint, atmospheric particles, and a crafted dialogue box frame the scene.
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
    };
  });

  useEffect(() => {
    return onSpritePackReady((p) => {
      setPortraits({
        hero: p.heroPortraitUrl,
        mother: p.motherPortraitUrl,
        love: p.lovePortraitUrl,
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
      ? 'rgba(255, 206, 146, 0.12)'
      : 'rgba(0, 0, 0, 0)';

  const accent = speakerAccent(beat.speaker);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-between overflow-hidden select-none pointer-events-auto"
      dir={isRtl ? 'rtl' : 'ltr'}
      data-testid="cutscene-overlay"
      onClick={onAdvance}
    >
      {/* Subtle flashback wash & soft vignette (leaves live animated characters crystal clear!) */}
      <div
        className="absolute inset-0 pointer-events-none transition-colors duration-700"
        style={{ backgroundColor: memoryTintStyle }}
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(0,0,0,0) 48%, rgba(4,5,9,0.58) 100%)',
        }}
      />

      {/* Lightweight live particles over the scene */}
      {particles.length > 0 && (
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

      {/* Bottom crafted dialogue box + letterbox bar */}
      <div className="relative z-10 flex flex-col items-center animate-letterbox-bottom">
        {/* Crafted Ornate Dialogue Box */}
        <div className="w-full max-w-3xl px-4 md:px-6 pb-3 md:pb-4">
          <div
            className="relative flex items-end gap-4 px-5 py-4 md:px-6 md:py-5 border animate-subtle-in"
            style={{
              background:
                'linear-gradient(180deg, rgba(11, 14, 21, 0.9) 0%, rgba(6, 8, 12, 0.96) 100%)',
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
            {portraitUrl && (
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
              {ui.speakers[beat.speaker] && (
                <div className="flex items-center gap-2 mb-1.5">
                  <span
                    className="font-display-auto text-xs md:text-sm font-semibold tracking-[0.14em]"
                    style={{ color: accent }}
                  >
                    {ui.speakers[beat.speaker]}
                  </span>
                  <span
                    className="flex-1 h-px opacity-30"
                    style={{ backgroundColor: accent }}
                  />
                </div>
              )}
              <p className="text-base sm:text-lg md:text-xl leading-relaxed text-[#f7f1e4] min-h-[2.6em]">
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
          <div className="flex items-center gap-2" aria-hidden="true">
            {cutscene.beats.map((_, idx) => (
              <span
                key={idx}
                className="h-1.5 transition-all duration-300"
                style={{
                  width: idx === cutscene.beatIndex ? '26px' : '8px',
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

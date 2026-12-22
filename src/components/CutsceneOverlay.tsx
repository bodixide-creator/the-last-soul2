import React, { useMemo } from 'react';
import { ChevronLeft, ChevronRight, FastForward } from 'lucide-react';
import { UI_STRINGS } from '../game/localization';
import type { ActiveCutsceneState, Language } from '../game/types';

interface CutsceneOverlayProps {
  cutscene: ActiveCutsceneState;
  lang: Language;
  onAdvance: () => void;
  onSkip: () => void;
}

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

  const speakerColor = (speaker: string) => {
    switch (speaker) {
      case 'mother':
        return '#b8d4ed';
      case 'love':
        return '#d2cbf2';
      case 'hero':
        return '#f2e4c4';
      default:
        return '#c6d1df';
    }
  };

  const particles = useMemo(
    () =>
      Array.from({ length: beat.effect === 'rain' ? 26 : 16 }).map((_, i) => ({
        id: i,
        left: `${(i * 19.7 + 3) % 100}%`,
        delay: `${(i * 0.23) % 2.4}s`,
        duration:
          beat.effect === 'rain'
            ? `${0.65 + (i % 5) * 0.14}s`
            : `${4.2 + (i % 5) * 0.9}s`,
        size: beat.effect === 'rain' ? 2 : 2 + (i % 3),
        opacity: 0.25 + (i % 4) * 0.14,
      })),
    [beat.effect]
  );

  const moodTint =
    beat.mood === 'dawn'
      ? 'rgba(255, 198, 138, 0.16)'
      : beat.mood === 'hope'
      ? 'rgba(182, 206, 232, 0.12)'
      : beat.mood === 'tension'
      ? 'rgba(160, 62, 68, 0.14)'
      : 'rgba(12, 18, 28, 0.24)';

  return (
    <div
      className="fixed inset-0 z-50 bg-[#050608] flex flex-col justify-between overflow-hidden select-none"
      dir={isRtl ? 'rtl' : 'ltr'}
      data-testid="cutscene-overlay"
      onClick={onAdvance}
    >
      {/* Animated full-bleed cinematic frame (zero backdrop-blur) */}
      <div className="absolute inset-0 overflow-hidden">
        <img
          key={`${cutscene.cutsceneId}-${cutscene.beatIndex}`}
          src={beat.image}
          alt={title}
          className="w-full h-full object-cover cutscene-ken-burns"
          style={
            {
              '--kb-scale-from': beat.zoomFrom,
              '--kb-scale-to': beat.zoomTo,
              '--kb-x-from': `${beat.panXFrom ?? 0}px`,
              '--kb-x-to': `${beat.panXTo ?? 0}px`,
            } as React.CSSProperties
          }
        />

        {/* Atmospheric mood wash & edge vignette */}
        <div className="absolute inset-0" style={{ backgroundColor: moodTint }} />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(0,0,0,0) 42%, rgba(4,5,8,0.78) 100%)',
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-[44%]"
          style={{
            background:
              'linear-gradient(to top, rgba(4,5,8,0.95) 0%, rgba(4,5,8,0.68) 46%, rgba(4,5,8,0) 100%)',
          }}
        />

        {/* Cinematic weather/light particles */}
        {beat.effect !== 'none' && (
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
                  height: beat.effect === 'rain' ? '26px' : `${pt.size}px`,
                  opacity: pt.opacity,
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Top widescreen letterbox bar */}
      <div
        className="relative z-10 h-14 md:h-16 bg-[#050608] flex items-center justify-between px-5 md:px-10 border-b border-[#dfd4bd]/12"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="font-display-auto text-xs md:text-sm tracking-[0.18em] text-[#dcd3c0] truncate">
            {title}
          </span>
        </div>

        <button
          type="button"
          data-testid="cutscene-skip-btn"
          onClick={onSkip}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs tracking-[0.12em] text-[#c8c2b6] border border-[#d6cfc2]/25 hover:border-[#f0e6d0]/60 hover:text-[#f8f3e8] transition-colors cursor-pointer"
        >
          <FastForward className="w-3.5 h-3.5" />
          <span>{ui.cutsceneSkip}</span>
        </button>
      </div>

      {/* Bottom widescreen letterbox bar + subtitle band */}
      <div className="relative z-10 flex flex-col items-center">
        <div className="w-full max-w-3xl px-6 md:px-10 pb-5 md:pb-6 animate-subtle-in">
          {ui.speakers[beat.speaker] && (
            <div
              className="font-display-auto text-xs md:text-sm tracking-[0.18em] mb-2 drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)]"
              style={{ color: speakerColor(beat.speaker) }}
            >
              {ui.speakers[beat.speaker]}
            </div>
          )}
          <p className="text-base sm:text-lg md:text-xl leading-relaxed text-[#f5efe2] min-h-[2.8em] drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]">
            {cutscene.visibleText}
            {!cutscene.complete && (
              <span className="inline-block w-1.5 h-5 bg-[#efe4ce] align-middle ms-1 animate-caret" />
            )}
          </p>
        </div>

        <div
          className="w-full h-14 md:h-16 bg-[#050608] border-t border-[#dfd4bd]/12 flex items-center justify-between px-5 md:px-10"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Progress dots */}
          <div className="flex items-center gap-2" aria-hidden="true">
            {cutscene.beats.map((_, idx) => (
              <span
                key={idx}
                className="h-1.5 transition-all duration-300"
                style={{
                  width: idx === cutscene.beatIndex ? '26px' : '8px',
                  backgroundColor:
                    idx === cutscene.beatIndex
                      ? '#ecd7aa'
                      : idx < cutscene.beatIndex
                      ? 'rgba(236, 215, 170, 0.5)'
                      : 'rgba(214, 207, 194, 0.22)',
                }}
              />
            ))}
          </div>

          <button
            type="button"
            data-testid="cutscene-next-btn"
            onClick={onAdvance}
            className="flex items-center gap-1.5 px-4 py-1.5 text-xs md:text-sm tracking-[0.14em] text-[#111319] bg-[#e9d8b5] hover:bg-[#f4e7cb] transition-colors cursor-pointer font-medium"
          >
            <span>{ui.cutsceneNext}</span>
            {isRtl ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
};

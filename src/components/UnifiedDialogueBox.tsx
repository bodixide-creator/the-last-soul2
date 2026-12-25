import React from 'react';
import { getPortraitBackgroundStyle, getSpeakerPortraitRef } from '../game/portraits';
import type { Language } from '../game/types';

export interface UnifiedDialogueChoice {
  id: string;
  label: string;
}

interface UnifiedDialogueBoxProps {
  speaker: string;
  speakerColor?: string;
  portraitSpeakerId?: string;
  portraitUrl?: string;
  text: string;
  complete?: boolean;
  lang: Language;
  hintText?: string;
  pageLabel?: string;
  choices?: UnifiedDialogueChoice[];
  onChoice?: (id: string) => void;
  onAdvance: () => void;
  onSkip?: () => void;
  testId?: string;
}

/**
 * Shared ornate dark-fantasy dialogue box used identically across:
 *   - Part I (GameHud)
 *   - Part II: The Way Back (WayBackView)
 *   - Memory Museum (MemoryMuseum2D)
 *   - Season 2: NO FORGIVENESS (NoForgivenessView)
 */
export const UnifiedDialogueBox: React.FC<UnifiedDialogueBoxProps> = ({
  speaker,
  speakerColor = '#d6b97c',
  portraitSpeakerId,
  portraitUrl,
  text,
  complete = true,
  lang,
  hintText,
  pageLabel,
  choices,
  onChoice,
  onAdvance,
  onSkip,
  testId = 'unified-dialogue-box',
}) => {
  const isRtl = lang === 'ar';
  const defaultHint = isRtl
    ? 'Space / ✕ / ○ / اضغط للمتابعة'
    : 'Space / ✕ / ○ / Tap to continue';
  const atlasRef = getSpeakerPortraitRef(portraitSpeakerId);
  const atlasStyle = atlasRef ? getPortraitBackgroundStyle(atlasRef) : null;

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      data-testid={testId}
      role="dialog"
      aria-live="polite"
      className="relative pointer-events-auto w-full max-w-3xl text-start px-5 py-4 md:px-6 md:py-5 border animate-subtle-in"
      style={{
        background:
          'linear-gradient(180deg, rgba(11, 14, 21, 0.94) 0%, rgba(6, 8, 13, 0.98) 100%)',
        borderColor: `${speakerColor}58`,
        boxShadow: '0 10px 32px rgba(0,0,0,0.72)',
      }}
    >
      {/* Ornate gothic corner brackets (matches Part I signature aesthetic) */}
      <span
        aria-hidden="true"
        className="absolute top-0 start-0 w-3 h-3 border-t-2 border-s-2 pointer-events-none"
        style={{ borderColor: speakerColor }}
      />
      <span
        aria-hidden="true"
        className="absolute top-0 end-0 w-3 h-3 border-t-2 border-e-2 pointer-events-none"
        style={{ borderColor: speakerColor }}
      />
      <span
        aria-hidden="true"
        className="absolute bottom-0 start-0 w-3 h-3 border-b-2 border-s-2 pointer-events-none"
        style={{ borderColor: speakerColor }}
      />
      <span
        aria-hidden="true"
        className="absolute bottom-0 end-0 w-3 h-3 border-b-2 border-e-2 pointer-events-none"
        style={{ borderColor: speakerColor }}
      />

      <div
        className="flex items-end gap-4 cursor-pointer"
        onClick={() => {
          if (!choices || choices.length === 0) onAdvance();
        }}
      >
        {(atlasStyle || portraitUrl) && (
          <div
            data-testid={`${testId}-portrait`}
            className="hidden sm:flex shrink-0 w-16 h-16 md:w-20 md:h-20 items-end justify-center overflow-hidden border bg-[#06080c]"
            style={{
              borderColor: `${speakerColor}78`,
              boxShadow: `inset 0 0 14px rgba(0,0,0,0.65), 0 0 12px ${speakerColor}22`,
            }}
          >
            {atlasStyle ? (
              <div
                aria-hidden="true"
                className="w-full h-full game-canvas-pixel"
                style={{
                  ...atlasStyle,
                  backgroundRepeat: 'no-repeat',
                }}
              />
            ) : (
              <img
                src={portraitUrl}
                alt=""
                className="w-full h-full object-contain game-canvas-pixel"
                style={{ transform: isRtl ? 'scaleX(-1)' : undefined }}
              />
            )}
          </div>
        )}

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-3 mb-1.5">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              {speaker && (
                <span
                  className="font-display-auto text-xs md:text-sm font-semibold tracking-[0.14em] shrink-0"
                  style={{ color: speakerColor }}
                >
                  {speaker}
                </span>
              )}
              <span
                aria-hidden="true"
                className="flex-1 h-px opacity-30"
                style={{ backgroundColor: speakerColor }}
              />
            </div>

            <div className="flex items-center gap-3 shrink-0">
              {pageLabel && (
                <span className="text-[10px] font-mono tabular-nums text-[#a59f94]">
                  {pageLabel}
                </span>
              )}
              {onSkip ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSkip();
                  }}
                  className="text-[10px] tracking-[0.14em] text-[#a59f94] hover:text-[#f4eee4] cursor-pointer"
                >
                  {isRtl ? 'تخطي' : 'SKIP'}
                </button>
              ) : (
                <span className="hidden sm:inline text-[10px] text-[#a59f94] tracking-wide">
                  {hintText ?? defaultHint}
                </span>
              )}
            </div>
          </div>

          <p className="text-base md:text-lg leading-relaxed text-[#f5efe2] min-h-[2.2em]">
            {text}
            {!complete && (
              <span
                aria-hidden="true"
                className="inline-block w-1.5 h-4 align-middle ms-1 animate-caret"
                style={{ backgroundColor: speakerColor }}
              />
            )}
          </p>
        </div>
      </div>

      {choices && choices.length > 0 && onChoice && (
        <div className="flex flex-col sm:flex-row flex-wrap gap-2.5 mt-4 pt-3 border-t border-[#d6cfc2]/18">
          {choices.map((opt) => (
            <button
              key={opt.id}
              type="button"
              data-testid={`nf-choice-${opt.id}`}
              onClick={() => onChoice(opt.id)}
              className="px-4 py-2 text-xs sm:text-sm border border-[#c9b99b]/45 bg-[#161318] hover:bg-[#261c1d] hover:border-[#e6c47a] text-[#f2ece0] transition-colors cursor-pointer text-start"
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

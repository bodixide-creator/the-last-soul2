import React, { useState } from 'react';
import { ALL_MEMORIES } from '../game/levels';
import { UI_STRINGS } from '../game/localization';
import { LETTER_PARCHMENT_URL } from '../game/spriteImages';
import type { Language } from '../game/types';

function buildJigsawPath(
  x: number,
  y: number,
  w: number,
  h: number,
  top: -1 | 0 | 1,
  right: -1 | 0 | 1,
  bottom: -1 | 0 | 1,
  left: -1 | 0 | 1
): string {
  const tw = w * 0.2;
  const th = h * 0.22;
  const knob = Math.min(w, h) * 0.16;

  let d = `M ${x} ${y}`;
  if (top === 0) {
    d += ` L ${x + w} ${y}`;
  } else {
    const s = -top;
    d += ` L ${x + w * 0.5 - tw} ${y}`;
    d += ` C ${x + w * 0.5 - tw} ${y + s * knob * 1.1}, ${x + w * 0.5 + tw} ${y + s * knob * 1.1}, ${x + w * 0.5 + tw} ${y}`;
    d += ` L ${x + w} ${y}`;
  }

  if (right === 0) {
    d += ` L ${x + w} ${y + h}`;
  } else {
    const s = right;
    d += ` L ${x + w} ${y + h * 0.5 - th}`;
    d += ` C ${x + w + s * knob * 1.1} ${y + h * 0.5 - th}, ${x + w + s * knob * 1.1} ${y + h * 0.5 + th}, ${x + w} ${y + h * 0.5 + th}`;
    d += ` L ${x + w} ${y + h}`;
  }

  if (bottom === 0) {
    d += ` L ${x} ${y + h}`;
  } else {
    const s = bottom;
    d += ` L ${x + w * 0.5 + tw} ${y + h}`;
    d += ` C ${x + w * 0.5 + tw} ${y + h + s * knob * 1.1}, ${x + w * 0.5 - tw} ${y + h + s * knob * 1.1}, ${x + w * 0.5 - tw} ${y + h}`;
    d += ` L ${x} ${y + h}`;
  }

  if (left === 0) {
    d += ' Z';
  } else {
    const s = -left;
    d += ` L ${x} ${y + h * 0.5 + th}`;
    d += ` C ${x + s * knob * 1.1} ${y + h * 0.5 + th}, ${x + s * knob * 1.1} ${y + h * 0.5 - th}, ${x} ${y + h * 0.5 - th}`;
    d += ' Z';
  }
  return d;
}

export const MemoriesPuzzleBoard: React.FC<{
  lang: Language;
  collectedIds: string[];
}> = ({ lang, collectedIds }) => {
  const ui = UI_STRINGS[lang];
  const collected = ALL_MEMORIES.filter((m) => collectedIds.includes(m.id));
  const [selectedId, setSelectedId] = useState<string | null>(() => collected[0]?.id ?? null);
  const selectedMem = collected.find((m) => m.id === selectedId) ?? collected[0] ?? null;

  // 5 columns x 4 rows interlocking puzzle grid = 20 Lost Memories
  const cols = 5;
  const rows = 4;
  const pw = 104;
  const ph = 52;
  const pad = 16;
  const boardW = cols * pw + pad * 2;
  const boardH = rows * ph + pad * 2;

  return (
    <div>
      <div
        className="relative mb-3 p-1.5 border border-[#d6cfc2]/14 overflow-hidden"
        style={{ backgroundColor: '#0c0f15' }}
        dir="ltr"
      >
        <svg
          viewBox={`0 0 ${boardW} ${boardH}`}
          className="w-full h-auto block max-h-[210px] lg:max-h-[235px]"
          role="img"
          aria-label={ui.memoriesCollectedLabel}
          data-testid="memory-puzzle-board"
        >
          <defs>
            <linearGradient id="memWarmGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ead6aa" />
              <stop offset="100%" stopColor="#b58d52" />
            </linearGradient>
            <linearGradient id="memCoolGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#d3e6f6" />
              <stop offset="100%" stopColor="#6c8fa8" />
            </linearGradient>
          </defs>

          {ALL_MEMORIES.slice(0, cols * rows).map((m, idx) => {
            const r = Math.floor(idx / cols);
            const c = idx % cols;
            const px = pad + c * pw;
            const py = pad + r * ph;
            const isCollected = collectedIds.includes(m.id);
            const isSelected = selectedMem?.id === m.id;
            const isWarm = m.kind === 'letter' || m.kind === 'object';

            const top: -1 | 0 | 1 = r === 0 ? 0 : (r + c) % 2 === 0 ? 1 : -1;
            const bottom: -1 | 0 | 1 = r === rows - 1 ? 0 : (r + 1 + c) % 2 === 0 ? -1 : 1;
            const left: -1 | 0 | 1 = c === 0 ? 0 : (r + c) % 2 === 0 ? -1 : 1;
            const right: -1 | 0 | 1 = c === cols - 1 ? 0 : (r + c + 1) % 2 === 0 ? 1 : -1;

            const pathD = buildJigsawPath(px, py, pw, ph, top, right, bottom, left);
            const cx = px + pw * 0.5;
            const cy = py + ph * 0.5;

            return (
              <g
                key={m.id}
                onClick={() => {
                  if (isCollected) setSelectedId(m.id);
                }}
                style={{ cursor: isCollected ? 'pointer' : 'default' }}
              >
                <path
                  d={pathD}
                  fill={
                    isCollected
                      ? isWarm
                        ? 'url(#memWarmGrad)'
                        : 'url(#memCoolGrad)'
                      : 'rgba(20, 24, 34, 0.72)'
                  }
                  stroke={
                    isSelected
                      ? '#fff8e8'
                      : isCollected
                      ? isWarm
                        ? '#f5e2ba'
                        : '#e6f3ff'
                      : 'rgba(214, 207, 194, 0.16)'
                  }
                  strokeWidth={isSelected ? 2.8 : isCollected ? 1.5 : 1}
                  strokeDasharray={isCollected ? undefined : '4 3'}
                  opacity={isCollected ? 1 : 0.85}
                />

                {isCollected ? (
                  <>
                    {m.kind === 'letter' ? (
                      <circle cx={cx + 22} cy={cy + 12} r="4.5" fill="#7c2528" />
                    ) : m.kind === 'photo' ? (
                      <rect x={cx - 9} y={cy - 16} width="18" height="12" rx="1" fill="rgba(40,52,68,0.45)" />
                    ) : m.kind === 'object' ? (
                      <circle cx={cx} cy={cy - 11} r="4" fill="rgba(255,248,225,0.85)" />
                    ) : (
                      <polygon
                        points={`${cx},${cy - 16} ${cx + 4.5},${cy - 10.5} ${cx},${cy - 5} ${cx - 4.5},${cy - 10.5}`}
                        fill="rgba(255,255,255,0.85)"
                      />
                    )}
                    <text
                      x={cx}
                      y={cy + 9}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="600"
                      fill={isWarm ? '#3a2917' : '#162533'}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </text>
                  </>
                ) : (
                  <text
                    x={cx}
                    y={cy + 4}
                    textAnchor="middle"
                    fontSize="10.5"
                    fill="rgba(168, 162, 152, 0.3)"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {selectedMem ? (
        (() => {
          const isLetter = selectedMem.kind === 'letter' || selectedMem.kind === 'photo';
          return (
            <div
              className={`p-2 border mb-3 ${
                isLetter ? 'border-[#6e5a40]/60 text-[#261b12]' : 'border-[#d6cfc2]/16 text-[#eae5da]'
              }`}
              style={
                isLetter
                  ? {
                      backgroundImage: `url(${LETTER_PARCHMENT_URL})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                    }
                  : { backgroundColor: '#13161d' }
              }
            >
              <div
                className={
                  isLetter
                    ? 'mx-auto max-w-[82%] px-4 py-2 bg-[#e9d5ac]/90 border border-[#8e6d43]/35 shadow-sm'
                    : 'px-3 py-2'
                }
              >
                <div className="flex items-baseline justify-between gap-3 mb-1">
                  <span className="font-display-auto text-sm font-semibold">
                    {lang === 'ar' ? selectedMem.titleAr : selectedMem.titleEn}
                  </span>
                  <span
                    className={`text-[11px] font-medium shrink-0 ${
                      isLetter ? 'text-[#5c3e26]' : 'text-[#8f9fad]'
                    }`}
                  >
                    {ui.areas[selectedMem.areaId].name}
                  </span>
                </div>
                <p
                  className={`text-xs leading-relaxed ${
                    isLetter ? 'text-[#312316]' : 'text-[#bdb7ac]'
                  }`}
                >
                  {lang === 'ar' ? selectedMem.textAr : selectedMem.textEn}
                </p>
              </div>
            </div>
          );
        })()
      ) : (
        <p className="text-xs text-[#949088] py-4 mb-3 text-center">
          {ui.noMemoriesYet}
        </p>
      )}
    </div>
  );
};

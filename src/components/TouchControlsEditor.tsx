import React, { useRef, useState } from 'react';
import { ArrowUp, Check, Hand, Heart, RotateCcw, Sparkles, Sword } from 'lucide-react';
import { UI_STRINGS } from '../game/localization';
import {
  TOUCH_LAYOUT_LIMITS,
  applyOpacityToAll,
  clampTouchSlot,
  cloneDefaultTouchLayout,
} from '../game/touchLayout';
import type { Language, TouchControlId, TouchLayout } from '../game/types';

interface TouchControlsEditorProps {
  lang: Language;
  layout: TouchLayout;
  onChange: (next: TouchLayout) => void;
  onClose: () => void;
}

export const TouchControlsEditor: React.FC<TouchControlsEditorProps> = ({
  lang,
  layout,
  onChange,
  onClose,
}) => {
  const ui = UI_STRINGS[lang];
  const isRtl = lang === 'ar';
  const [selected, setSelected] = useState<TouchControlId>('joystick');
  const dragRef = useRef<{
    id: TouchControlId;
    pointerId: number;
    offsetX: number;
    offsetY: number;
  } | null>(null);

  const labelFor = (id: TouchControlId): string => {
    switch (id) {
      case 'joystick':
        return ui.touchBtnJoystick;
      case 'jump':
        return ui.touchBtnJump;
      case 'attack':
        return ui.touchBtnAttack;
      case 'heavy':
        return ui.touchBtnHeavy;
      case 'interact':
        return ui.touchBtnInteract;
      case 'mend':
        return ui.touchBtnMend;
    }
  };

  const handlePointerDown = (id: TouchControlId, e: React.PointerEvent<HTMLElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setSelected(id);
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    dragRef.current = {
      id,
      pointerId: e.pointerId,
      offsetX: e.clientX - cx,
      offsetY: e.clientY - cy,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (id: TouchControlId, e: React.PointerEvent<HTMLElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.id !== id || drag.pointerId !== e.pointerId) return;
    e.preventDefault();
    const vw = Math.max(1, window.innerWidth);
    const vh = Math.max(1, window.innerHeight);
    const pctX = ((e.clientX - drag.offsetX) / vw) * 100;
    const pctY = ((e.clientY - drag.offsetY) / vh) * 100;
    const nextSlot = clampTouchSlot({
      ...layout[id],
      x: pctX,
      y: pctY,
    });
    onChange({
      ...layout,
      [id]: nextSlot,
    });
  };

  const handlePointerUp = (id: TouchControlId, e: React.PointerEvent<HTMLElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.id !== id || drag.pointerId !== e.pointerId) return;
    e.preventDefault();
    dragRef.current = null;
  };

  const activeSlot = layout[selected];

  const updateSelected = (patch: Partial<{ scale: number; opacity: number }>) => {
    onChange({
      ...layout,
      [selected]: clampTouchSlot({ ...activeSlot, ...patch }),
    });
  };

  const handleReset = () => {
    onChange(cloneDefaultTouchLayout());
  };

  const slotStyle = (id: TouchControlId): React.CSSProperties => {
    const s = layout[id];
    return {
      left: `${s.x}%`,
      top: `${s.y}%`,
      opacity: s.opacity,
      transform: `translate(-50%, -50%) scale(${s.scale})`,
    };
  };

  const ringClass = (id: TouchControlId) =>
    selected === id
      ? 'ring-2 ring-[#f2dfb8] shadow-[0_0_24px_rgba(242,223,184,0.35)]'
      : 'ring-1 ring-[#d6cfc2]/25 hover:ring-[#f2dfb8]/60';

  return (
    <div
      className="fixed inset-0 z-[80] select-none touch-none overflow-hidden"
      dir="ltr"
      data-testid="touch-controls-editor"
      style={{ backgroundColor: 'rgba(6, 8, 12, 0.72)' }}
    >
      {/* Subtle alignment grid guides */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(214,207,194,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(214,207,194,0.16) 1px, transparent 1px)',
          backgroundSize: '10% 10%',
        }}
      />

      {/* Compact Top Inspector Bar */}
      <div
        dir={isRtl ? 'rtl' : 'ltr'}
        className="fixed top-4 inset-x-0 flex justify-center px-3 pointer-events-none z-20"
      >
        <div className="pointer-events-auto w-full max-w-3xl bg-[#0d1018]/94 border border-[#d6cfc2]/25 px-5 py-3.5 shadow-2xl flex flex-col gap-3">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-display-auto text-sm sm:text-base tracking-[0.06em] text-[#f0eae0]">
                  {ui.touchEditorTitle}
                </h2>
                <span className="text-[11px] text-[#b9c9a8]">
                  · {ui.touchSavedAuto}
                </span>
              </div>
              <p className="text-[11px] text-[#a5a096] mt-0.5">{ui.touchEditorHint}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                data-testid="touch-reset-btn"
                onClick={handleReset}
                className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs border border-[#d6cfc2]/25 text-[#d8c8a8] hover:bg-[#1a1f2b] cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{ui.touchResetDefaults}</span>
              </button>
              <button
                type="button"
                data-testid="touch-done-btn"
                onClick={onClose}
                className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold bg-[#ecd9b4] text-[#101319] hover:bg-[#f7e9cb] cursor-pointer whitespace-nowrap"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{ui.touchDoneBtn}</span>
              </button>
            </div>
          </div>

          {/* Per-control Size & Opacity sliders */}
          <div className="grid grid-cols-1 sm:grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)] gap-3 sm:gap-6 items-center pt-2.5 border-t border-[#d6cfc2]/12 text-xs">
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-[#c9b99b] font-medium whitespace-nowrap">
                {labelFor(selected)}
              </span>
              <span dir="ltr" className="text-[10px] font-mono text-[#8c8a84] whitespace-nowrap">
                ({Math.round(activeSlot.x)}%, {Math.round(activeSlot.y)}%)
              </span>
            </div>

            <label className="flex items-center gap-2.5 text-[#cfcac0] min-w-0">
              <span className="shrink-0 whitespace-nowrap">{ui.touchSizeLabel}</span>
              <input
                type="range"
                data-testid="touch-scale-slider"
                min={Math.round(TOUCH_LAYOUT_LIMITS.minScale * 100)}
                max={Math.round(TOUCH_LAYOUT_LIMITS.maxScale * 100)}
                step={5}
                value={Math.round(activeSlot.scale * 100)}
                onChange={(e) => updateSelected({ scale: Number(e.target.value) / 100 })}
                className="flex-1 min-w-[70px] accent-[#e0cfa8] cursor-pointer"
              />
              <span dir="ltr" className="font-mono shrink-0 w-10 text-end tabular-nums text-[#f0eae0]">
                {Math.round(activeSlot.scale * 100)}%
              </span>
            </label>

            <label className="flex items-center gap-2.5 text-[#cfcac0] min-w-0">
              <span className="shrink-0 whitespace-nowrap">{ui.touchOpacityLabel}</span>
              <input
                type="range"
                data-testid="touch-opacity-slider"
                min={Math.round(TOUCH_LAYOUT_LIMITS.minOpacity * 100)}
                max={Math.round(TOUCH_LAYOUT_LIMITS.maxOpacity * 100)}
                step={5}
                value={Math.round(activeSlot.opacity * 100)}
                onChange={(e) => updateSelected({ opacity: Number(e.target.value) / 100 })}
                className="flex-1 min-w-[70px] accent-[#e0cfa8] cursor-pointer"
              />
              <span dir="ltr" className="font-mono shrink-0 w-10 text-end tabular-nums text-[#f0eae0]">
                {Math.round(activeSlot.opacity * 100)}%
              </span>
            </label>
          </div>

          <div className="flex items-center justify-end">
            <button
              type="button"
              onClick={() => onChange(applyOpacityToAll(layout, activeSlot.opacity))}
              className="text-[11px] text-[#c9b99b] hover:underline cursor-pointer"
            >
              {ui.touchApplyOpacityAll} ({Math.round(activeSlot.opacity * 100)}%)
            </button>
          </div>
        </div>
      </div>

      {/* Draggable Joystick */}
      <div
        data-testid="editor-slot-joystick"
        onPointerDown={(e) => handlePointerDown('joystick', e)}
        onPointerMove={(e) => handlePointerMove('joystick', e)}
        onPointerUp={(e) => handlePointerUp('joystick', e)}
        onPointerCancel={(e) => handlePointerUp('joystick', e)}
        style={slotStyle('joystick')}
        className={`fixed w-28 h-28 rounded-full border flex flex-col items-center justify-center cursor-grab active:cursor-grabbing ${ringClass('joystick')}`}
      >
        <div
          className="absolute inset-0 rounded-full pointer-events-none"
          style={{
            backgroundColor: 'rgba(18, 22, 32, 0.42)',
            border: '1px solid rgba(224, 214, 194, 0.42)',
          }}
        />
        <div
          className="w-11 h-11 rounded-full border pointer-events-none"
          style={{
            backgroundColor: 'rgba(235, 226, 204, 0.3)',
            borderColor: 'rgba(248, 242, 228, 0.6)',
          }}
        />
        <span className="absolute -bottom-5 text-[10px] tracking-wide text-[#f0eae0] whitespace-nowrap">
          {ui.touchBtnJoystick}
        </span>
      </div>

      {/* Draggable Jump Button */}
      <button
        type="button"
        data-testid="editor-slot-jump"
        onPointerDown={(e) => handlePointerDown('jump', e)}
        onPointerMove={(e) => handlePointerMove('jump', e)}
        onPointerUp={(e) => handlePointerUp('jump', e)}
        onPointerCancel={(e) => handlePointerUp('jump', e)}
        style={{
          ...slotStyle('jump'),
          backgroundColor: 'rgba(18, 26, 38, 0.48)',
          borderColor: 'rgba(196, 220, 242, 0.56)',
        }}
        className={`fixed w-14 h-14 rounded-full border flex items-center justify-center text-[#e8f0fa] cursor-grab active:cursor-grabbing ${ringClass('jump')}`}
      >
        <ArrowUp className="w-5 h-5 pointer-events-none" />
        <span className="absolute -bottom-5 text-[10px] text-[#f0eae0] whitespace-nowrap pointer-events-none">
          {ui.touchBtnJump}
        </span>
      </button>

      {/* Draggable Attack Button */}
      <button
        type="button"
        data-testid="editor-slot-attack"
        onPointerDown={(e) => handlePointerDown('attack', e)}
        onPointerMove={(e) => handlePointerMove('attack', e)}
        onPointerUp={(e) => handlePointerUp('attack', e)}
        onPointerCancel={(e) => handlePointerUp('attack', e)}
        style={{
          ...slotStyle('attack'),
          backgroundColor: 'rgba(28, 22, 30, 0.48)',
          borderColor: 'rgba(236, 226, 206, 0.56)',
        }}
        className={`fixed w-14 h-14 rounded-full border flex items-center justify-center text-[#f2ece0] cursor-grab active:cursor-grabbing ${ringClass('attack')}`}
      >
        <Sword className="w-5 h-5 pointer-events-none" />
        <span className="absolute -bottom-5 text-[10px] text-[#f0eae0] whitespace-nowrap pointer-events-none">
          {ui.touchBtnAttack}
        </span>
      </button>

      {/* Draggable Heavy Attack Button */}
      <button
        type="button"
        data-testid="editor-slot-heavy"
        onPointerDown={(e) => handlePointerDown('heavy', e)}
        onPointerMove={(e) => handlePointerMove('heavy', e)}
        onPointerUp={(e) => handlePointerUp('heavy', e)}
        onPointerCancel={(e) => handlePointerUp('heavy', e)}
        style={{
          ...slotStyle('heavy'),
          backgroundColor: 'rgba(24, 22, 30, 0.44)',
          borderColor: 'rgba(232, 206, 152, 0.48)',
        }}
        className={`fixed w-11 h-11 rounded-full border flex items-center justify-center text-[#ecd6b0] cursor-grab active:cursor-grabbing ${ringClass('heavy')}`}
      >
        <Sparkles className="w-4 h-4 pointer-events-none" />
        <span className="absolute -bottom-5 text-[10px] text-[#f0eae0] whitespace-nowrap pointer-events-none">
          {ui.touchBtnHeavy}
        </span>
      </button>

      {/* Draggable Interact Button */}
      <button
        type="button"
        data-testid="editor-slot-interact"
        onPointerDown={(e) => handlePointerDown('interact', e)}
        onPointerMove={(e) => handlePointerMove('interact', e)}
        onPointerUp={(e) => handlePointerUp('interact', e)}
        onPointerCancel={(e) => handlePointerUp('interact', e)}
        style={{
          ...slotStyle('interact'),
          backgroundColor: 'rgba(18, 22, 34, 0.54)',
          borderColor: 'rgba(232, 224, 206, 0.55)',
        }}
        className={`fixed h-11 px-3.5 rounded-full border flex items-center gap-1.5 text-xs text-[#f2ece0] cursor-grab active:cursor-grabbing whitespace-nowrap ${ringClass('interact')}`}
      >
        <Hand className="w-3.5 h-3.5 pointer-events-none" />
        <span className="pointer-events-none">{ui.touchBtnInteract}</span>
      </button>

      {/* Draggable Mend Button */}
      <button
        type="button"
        data-testid="editor-slot-mend"
        onPointerDown={(e) => handlePointerDown('mend', e)}
        onPointerMove={(e) => handlePointerMove('mend', e)}
        onPointerUp={(e) => handlePointerUp('mend', e)}
        onPointerCancel={(e) => handlePointerUp('mend', e)}
        style={{
          ...slotStyle('mend'),
          backgroundColor: 'rgba(130, 86, 28, 0.44)',
          borderColor: 'rgba(245, 212, 148, 0.6)',
        }}
        className={`fixed h-10 px-3 rounded-full border flex items-center gap-1.5 text-[11px] text-[#f5e3be] cursor-grab active:cursor-grabbing whitespace-nowrap ${ringClass('mend')}`}
      >
        <Heart className="w-3.5 h-3.5 pointer-events-none" />
        <span className="pointer-events-none">{ui.mendAction}</span>
      </button>
    </div>
  );
};

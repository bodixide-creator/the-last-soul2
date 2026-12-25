import React, { useEffect, useRef, useState } from 'react';
import { Delete, VolumeX } from 'lucide-react';
import { unlockNoForgivenessChapter, validateSecretPassword } from '../game/noForgiveness/secretCode';
import { NF_POST_ENDING_GATE } from '../game/noForgiveness/story';
import { getSpritePack } from '../game/spriteImages';
import type { Language } from '../game/types';

const KEYPAD_BG_URL = '/src/assets/images/nf_keypad_bg_1797980866135.jpg';
const KEYPAD_PANEL_URL = '/src/assets/images/nf_keypad_panel_1797980865442.jpg';
const ENDING_EYE_GLITCH_BG = '/src/assets/images/ending_eye_glitch_1798172697360.jpg';

const AMBIENT_MOTES = [
  { left: '12%', bottom: '18%', size: 3, delay: '0s', dur: '8s' },
  { left: '24%', bottom: '12%', size: 2, delay: '1.8s', dur: '9.5s' },
  { left: '76%', bottom: '14%', size: 3, delay: '0.9s', dur: '7.8s' },
  { left: '88%', bottom: '22%', size: 2, delay: '2.6s', dur: '10.2s' },
  { left: '18%', bottom: '36%', size: 2, delay: '3.4s', dur: '8.8s' },
  { left: '82%', bottom: '34%', size: 2, delay: '1.2s', dur: '9.2s' },
];

let cachedCutoutPanelUrl: string | null = null;

/**
 * Strips the outer connected near-black backdrop from the generated gothic iron
 * lock tablet via edge flood-fill so the carved arch pediment and chamfered
 * corners float transparently over the sealed cathedral vault chamber.
 */
function stripOuterBlackBackdrop(img: HTMLImageElement): string | null {
  try {
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    if (w < 16 || h < 16) return null;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0);
    const imgData = ctx.getImageData(0, 0, w, h);
    const data = imgData.data;
    const visited = new Uint8Array(w * h);
    const queue = new Int32Array(w * h);
    let head = 0;
    let tail = 0;

    const isOuterBg = (idx: number): boolean => {
      const p = idx * 4;
      return data[p] < 18 && data[p + 1] < 18 && data[p + 2] < 22;
    };

    const enqueue = (x: number, y: number) => {
      if (x < 0 || y < 0 || x >= w || y >= h) return;
      const idx = y * w + x;
      if (visited[idx]) return;
      if (!isOuterBg(idx)) return;
      visited[idx] = 1;
      queue[tail++] = idx;
    };

    for (let x = 0; x < w; x++) {
      enqueue(x, 0);
      enqueue(x, h - 1);
    }
    for (let y = 0; y < h; y++) {
      enqueue(0, y);
      enqueue(w - 1, y);
    }

    while (head < tail) {
      const idx = queue[head++];
      data[idx * 4 + 3] = 0;
      const x = idx % w;
      const y = (idx - x) / w;
      enqueue(x - 1, y);
      enqueue(x + 1, y);
      enqueue(x, y - 1);
      enqueue(x, y + 1);
    }

    ctx.putImageData(imgData, 0, 0);
    return canvas.toDataURL('image/png');
  } catch {
    return null;
  }
}

export const PostEndingGateModal: React.FC<{
  lang: Language;
  onStayIllusion: () => void;
  onUnlockedEnter: () => void;
  onEnterWayBack?: () => void;
}> = ({ lang, onStayIllusion, onUnlockedEnter, onEnterWayBack }) => {
  const isRtl = lang === 'ar';
  const [step, setStep] = useState<'eye_glitch' | 'choice' | 'keypad' | 'accepted'>('eye_glitch');
  const [glitchPhaseIdx, setGlitchPhaseIdx] = useState(0);
  const [canSkipEye, setCanSkipEye] = useState(false);
  const [eyeImgFailed, setEyeImgFailed] = useState(false);
  const [code, setCode] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [shake, setShake] = useState(false);
  const [bgFailed, setBgFailed] = useState(false);
  const [panelSrc, setPanelSrc] = useState<string>(() => cachedCutoutPanelUrl ?? KEYPAD_PANEL_URL);
  const [panelFailed, setPanelFailed] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const sprites = getSpritePack();

  useEffect(() => {
    if (cachedCutoutPanelUrl) {
      setPanelSrc(cachedCutoutPanelUrl);
      return;
    }
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      const cutout = stripOuterBlackBackdrop(img);
      if (cutout) {
        cachedCutoutPanelUrl = cutout;
        setPanelSrc(cutout);
      }
    };
    img.onerror = () => {
      if (!cancelled) setPanelFailed(true);
    };
    img.src = KEYPAD_PANEL_URL;
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    return () => {
      try {
        audioCtxRef.current?.close();
      } catch {
        // ignore audio context teardown errors
      }
      audioCtxRef.current = null;
    };
  }, []);

  const playLockTone = (kind: 'key' | 'error' | 'unlock') => {
    try {
      const ua = (navigator as unknown as { userActivation?: { hasBeenActive: boolean } }).userActivation;
      if (ua && !ua.hasBeenActive) return;
      const AudioCtor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtor();
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => {});
        return;
      }
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (kind === 'key') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(165, now);
        osc.frequency.exponentialRampToValueAtTime(72, now + 0.055);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
        osc.start(now);
        osc.stop(now + 0.065);
      } else if (kind === 'error') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(125, now);
        osc.frequency.linearRampToValueAtTime(84, now + 0.22);
        gain.gain.setValueAtTime(0.075, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.start(now);
        osc.stop(now + 0.25);
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.65);
        gain.gain.setValueAtTime(0.09, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
        osc.start(now);
        osc.stop(now + 0.72);
      }
    } catch {
      // ignore blocked Web Audio errors
    }
  };

  const playGlitchBurst = () => {
    try {
      const ua = (navigator as unknown as { userActivation?: { hasBeenActive: boolean } }).userActivation;
      if (ua && !ua.hasBeenActive) return;
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtor();
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => {});
        return;
      }
      const now = ctx.currentTime;

      // Deep sub-bass drop beneath the cracked eye
      const sub = ctx.createOscillator();
      const subGain = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(92, now);
      sub.frequency.exponentialRampToValueAtTime(34, now + 1.45);
      subGain.gain.setValueAtTime(0.001, now);
      subGain.gain.linearRampToValueAtTime(0.11, now + 0.18);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 1.5);
      sub.connect(subGain);
      subGain.connect(ctx.destination);
      sub.start(now);
      sub.stop(now + 1.55);

      // Brief filtered white-noise tear burst synchronized to the flash
      const dur = 0.24;
      const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < ch.length; i++) {
        ch[i] = (Math.random() * 2 - 1) * (i % 90 < 45 ? 1 : 0.35);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1400, now);
      filter.frequency.exponentialRampToValueAtTime(420, now + dur);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.048, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + dur);
      noise.connect(filter);
      filter.connect(ng);
      ng.connect(ctx.destination);
      noise.start(now + 0.55);
    } catch {
      // ignore blocked Web Audio errors
    }
  };

  useEffect(() => {
    if (step !== 'eye_glitch') return;
    playGlitchBurst();
    const skipTimer = window.setTimeout(() => setCanSkipEye(true), 700);
    const t1 = window.setTimeout(() => setGlitchPhaseIdx(1), 900);
    const t2 = window.setTimeout(() => {
      setGlitchPhaseIdx(2);
      playLockTone('error');
    }, 1780);
    const t3 = window.setTimeout(() => setGlitchPhaseIdx(3), 2450);
    const finishTimer = window.setTimeout(() => setStep('choice'), 3200);

    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'Escape') {
        if (Date.now() > 0) setStep('choice');
      }
    };
    const keyAttach = window.setTimeout(() => {
      window.addEventListener('keydown', onKey);
    }, 700);

    return () => {
      window.clearTimeout(skipTimer);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(finishTimer);
      window.clearTimeout(keyAttach);
      window.removeEventListener('keydown', onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  const submitCode = (candidate: string) => {
    if (validateSecretPassword(candidate)) {
      playLockTone('unlock');
      setErrorMsg(null);
      unlockNoForgivenessChapter();
      setStep('accepted');
      window.setTimeout(() => {
        onUnlockedEnter();
      }, 2400);
    } else {
      playLockTone('error');
      setShake(true);
      setErrorMsg(isRtl ? NF_POST_ENDING_GATE.keypadWrongAr : NF_POST_ENDING_GATE.keypadWrongEn);
      window.setTimeout(() => {
        setShake(false);
        setCode('');
      }, 420);
    }
  };

  const pressDigit = (d: string) => {
    if (step !== 'keypad') return;
    if (code.length >= 8) return;
    playLockTone('key');
    setErrorMsg(null);
    const next = code + d;
    setCode(next);
    if (next.length === 8) {
      window.setTimeout(() => submitCode(next), 140);
    }
  };

  const pressBack = () => {
    if (step !== 'keypad') return;
    playLockTone('key');
    setErrorMsg(null);
    setCode((prev) => prev.slice(0, -1));
  };

  useEffect(() => {
    if (step !== 'keypad') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        pressDigit(e.key);
      } else if (e.key === 'Backspace') {
        pressBack();
      } else if (e.key === 'Escape') {
        onStayIllusion();
      } else if (e.key === 'Enter' && code.length === 8) {
        submitCode(code);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const renderVaultBackdrop = (dimOpacity: string, showMotes: boolean) => (
    <>
      {!bgFailed ? (
        <img
          src={KEYPAD_BG_URL}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          onError={() => setBgFailed(true)}
          className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center game-canvas-pixel"
        />
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,#241214_0%,#09080b_55%,#030304_100%)]"
        />
      )}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 ${dimOpacity}`}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.22)_0%,rgba(4,4,6,0.78)_72%,rgba(2,2,4,0.94)_100%)]"
      />
      {showMotes &&
        AMBIENT_MOTES.map((m, idx) => (
          <span
            key={idx}
            aria-hidden="true"
            className="title-ember"
            style={{
              left: m.left,
              bottom: m.bottom,
              width: m.size,
              height: m.size,
              animationDelay: m.delay,
              animationDuration: m.dur,
              background: 'radial-gradient(circle, rgba(210, 88, 76, 0.85) 0%, rgba(140, 32, 32, 0) 74%)',
            }}
          />
        ))}
    </>
  );

  if (step === 'eye_glitch') {
    const flashQuotes = isRtl
      ? ['', '١٠:١٥', 'كنتُ أنتظرك', 'لا تنسَ']
      : ['', '10:15', 'I WAS WAITING', 'DO NOT FORGET'];
    const activeQuote = flashQuotes[glitchPhaseIdx] ?? '';

    return (
      <div
        dir={isRtl ? 'rtl' : 'ltr'}
        data-testid="nf-eye-glitch-sequence"
        onClick={() => {
          if (canSkipEye) setStep('choice');
        }}
        className={`fixed inset-0 z-[95] bg-[#020203] flex items-center justify-center overflow-hidden select-none ${
          canSkipEye ? 'cursor-pointer' : 'cursor-default'
        }`}
      >
        {/* Cracked Ash-and-Silver Pixel-Art Eye matching The Last Soul */}
        {!eyeImgFailed ? (
          <img
            src={ENDING_EYE_GLITCH_BG}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            onError={() => setEyeImgFailed(true)}
            className="nf-eye-sequence pointer-events-none absolute inset-0 w-full h-full object-cover object-center game-canvas-pixel"
          />
        ) : (
          <div
            aria-hidden="true"
            className="nf-eye-sequence pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,#7a746c_0%,#1c191a_36%,#020203_75%)]"
          />
        )}

        {/* Horizontal scanline & chromatic tear bars */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(0deg,rgba(0,0,0,0.28)_0px,rgba(0,0,0,0.28)_2px,transparent_2px,transparent_5px)]"
        />
        <div
          aria-hidden="true"
          className="nf-scan-tear pointer-events-none absolute left-0 right-0 top-[28%] h-3 bg-[#c84a4a]/22 mix-blend-screen"
        />
        <div
          aria-hidden="true"
          className="nf-scan-tear pointer-events-none absolute left-0 right-0 top-[54%] h-2 bg-[#d4dfe8]/25 mix-blend-screen"
          style={{ animationDelay: '180ms' }}
        />
        <div
          aria-hidden="true"
          className="nf-scan-tear pointer-events-none absolute left-0 right-0 top-[71%] h-4 bg-[#9a2e2e]/26 mix-blend-screen"
          style={{ animationDelay: '360ms' }}
        />

        {/* Memory flash typography with chromatic RGB echo */}
        {activeQuote && (
          <div className="relative z-10 px-6 text-center pointer-events-none">
            <p className="nf-rgb-echo font-display-auto text-3xl sm:text-6xl font-semibold tracking-[0.22em] text-[#f4ede2] drop-shadow-[0_0_24px_rgba(180,48,48,0.65)]">
              {activeQuote}
            </p>
          </div>
        )}

        {/* Blinding warm-silver flash cut leading cleanly to the gate */}
        <div
          aria-hidden="true"
          className="nf-gate-flash pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,#f6f1e7_0%,#e2d6c6_55%,#b83c3c_100%)]"
        />

        {canSkipEye && (
          <span className="absolute bottom-6 inset-x-0 text-center text-[11px] tracking-[0.22em] text-[#b4aaa0]/65 pointer-events-none">
            {isRtl ? 'اضغط للمتابعة' : 'CLICK TO CONTINUE'}
          </span>
        )}
      </div>
    );
  }

  if (step === 'accepted') {
    return (
      <div
        dir={isRtl ? 'rtl' : 'ltr'}
        data-testid="nf-gate-accepted"
        className="fixed inset-0 z-[90] bg-[#040405] flex flex-col items-center justify-center p-6 text-center overflow-hidden"
      >
        {renderVaultBackdrop('bg-[#030304]/88', false)}
        <div className="relative z-10 flex flex-col items-center animate-subtle-in">
          <VolumeX className="w-6 h-6 text-[#b24b4b]/80 mb-6" aria-hidden="true" />
          <p className="font-display-auto text-xl sm:text-3xl tracking-[0.06em] text-[#ebe5d9] font-light drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">
            {isRtl ? NF_POST_ENDING_GATE.keypadAcceptedAr : NF_POST_ENDING_GATE.keypadAcceptedEn}
          </p>
        </div>
      </div>
    );
  }

  if (step === 'keypad') {
    const gemGlowOpacity = errorMsg ? 0.72 : Math.min(0.65, 0.16 + code.length * 0.06);

    return (
      <div
        dir={isRtl ? 'rtl' : 'ltr'}
        data-testid="nf-keypad-modal"
        className="fixed inset-0 z-[90] bg-[#050507] flex flex-col items-center justify-center p-4 sm:p-6 select-none overflow-hidden"
      >
        {renderVaultBackdrop('bg-[#070609]/42', true)}

        {/* Wrought-Iron Gothic Lock Tablet */}
        <div
          className={`relative z-10 w-[min(92vw,420px)] aspect-[3/4] max-h-[90vh] flex items-center justify-center ${
            shake ? 'nf-keypad-shake' : 'animate-subtle-in'
          }`}
        >
          {/* Tablet image frame with zero-broken-image fallback */}
          {!panelFailed ? (
            <img
              src={panelSrc}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              onError={() => setPanelFailed(true)}
              className="pointer-events-none absolute inset-0 w-full h-full object-contain drop-shadow-[0_24px_48px_rgba(0,0,0,0.92)] game-canvas-pixel"
            />
          ) : (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-[6%] bg-[#1d1f24] border-2 border-[#5a5e66] shadow-[0_24px_48px_rgba(0,0,0,0.9)]"
            />
          )}

          {/* Subtle dynamic crimson glow on the carved top pediment gem */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 -translate-x-1/2 top-[6.8%] w-16 h-16 rounded-full transition-opacity duration-200"
            style={{
              opacity: gemGlowOpacity,
              background: errorMsg
                ? 'radial-gradient(circle, rgba(220,58,58,0.85) 0%, rgba(155,28,28,0) 70%)'
                : 'radial-gradient(circle, rgba(196,68,68,0.75) 0%, rgba(120,28,28,0) 70%)',
            }}
          />

          {/* Recessed inner slate control bay aligned precisely inside the frame border */}
          <div className="relative z-10 w-[63%] h-[69%] mt-[8%] flex flex-col justify-between py-2.5 sm:py-3.5">
            {/* Engraved header + 8 rune-like digit slots */}
            <div className="text-center">
              <h2 className="font-display-auto text-[11px] sm:text-[13px] font-semibold tracking-[0.2em] text-[#e2dacb] mb-3.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
                {isRtl ? NF_POST_ENDING_GATE.keypadTitleAr : NF_POST_ENDING_GATE.keypadTitleEn}
              </h2>

              <div
                dir="ltr"
                className="flex items-center justify-center gap-1 font-mono tabular-nums"
              >
                {Array.from({ length: 8 }).map((_, i) => (
                  <React.Fragment key={i}>
                    {i === 4 && (
                      <span
                        aria-hidden="true"
                        className="w-px h-5 bg-[#8a7f7a]/55 mx-0.5 shrink-0"
                      />
                    )}
                    <span
                      data-testid={`nf-digit-slot-${i}`}
                      className={`w-[22px] h-[34px] sm:w-[26px] sm:h-[38px] flex items-center justify-center border text-sm sm:text-base transition-colors duration-150 ${
                        code[i]
                          ? 'border-[#c45652] text-[#f7f2e8] bg-[#1a1012] shadow-[inset_0_2px_6px_rgba(0,0,0,0.75),0_0_8px_rgba(182,62,62,0.28)]'
                          : errorMsg
                          ? 'border-[#a84444]/80 text-[#9c5454] bg-[#130d0e] shadow-[inset_0_2px_6px_rgba(0,0,0,0.75)]'
                          : 'border-[#5a606a]/90 text-[#868c97] bg-[#111418] shadow-[inset_0_2px_6px_rgba(0,0,0,0.82)]'
                      }`}
                    >
                      {code[i] ?? '·'}
                    </span>
                  </React.Fragment>
                ))}
              </div>

              <div className="min-h-[22px] flex items-center justify-center mt-2.5">
                {errorMsg ? (
                  <p
                    role="alert"
                    data-testid="nf-keypad-error"
                    className="nf-rgb-echo text-[11px] sm:text-xs text-[#f08484] tracking-wide font-medium drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]"
                  >
                    {errorMsg}
                  </p>
                ) : (
                  <span
                    dir="ltr"
                    className="font-mono tabular-nums text-[11px] tracking-[0.16em] text-[#b4bac4]/85"
                  >
                    {code.length} / 8
                  </span>
                )}
              </div>
            </div>

            {/* Tactile Engraved Iron Keypad Grid */}
            <div dir="ltr" className="grid grid-cols-3 gap-2 sm:gap-2.5">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => pressDigit(d)}
                  className="h-12 sm:h-[52px] border border-[#525861] bg-gradient-to-b from-[#252a32] to-[#14171c] hover:from-[#312326] hover:to-[#1a1113] hover:border-[#b04d4d] active:translate-y-[1px] active:shadow-inner text-[#f0eae0] font-mono tabular-nums text-lg font-medium shadow-[inset_0_1px_0_rgba(255,255,255,0.11),0_3px_6px_rgba(0,0,0,0.58)] focus-visible:outline-2 focus-visible:outline-[#c9b99b] focus-visible:outline-offset-1 transition-all duration-150 cursor-pointer"
                >
                  {d}
                </button>
              ))}
              <button
                type="button"
                aria-label={isRtl ? 'رجوع' : 'Back'}
                onClick={onStayIllusion}
                className="h-12 sm:h-[52px] border border-[#474c54] bg-gradient-to-b from-[#1e2127] to-[#111317] hover:border-[#85807a] hover:text-[#f0ebe2] active:translate-y-[1px] text-[#cec8be] text-xs font-medium tracking-[0.1em] shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_3px_6px_rgba(0,0,0,0.52)] focus-visible:outline-2 focus-visible:outline-[#c9b99b] focus-visible:outline-offset-1 transition-all duration-150 cursor-pointer whitespace-nowrap"
              >
                {isRtl ? 'رجوع' : 'ESC'}
              </button>
              <button
                type="button"
                onClick={() => pressDigit('0')}
                className="h-12 sm:h-[52px] border border-[#525861] bg-gradient-to-b from-[#252a32] to-[#14171c] hover:from-[#312326] hover:to-[#1a1113] hover:border-[#b04d4d] active:translate-y-[1px] active:shadow-inner text-[#f0eae0] font-mono tabular-nums text-lg font-medium shadow-[inset_0_1px_0_rgba(255,255,255,0.11),0_3px_6px_rgba(0,0,0,0.58)] focus-visible:outline-2 focus-visible:outline-[#c9b99b] focus-visible:outline-offset-1 transition-all duration-150 cursor-pointer"
              >
                0
              </button>
              <button
                type="button"
                aria-label={isRtl ? 'حذف' : 'Backspace'}
                onClick={pressBack}
                className="h-12 sm:h-[52px] border border-[#474c54] bg-gradient-to-b from-[#1e2127] to-[#111317] hover:border-[#b04d4d] hover:text-[#f5e7e1] active:translate-y-[1px] text-[#cec2bd] flex items-center justify-center shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_3px_6px_rgba(0,0,0,0.52)] focus-visible:outline-2 focus-visible:outline-[#c9b99b] focus-visible:outline-offset-1 transition-all duration-150 cursor-pointer"
              >
                <Delete className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Choice screen: altered faces of Mother / Beloved / Kareem over dimmed vault chamber
  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      data-testid="nf-post-ending-choice"
      className="fixed inset-0 z-[90] bg-[#060507] flex flex-col items-center justify-center p-6 text-center select-none overflow-hidden"
    >
      {renderVaultBackdrop('bg-[#050407]/72', true)}

      <div className="relative z-10 flex flex-col items-center">
        {/* Subtle altered portrait strip */}
        <div className="flex items-center justify-center gap-6 sm:gap-10 mb-8 opacity-85">
          {sprites.motherPortraitUrl && (
            <img
              src={sprites.motherPortraitUrl}
              alt=""
              className="w-16 h-16 sm:w-20 sm:h-20 object-contain grayscale contrast-125 border border-[#8e3a3a]/35 bg-[#0d0c10]/90 p-1 shadow-[0_8px_20px_rgba(0,0,0,0.65)]"
              style={{ filter: 'grayscale(100%) contrast(140%) brightness(0.75) hue-rotate(-20deg)' }}
            />
          )}
          {sprites.heroPortraitUrl && (
            <img
              src={sprites.heroPortraitUrl}
              alt=""
              className="w-20 h-20 sm:w-24 sm:h-24 object-contain border border-[#b44848]/75 bg-[#1a1316]/90 p-1.5 shadow-[0_10px_28px_rgba(0,0,0,0.8)]"
              style={{ filter: 'grayscale(55%) contrast(135%) brightness(1.18)' }}
            />
          )}
          {sprites.lovePortraitUrl && (
            <img
              src={sprites.lovePortraitUrl}
              alt=""
              className="w-16 h-16 sm:w-20 sm:h-20 object-contain grayscale contrast-125 border border-[#8e3a3a]/35 bg-[#0d0c10]/90 p-1 shadow-[0_8px_20px_rgba(0,0,0,0.65)]"
              style={{ filter: 'grayscale(100%) contrast(140%) brightness(0.75)' }}
            />
          )}
        </div>

        <p className="max-w-xl text-base sm:text-xl text-[#ebe5d9] leading-relaxed mb-10 font-light drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
          {isRtl ? NF_POST_ENDING_GATE.promptAr : NF_POST_ENDING_GATE.promptEn}
        </p>

        <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3.5">
          {onEnterWayBack && (
            <button
              type="button"
              data-testid="nf-enter-wayback-btn"
              onClick={onEnterWayBack}
              className="px-7 py-3 text-sm tracking-[0.08em] border border-[#d6b97c]/75 bg-[#2a2114]/92 text-[#fff0c8] hover:bg-[#3d301d] focus-visible:outline-2 focus-visible:outline-[#c9b99b] focus-visible:outline-offset-2 transition-colors cursor-pointer whitespace-nowrap shadow-[0_0_20px_rgba(214,185,124,0.16)]"
            >
              {isRtl ? 'الفصل الثاني · طريق العودة' : 'Part II · The Way Back'}
            </button>
          )}
          <button
            type="button"
            onClick={onStayIllusion}
            className="px-7 py-3 text-sm tracking-[0.08em] border border-[#dad4c8]/35 bg-[#0b0a0d]/65 text-[#d4cec4] hover:bg-[#1a1a20] focus-visible:outline-2 focus-visible:outline-[#c9b99b] focus-visible:outline-offset-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            {isRtl ? NF_POST_ENDING_GATE.stayIllusionAr : NF_POST_ENDING_GATE.stayIllusionEn}
          </button>
          <button
            type="button"
            data-testid="nf-wake-truth-btn"
            onClick={() => setStep('keypad')}
            className="px-7 py-3 text-sm tracking-[0.08em] border border-[#a83a3a] bg-[#2a1012]/90 text-[#f5efe4] hover:bg-[#44161a] focus-visible:outline-2 focus-visible:outline-[#c9b99b] focus-visible:outline-offset-2 transition-colors cursor-pointer whitespace-nowrap shadow-[0_0_18px_rgba(168,58,58,0.22)]"
          >
            {isRtl ? NF_POST_ENDING_GATE.wakeTruthAr : NF_POST_ENDING_GATE.wakeTruthEn}
          </button>
        </div>
      </div>
    </div>
  );
};

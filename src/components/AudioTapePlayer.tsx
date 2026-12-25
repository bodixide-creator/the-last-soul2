import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Headphones, Pause, Play, RotateCcw, SkipBack, Volume2, VolumeX, X } from 'lucide-react';
import { NF_SPEAKER_NAMES } from '../game/noForgiveness/story';
import type { AudioLogDef } from '../game/noForgiveness/types';
import type { Language } from '../game/types';

interface AudioTapePlayerProps {
  log: AudioLogDef;
  lang: Language;
  muted?: boolean;
  onClose: () => void;
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export const AudioTapePlayer: React.FC<AudioTapePlayerProps> = ({
  log,
  lang,
  muted = false,
  onClose,
}) => {
  const isRtl = lang === 'ar';
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const hissGainRef = useRef<GainNode | null>(null);
  const rafRef = useRef<number>(0);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [levels, setLevels] = useState<number[]>(() => Array.from({ length: 22 }, () => 0.12));
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isStaticEnd, setIsStaticEnd] = useState(false);

  const audioUrl = useMemo(() => `/audio/logs/${log.id}_${lang}.wav`, [log.id, lang]);
  const speakerMeta = NF_SPEAKER_NAMES[log.speaker];
  const transcript = isRtl ? log.transcriptAr : log.transcriptEn;
  const words = useMemo(() => transcript.split(/\s+/), [transcript]);

  // Subtle magnetic cassette mechanical click + hiss bed using Web Audio API
  const ensureAudioGraph = () => {
    const el = audioRef.current;
    if (!el || ctxRef.current) return;
    try {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return;
      const ctx = new AudioCtor();
      ctxRef.current = ctx;

      const src = ctx.createMediaElementSource(el);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.78;
      src.connect(analyser);
      analyser.connect(ctx.destination);
      analyserRef.current = analyser;

      // Very gentle vintage magnetic tape hiss bed
      const bufSize = ctx.sampleRate * 2;
      const noiseBuf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const ch = noiseBuf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) ch[i] = Math.random() * 2 - 1;
      const noiseSrc = ctx.createBufferSource();
      noiseSrc.buffer = noiseBuf;
      noiseSrc.loop = true;

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1850;
      bp.Q.value = 0.7;

      const hissGain = ctx.createGain();
      hissGain.gain.value = 0;
      noiseSrc.connect(bp);
      bp.connect(hissGain);
      hissGain.connect(ctx.destination);
      noiseSrc.start();
      hissGainRef.current = hissGain;
    } catch {
      // Fallback: plain <audio> playback without live analyser
    }
  };

  const playDeckClick = (kind: 'play' | 'stop' | 'static') => {
    const ctx = ctxRef.current;
    if (!ctx || muted) return;
    try {
      const now = ctx.currentTime;
      if (kind === 'static') {
        const len = Math.floor(ctx.sampleRate * 0.28);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          d[i] = (Math.random() * 2 - 1) * (1 - i / len);
        }
        const s = ctx.createBufferSource();
        s.buffer = buf;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.08, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        s.connect(g);
        g.connect(ctx.destination);
        s.start(now);
        return;
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(kind === 'play' ? 210 : 120, now);
      osc.frequency.exponentialRampToValueAtTime(kind === 'play' ? 95 : 58, now + 0.045);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.06);
    } catch {
      // ignore blocked tone
    }
  };

  // Sync hiss gain with playing/muted
  useEffect(() => {
    const ctx = ctxRef.current;
    const g = hissGainRef.current;
    if (!ctx || !g) return;
    const target = isPlaying && !muted ? 0.014 : 0;
    g.gain.setTargetAtTime(target, ctx.currentTime, 0.08);
  }, [isPlaying, muted]);

  // Animate waveform bars from live AnalyserNode
  useEffect(() => {
    const data = new Uint8Array(32);
    const loop = () => {
      const analyser = analyserRef.current;
      if (isPlaying && analyser && !muted) {
        analyser.getByteFrequencyData(data);
        const next: number[] = [];
        for (let i = 0; i < 22; i++) {
          const idx = Math.min(data.length - 1, Math.floor((i / 22) * 20));
          const val = data[idx] / 255;
          next.push(Math.max(0.12, Math.min(1, val * 1.15)));
        }
        setLevels(next);
      } else if (isPlaying) {
        const t = performance.now() / 160;
        setLevels(
          Array.from({ length: 22 }, (_, i) =>
            Math.max(0.14, Math.min(0.9, 0.35 + Math.sin(t + i * 0.7) * 0.25))
          )
        );
      } else {
        setLevels((prev) => prev.map((v) => Math.max(0.1, v * 0.85)));
      }
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, [isPlaying, muted]);

  // Auto-load and attempt autoplay when tape opens
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    setLoadError(null);
    setIsStaticEnd(false);
    setCurrentTime(0);
    el.muted = muted;
    el.currentTime = 0;

    const tryPlay = async () => {
      ensureAudioGraph();
      if (ctxRef.current?.state === 'suspended') {
        await ctxRef.current.resume().catch(() => {});
      }
      try {
        await el.play();
        playDeckClick('play');
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    };
    void tryPlay();

    return () => {
      el.pause();
      try {
        ctxRef.current?.close();
      } catch {
        // ignore close errors
      }
      ctxRef.current = null;
      analyserRef.current = null;
      hissGainRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audioUrl]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.muted = muted;
  }, [muted]);

  const togglePlay = async () => {
    const el = audioRef.current;
    if (!el || loadError) return;
    ensureAudioGraph();
    if (ctxRef.current?.state === 'suspended') {
      await ctxRef.current.resume().catch(() => {});
    }
    if (el.paused) {
      setIsStaticEnd(false);
      if (duration > 0 && el.currentTime >= duration - 0.15) el.currentTime = 0;
      try {
        await el.play();
        playDeckClick('play');
        setIsPlaying(true);
      } catch {
        setLoadError(
          isRtl
            ? 'تعذّر تشغيل التسجيل تلقائيًا. اضغط زر التشغيل مجددًا.'
            : 'Playback was blocked. Press Play to listen.'
        );
      }
    } else {
      el.pause();
      playDeckClick('stop');
      setIsPlaying(false);
    }
  };

  const rewind = (secs: number) => {
    const el = audioRef.current;
    if (!el) return;
    el.currentTime = Math.max(0, el.currentTime - secs);
    setCurrentTime(el.currentTime);
    setIsStaticEnd(false);
  };

  const restart = () => {
    const el = audioRef.current;
    if (!el) return;
    el.currentTime = 0;
    setCurrentTime(0);
    setIsStaticEnd(false);
    void togglePlayIfPaused();
  };

  const togglePlayIfPaused = async () => {
    const el = audioRef.current;
    if (!el) return;
    ensureAudioGraph();
    if (ctxRef.current?.state === 'suspended') {
      await ctxRef.current.resume().catch(() => {});
    }
    try {
      await el.play();
      playDeckClick('play');
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
    }
  };

  const handleScrub = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = audioRef.current;
    if (!el || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const raw = (e.clientX - rect.left) / rect.width;
    const pct = Math.max(0, Math.min(1, isRtl ? 1 - raw : raw));
    el.currentTime = pct * duration;
    setCurrentTime(el.currentTime);
    setIsStaticEnd(false);
  };

  // Space toggles Play/Pause cleanly inside deck
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        e.stopPropagation();
        void togglePlay();
      } else if (e.code === 'KeyR') {
        e.preventDefault();
        restart();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  });

  const progress = duration > 0 ? Math.min(1, currentTime / duration) : 0;
  const activeWordIdx = isPlaying || currentTime > 0 ? Math.floor(progress * words.length) : -1;

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      data-testid="nf-audiolog-modal"
      className="fixed inset-0 z-[95] bg-[#040306]/90 flex items-center justify-center p-4 sm:p-6 select-none"
      onClick={onClose}
    >
      <audio
        ref={audioRef}
        src={audioUrl}
        preload="auto"
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => {
          setIsPlaying(false);
          if (log.cutShort) {
            setIsStaticEnd(true);
            playDeckClick('static');
          }
        }}
        onError={() => {
          setIsPlaying(false);
          setLoadError(
            isRtl
              ? 'ملف الصوت غير متاح لهذا الشريط حاليًا.'
              : 'Audio recording file is unavailable for this tape.'
          );
        }}
      />

      <div
        className="soul-frame w-full max-w-xl p-5 sm:p-7 animate-subtle-in border-[#9a3a3a]/55"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#9a3a3a]/28">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2 text-xs tracking-[0.2em] text-[#c86666] uppercase">
              <Headphones className="w-4 h-4 shrink-0" />
              <span>{isRtl ? log.titleAr : log.titleEn}</span>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-[#b4aca2]">
              <span
                className="inline-block w-2 h-2 rounded-full"
                style={{ backgroundColor: speakerMeta.color }}
              />
              <span style={{ color: speakerMeta.color }}>
                {isRtl ? speakerMeta.ar : speakerMeta.en}
              </span>
              {muted && (
                <span className="inline-flex items-center gap-1 text-[#9a8682] ms-2">
                  <VolumeX className="w-3 h-3" />
                  {isRtl ? 'مكتوم' : 'Muted'}
                </span>
              )}
              {!muted && isPlaying && (
                <span className="inline-flex items-center gap-1 text-[#c9b99b] ms-2">
                  <Volume2 className="w-3 h-3" />
                  {isRtl ? 'يعمل الآن' : 'Playing'}
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            aria-label={isRtl ? 'إغلاق' : 'Close'}
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center border border-[#726b6e]/40 text-[#b4aca2] hover:text-[#f2ebe0] hover:border-[#b04a4a] cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Cracked Magnetic Cassette Deck */}
        <div className="mt-5 p-4 bg-[#0b0a0e] border border-[#564844]/65 shadow-[inset_0_4px_16px_rgba(0,0,0,0.75)] relative overflow-hidden">
          {isStaticEnd && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[#c24444]/10 nf-static-flicker"
            />
          )}

          {/* Twin Cassette Reels */}
          <div className="flex items-center justify-between gap-4 px-2 sm:px-6 mb-4">
            {[0, 1].map((reelIdx) => (
              <div
                key={reelIdx}
                className={`relative w-14 h-14 sm:w-16 sm:h-16 rounded-full border-2 border-[#7c6a5c] bg-[#161418] flex items-center justify-center shrink-0 ${
                  isPlaying ? 'nf-reel-spin' : ''
                }`}
              >
                <div className="w-5 h-5 rounded-full border border-[#b49670] bg-[#0a090c]" />
                {[0, 60, 120, 180, 240, 300].map((deg) => (
                  <span
                    key={deg}
                    aria-hidden="true"
                    className="absolute w-1 h-2 bg-[#b49670]/70"
                    style={{ transform: `rotate(${deg}deg) translateY(-16px)` }}
                  />
                ))}
              </div>
            ))}

            {/* Live Waveform Visualizer */}
            <div className="flex-1 h-14 flex items-center justify-center gap-[3px] px-2">
              {levels.map((lv, idx) => {
                const active = idx / levels.length <= progress;
                return (
                  <span
                    key={idx}
                    className="w-[3px] sm:w-1 transition-all duration-75"
                    style={{
                      height: `${Math.round(lv * 48)}px`,
                      backgroundColor: active
                        ? '#c85852'
                        : isPlaying
                        ? 'rgba(201, 185, 155, 0.55)'
                        : 'rgba(130, 122, 118, 0.35)',
                    }}
                  />
                );
              })}
            </div>
          </div>

          {/* Scrubbable Progress Bar */}
          <div
            role="slider"
            aria-label={isRtl ? 'شريط التقدم' : 'Playback progress'}
            aria-valuemin={0}
            aria-valuemax={Math.round(duration || 100)}
            aria-valuenow={Math.round(currentTime)}
            tabIndex={0}
            onClick={handleScrub}
            className="h-2 w-full bg-[#1a1618] border border-[#4c423f] cursor-pointer relative overflow-hidden"
          >
            <div
              className="h-full bg-gradient-to-r from-[#8f2e32] to-[#d06d5c] transition-all duration-75"
              style={{ width: `${progress * 100}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-[#a8a098] mt-1.5">
            <span>{formatTime(currentTime)}</span>
            <span className="text-[10px] tracking-[0.22em] text-[#8c7872] uppercase">
              {isStaticEnd
                ? isRtl
                  ? '[ انقطع التسجيل ]'
                  : '[ TAPE CUT ]'
                : log.cutShort
                ? isRtl
                  ? 'شريط متقطع'
                  : 'DAMAGED TAPE'
                : isRtl
                ? 'تسجيل أصلي'
                : 'ARCHIVAL TAPE'}
            </span>
            <span>{duration > 0 ? formatTime(duration) : log.durationLabel}</span>
          </div>

          {/* Deck Controls */}
          <div className="flex items-center justify-center gap-3 mt-4">
            <button
              type="button"
              aria-label={isRtl ? 'إرجاع 5 ثوانٍ' : 'Rewind 5 seconds'}
              onClick={() => rewind(5)}
              className="w-9 h-9 border border-[#6e605b]/55 bg-[#151215] hover:border-[#c9b99b] text-[#d6cec2] flex items-center justify-center cursor-pointer"
            >
              <SkipBack className="w-4 h-4" />
            </button>

            <button
              type="button"
              data-testid="nf-audiolog-play-btn"
              aria-label={isPlaying ? (isRtl ? 'إيقاف مؤقت' : 'Pause') : isRtl ? 'تشغيل' : 'Play'}
              onClick={() => void togglePlay()}
              className="px-6 h-10 border border-[#c0544e] bg-[#2a1012] hover:bg-[#3f161a] text-[#f5efe6] flex items-center gap-2 text-xs tracking-[0.16em] uppercase cursor-pointer transition-colors"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{isPlaying ? (isRtl ? 'إيقاف' : 'Pause') : isRtl ? 'استمع' : 'Listen'}</span>
            </button>

            <button
              type="button"
              aria-label={isRtl ? 'إعادة من البداية' : 'Restart'}
              onClick={restart}
              className="w-9 h-9 border border-[#6e605b]/55 bg-[#151215] hover:border-[#c9b99b] text-[#d6cec2] flex items-center justify-center cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Live Synced Transcript */}
        <p className="mt-5 text-sm sm:text-base leading-relaxed min-h-[4rem] text-center italic">
          {words.map((word, idx) => {
            const lit = activeWordIdx >= 0 && idx <= activeWordIdx;
            const current = activeWordIdx >= 0 && idx === activeWordIdx;
            return (
              <span
                key={idx}
                className={
                  current
                    ? 'text-[#f8efe0] font-medium transition-colors duration-150'
                    : lit
                    ? 'text-[#dcd3c4] transition-colors duration-150'
                    : 'text-[#8c847d] transition-colors duration-150'
                }
              >
                {word}{' '}
              </span>
            );
          })}
        </p>

        {loadError && (
          <p role="alert" className="mt-3 text-center text-xs text-[#e0827a]">
            {loadError}
          </p>
        )}

        <div className="mt-5 pt-3 border-t border-[#726b6e]/25 flex items-center justify-between text-[11px] text-[#908880]">
          <span>{isRtl ? 'Space تشغيل/إيقاف · R إعادة · Esc إغلاق' : 'Space Play/Pause · R Restart · Esc Close'}</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs tracking-[0.16em] border border-[#9a3a3a]/70 bg-[#1e0d10] text-[#efe8dc] hover:bg-[#321418] cursor-pointer"
          >
            {isRtl ? 'إغلاق' : 'CLOSE'}
          </button>
        </div>
      </div>
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import { Award, Check, Compass, Headphones, Lock, Play, Skull } from 'lucide-react';
import { UI_STRINGS } from '../game/localization';
import { loadNfSave } from '../game/noForgiveness/secretCode';
import { NF_STAGES_LIST } from '../game/noForgiveness/stages';
import { NF_AUDIO_LOGS } from '../game/noForgiveness/story';
import type { AudioLogDef, SecretStageId } from '../game/noForgiveness/types';
import { loadAllSaveSlots } from '../game/storage';
import {
  CHAPTER_LIST,
  evaluateAchievements,
  getUnlockedChapterIds,
  hasCompletedPart1,
} from '../game/systems/achievements';
import { loadWayBackProgress } from '../game/wayBack/data';
import type { AreaId, Language } from '../game/types';
import { AudioTapePlayer } from './AudioTapePlayer';
import { ModalShell, OverlayButton } from './Overlays';

interface JourneyModalProps {
  lang: Language;
  initialTab?: 'chapters' | 'achievements' | 'season2';
  onSelectChapter: (areaId: AreaId) => void;
  onSelectNfStage?: (stageId: SecretStageId) => void;
  onClose: () => void;
}

export const JourneyModal: React.FC<JourneyModalProps> = ({
  lang,
  initialTab = 'chapters',
  onSelectChapter,
  onSelectNfStage,
  onClose,
}) => {
  const ui = UI_STRINGS[lang];
  const isAr = lang === 'ar';
  const [tab, setTab] = useState<'chapters' | 'achievements' | 'season2'>(initialTab);
  const [playingLog, setPlayingLog] = useState<AudioLogDef | null>(null);

  const saves = useMemo(() => loadAllSaveSlots(), []);
  const wayBack = useMemo(() => loadWayBackProgress(), []);
  const nfSave = useMemo(() => loadNfSave(), []);
  const unlockedChapters = useMemo(() => getUnlockedChapterIds(saves), [saves]);
  const achievements = useMemo(() => evaluateAchievements(saves, wayBack), [saves, wayBack]);
  const unlockedAchCount = achievements.filter((a) => a.unlocked).length;
  const part1Cleared = useMemo(() => hasCompletedPart1(saves), [saves]);
  const nfAvailable =
    nfSave.unlocked ||
    (typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('nf_chapter') === '1');

  const endingsList = [
    {
      id: 'part1_dawn',
      titleEn: 'Ending I · First Morning',
      titleAr: 'النهاية ١ · أول صباح',
      descEn: 'Silence Despair and open the curtains in Part I.',
      descAr: 'اهزم اليأس وافتح الستائر في الفصل الأول.',
      done: part1Cleared,
    },
    {
      id: 'wb_complete',
      titleEn: 'Ending II · The Way Back',
      titleAr: 'النهاية ٢ · طريق العودة',
      descEn: 'Recover all 6 keepsakes across the sunlit stages.',
      descAr: 'اجمع التذكارات الستة في مراحل طريق العودة.',
      done: wayBack.collectedKeepsakes.length >= 6,
    },
    {
      id: 'nf_truth',
      titleEn: 'Secret Ending · No Forgiveness',
      titleAr: 'النهاية السرية · لا غفران',
      descEn: 'Complete the 8 psychological stages and face the Final Judge.',
      descAr: 'أكمل المراحل النفسية الثماني وواجه القاضي الأخير.',
      done: nfSave.completed,
    },
  ];
  const unlockedEndingsCount = endingsList.filter((e) => e.done).length;

  return (
    <ModalShell
      title={
        tab === 'chapters'
          ? ui.chaptersTitle
          : tab === 'achievements'
          ? ui.achievementsTitle
          : isAr
          ? 'الموسم الثاني · لا غفران'
          : 'Season 2 · NO FORGIVENESS'
      }
      lang={lang}
      maxWidth="max-w-3xl"
    >
      {/* Tabs */}
      <div className="flex items-center gap-2 mb-4 pb-2 border-b border-[#d6cfc2]/14 overflow-x-auto">
        <button
          type="button"
          data-testid="journey-tab-chapters"
          onClick={() => setTab('chapters')}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs border transition-colors cursor-pointer whitespace-nowrap ${
            tab === 'chapters'
              ? 'bg-[#dfdace] text-[#0c0e12] border-[#dfdace] font-semibold'
              : 'bg-transparent text-[#bfb9ae] border-[#d6cfc2]/20 hover:border-[#d6cfc2]/45'
          }`}
        >
          <Compass className="w-3.5 h-3.5" />
          <span>{ui.chaptersTitle}</span>
          <span className="font-mono text-[10px] tabular-nums opacity-80">
            {unlockedChapters.size}/{CHAPTER_LIST.length}
          </span>
        </button>

        <button
          type="button"
          data-testid="journey-tab-achievements"
          onClick={() => setTab('achievements')}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs border transition-colors cursor-pointer whitespace-nowrap ${
            tab === 'achievements'
              ? 'bg-[#dfdace] text-[#0c0e12] border-[#dfdace] font-semibold'
              : 'bg-transparent text-[#bfb9ae] border-[#d6cfc2]/20 hover:border-[#d6cfc2]/45'
          }`}
        >
          <Award className="w-3.5 h-3.5" />
          <span>{ui.achievementsTitle}</span>
          <span className="font-mono text-[10px] tabular-nums opacity-80">
            {unlockedAchCount}/{achievements.length}
          </span>
        </button>

        <button
          type="button"
          data-testid="journey-tab-season2"
          onClick={() => setTab('season2')}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs border transition-colors cursor-pointer whitespace-nowrap ${
            tab === 'season2'
              ? 'bg-[#9a2e34] text-[#f5efe6] border-[#c25454] font-semibold'
              : 'bg-transparent text-[#d1a4a6] border-[#9a2e34]/40 hover:border-[#c25454]'
          }`}
        >
          <Skull className="w-3.5 h-3.5" />
          <span>{isAr ? 'الموسم الثاني' : 'Season 2'}</span>
          <span className="font-mono text-[10px] tabular-nums opacity-85">
            {nfSave.collectedAudioLogs.length}/{NF_AUDIO_LOGS.length}
          </span>
        </button>
      </div>

      {/* Chapters Tab (Part I) */}
      {tab === 'chapters' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 mb-5">
          {CHAPTER_LIST.map((ch) => {
            const unlocked = unlockedChapters.has(ch.areaId);
            return (
              <button
                key={ch.areaId}
                type="button"
                disabled={!unlocked}
                data-testid={`chapter-btn-${ch.areaId}`}
                onClick={() => onSelectChapter(ch.areaId)}
                className={`p-3 border text-start flex flex-col justify-between gap-2 transition-colors ${
                  unlocked
                    ? 'border-[#c9b99b]/32 bg-[#14171f] hover:border-[#e6c982] hover:bg-[#1b1f29] cursor-pointer'
                    : 'border-[#d6cfc2]/10 bg-[#0d0f14] opacity-50 cursor-not-allowed'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[10px] font-mono text-[#c9b99b]/85 tracking-[0.14em]">
                      {ch.index === 0 ? '00' : `0${ch.index}`} · {isAr ? ch.conceptAr : ch.conceptEn}
                    </div>
                    <div className="font-display-auto text-sm text-[#f0eae0] mt-0.5">
                      {isAr ? ch.titleAr : ch.titleEn}
                    </div>
                  </div>
                  {unlocked ? (
                    <Play className="w-3.5 h-3.5 text-[#e6c982] shrink-0 mt-1" />
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-[#78746d] shrink-0 mt-1" />
                  )}
                </div>
                <div className="text-[10px] text-[#9e978b]">
                  {unlocked ? ui.replayLabel : ui.lockedLabel}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Achievements Tab */}
      {tab === 'achievements' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-5">
          {achievements.map((ach) => (
            <div
              key={ach.id}
              data-testid={`achievement-${ach.id}`}
              className={`p-3 border flex items-start gap-3 ${
                ach.unlocked
                  ? 'border-[#e6c982]/42 bg-[#181713]'
                  : 'border-[#d6cfc2]/12 bg-[#0f1117] opacity-72'
              }`}
            >
              <div
                className={`w-9 h-9 shrink-0 flex items-center justify-center border ${
                  ach.unlocked
                    ? 'border-[#f2c96b]/65 bg-[#332712] text-[#ffe59c]'
                    : 'border-[#d6cfc2]/18 bg-[#12151d] text-[#6d6a64]'
                }`}
              >
                {ach.unlocked ? <Check className="w-4 h-4" /> : <Award className="w-4 h-4" />}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display-auto text-sm text-[#f0eae0] truncate">
                    {isAr ? ach.titleAr : ach.titleEn}
                  </span>
                  {ach.progressText && (
                    <span className="font-mono text-[10px] tabular-nums text-[#d6c294] shrink-0">
                      {ach.progressText}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-[#a6a095] mt-0.5 leading-snug">
                  {isAr ? ach.descAr : ach.descEn}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Season 2: Chapter Select, Tapes Archive & Endings Tracker */}
      {tab === 'season2' && (
        <div className="space-y-5 mb-5 max-h-[60vh] overflow-y-auto pe-1">
          {/* Endings Tracker */}
          <div>
            <div className="flex items-center justify-between text-[11px] tracking-[0.18em] uppercase text-[#c9a8a8] mb-2">
              <span>{isAr ? 'سجل النهايات' : 'Endings Tracker'}</span>
              <span className="font-mono tabular-nums">
                {unlockedEndingsCount}/{endingsList.length}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {endingsList.map((end) => (
                <div
                  key={end.id}
                  data-testid={`ending-tracker-${end.id}`}
                  className={`p-2.5 border ${
                    end.done
                      ? 'border-[#e6c982]/45 bg-[#1b1712]'
                      : 'border-[#d6cfc2]/12 bg-[#0d0f14] opacity-65'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-[#f0eae0] font-medium truncate">
                      {isAr ? end.titleAr : end.titleEn}
                    </span>
                    {end.done ? (
                      <Check className="w-3.5 h-3.5 text-[#f2c96b] shrink-0" />
                    ) : (
                      <Lock className="w-3 h-3 text-[#78746d] shrink-0" />
                    )}
                  </div>
                  <p className="text-[10px] text-[#9e978b] mt-1 leading-snug">
                    {isAr ? end.descAr : end.descEn}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 8 Stages */}
          <div>
            <div className="flex items-center justify-between text-[11px] tracking-[0.18em] uppercase text-[#c9a8a8] mb-2">
              <span>{isAr ? 'مراحل لا غفران' : 'NO FORGIVENESS Stages'}</span>
              <span className="font-mono tabular-nums">
                {nfAvailable ? `${nfSave.unlockedStages.length}/${NF_STAGES_LIST.length}` : 'LOCKED'}
              </span>
            </div>
            {!nfAvailable ? (
              <div className="p-4 border border-[#8e3636]/35 bg-[#120d10] text-center text-xs text-[#c7b3b4]">
                {isAr
                  ? 'افتح الفصل السري من نهاية الفصل الأول أو عبر كلمة السر لإعادة لعب مراحله الثماني.'
                  : 'Unlock the secret chapter after Part I’s ending keypad to replay its 8 stages.'}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                {NF_STAGES_LIST.map((st) => {
                  const unlocked =
                    nfSave.unlockedStages.includes(st.id) ||
                    (typeof window !== 'undefined' &&
                      new URLSearchParams(window.location.search).get('nf_chapter') === '1');
                  const stageLog = NF_AUDIO_LOGS.find((l) => l.stageId === st.id);
                  const hasLog = stageLog && nfSave.collectedAudioLogs.includes(stageLog.id);
                  return (
                    <button
                      key={st.id}
                      type="button"
                      disabled={!unlocked || !onSelectNfStage}
                      data-testid={`nf-stage-select-${st.id}`}
                      onClick={() => onSelectNfStage?.(st.id)}
                      className={`p-2.5 border text-start flex flex-col justify-between gap-1.5 transition-colors ${
                        unlocked
                          ? 'border-[#8e3636]/45 bg-[#150e11] hover:border-[#d45c5c] hover:bg-[#221318] cursor-pointer'
                          : 'border-[#d6cfc2]/10 bg-[#0d0f14] opacity-45 cursor-not-allowed'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-1.5">
                        <span className="font-mono text-[10px] text-[#c96a6d]">
                          0{st.index}
                        </span>
                        <div className="flex items-center gap-1">
                          {hasLog && <Headphones className="w-3 h-3 text-[#e6c982]" />}
                          {st.boss && <Skull className="w-3 h-3 text-[#c25454]" />}
                          {!unlocked && <Lock className="w-3 h-3 text-[#78746d]" />}
                        </div>
                      </div>
                      <div className="font-display-auto text-xs text-[#f2ece0] leading-snug">
                        {isAr ? st.titleAr : st.titleEn}
                      </div>
                      <div className="text-[10px] text-[#a09396] truncate">
                        {isAr ? st.subtitleAr : st.subtitleEn}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Collected Audio Tapes */}
          <div>
            <div className="flex items-center justify-between text-[11px] tracking-[0.18em] uppercase text-[#c9a8a8] mb-2">
              <span>{isAr ? 'أرشيف التسجيلات الصوتية' : 'Audio Tape Archive'}</span>
              <span className="font-mono tabular-nums">
                {nfSave.collectedAudioLogs.length}/{NF_AUDIO_LOGS.length}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {NF_AUDIO_LOGS.map((log) => {
                const collected = nfSave.collectedAudioLogs.includes(log.id);
                return (
                  <button
                    key={log.id}
                    type="button"
                    disabled={!collected}
                    onClick={() => setPlayingLog(log)}
                    className={`px-3 py-2 border flex items-center justify-between gap-2 text-start text-xs transition-colors ${
                      collected
                        ? 'border-[#8e3636]/45 bg-[#161013] hover:border-[#e6c982] text-[#f0eae0] cursor-pointer'
                        : 'border-[#d6cfc2]/10 bg-[#0d0f14] text-[#706a6c] opacity-60 cursor-not-allowed'
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      {collected ? (
                        <Play className="w-3 h-3 text-[#d45c5c] shrink-0" />
                      ) : (
                        <Lock className="w-3 h-3 shrink-0" />
                      )}
                      <span className="truncate">{isAr ? log.titleAr : log.titleEn}</span>
                    </span>
                    <span className="font-mono text-[10px] shrink-0">
                      {collected ? log.durationLabel : '--:--'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-end">
        <OverlayButton onClick={onClose}>{ui.close}</OverlayButton>
      </div>

      {playingLog && (
        <AudioTapePlayer
          log={playingLog}
          lang={lang}
          muted={false}
          onClose={() => setPlayingLog(null)}
        />
      )}
    </ModalShell>
  );
};

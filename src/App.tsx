import React, { useEffect, useRef, useState } from 'react';
import { BagModal } from './components/BagModal';
import { CutsceneOverlay } from './components/CutsceneOverlay';
import { GameHud } from './components/GameHud';
import { MobileControls } from './components/MobileControls';
import { PostEndingGateModal } from './components/NoForgivenessOverlay';
import { NoForgivenessView } from './components/NoForgivenessView';
import type { SecretStageId } from './game/noForgiveness/types';
import { TouchControlsEditor } from './components/TouchControlsEditor';
import { WayBackView } from './components/WayBackView';
import { MemoryMuseum2D } from './components/MemoryMuseum2D';
import { JourneyModal } from './components/JourneyModal';
import {
  CreditsModal,
  MemoriesModal,
  ModalShell,
  OverlayButton,
  SaveSlotsModal,
  SettingsModal,
  TitleMenu,
} from './components/Overlays';
import { ALL_MEMORIES } from './game/levels';
import { GameEngine } from './game/engine';
import { UI_STRINGS } from './game/localization';
import { isNoForgivenessUnlocked } from './game/noForgiveness/secretCode';
import { formatPlaytime } from './game/physics';
import { hasAnySave, loadAllSaveSlots, loadSettings, saveSettings } from './game/storage';
import { hasCompletedPart1 } from './game/systems/achievements';
import { mergeTouchLayout } from './game/touchLayout';
import type { GameSettings, HudSnapshot } from './game/types';
import { useMenuController } from './hooks/useMenuController';

type SubModal = 'none' | 'newSlot' | 'load' | 'save' | 'journey' | 'settings' | 'touchEditor' | 'memories' | 'bag' | 'overwrite' | 'quit';

const INITIAL_HUD: HudSnapshot = {
  mode: 'title',
  areaId: 'woods',
  areaIndex: 1,
  hp: 100,
  maxHp: 100,
  ghostHp: 100,
  soul: 100,
  maxSoul: 100,
  objectiveKey: 'objectiveFindSoul',
  areaBannerText: null,
  areaBannerSub: null,
  areaBannerAlpha: 0,
  promptHint: null,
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
  canContinue: hasAnySave(),
  deathReasonKey: 'deathSlain',
  toastText: null,
  soulPulseCooldown: 1,
  dashCooldown: 1,
  unlockedWeapons: ['ashen_blade'],
  activeWeaponId: 'ashen_blade',
  activePuzzleStatus: null,
  controllerConnected: false,
  isPlayStationController: false,
  soulsCollected: 0,
  lanternBonusDamage: 0,
  canMend: false,
  openedChests: [],
  encounteredEnemies: [],
  defeatedEnemyCounts: {},
};

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);

  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [subModal, setSubModal] = useState<SubModal>('none');
  const [nfMode, setNfMode] = useState<'off' | 'gate' | 'playing'>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('nf_chapter') === '1') return 'playing';
    if (params.get('nf_gate') === '1') return 'gate';
    return 'off';
  });
  const [nfUnlocked, setNfUnlocked] = useState<boolean>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('nf_chapter') === '1' || isNoForgivenessUnlocked();
  });
  const [nfInitialStage, setNfInitialStage] = useState<SecretStageId | undefined>(undefined);
  const [stayedInIllusion, setStayedInIllusion] = useState(false);
  const [pendingNewSlot, setPendingNewSlot] = useState<number>(0);
  const [wayBackMode, setWayBackMode] = useState<'off' | 'playing' | 'museum'>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('wb') === '1') return 'playing';
    if (params.get('museum') === '1') return 'museum';
    return 'off';
  });
  const [part1Unlocked, setPart1Unlocked] = useState<boolean>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('wb') === '1' || hasCompletedPart1(loadAllSaveSlots());
  });

  // Refresh Part II unlock flag whenever player returns to title or reaches ending
  useEffect(() => {
    if (hud.mode === 'title' || hud.mode === 'ending') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('wb') === '1' || hasCompletedPart1(loadAllSaveSlots())) {
        setPart1Unlocked(true);
      }
    }
  }, [hud.mode]);

  // Post-ending glitch prompt triggers subtly after original ending title settles
  useEffect(() => {
    if (hud.mode === 'ending' && hud.endingPhase?.stage === 'title' && !stayedInIllusion && nfMode === 'off') {
      const t = window.setTimeout(() => {
        setNfMode('gate');
      }, 2200);
      return () => window.clearTimeout(t);
    }
    if (hud.mode !== 'ending' && stayedInIllusion) {
      setStayedInIllusion(false);
    }
  }, [hud.mode, hud.endingPhase?.stage, stayedInIllusion, nfMode]);

  // Sync RTL direction & language attribute globally on live switch
  useEffect(() => {
    document.documentElement.lang = settings.language;
    document.documentElement.dir = settings.language === 'ar' ? 'rtl' : 'ltr';
  }, [settings.language]);

  // Mount isolated 60fps GameEngine only when NOT inside the secret NO FORGIVENESS chapter
  useEffect(() => {
    if (nfMode === 'playing' || wayBackMode !== 'off') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const engine = new GameEngine(canvas, loadSettings(), (snapshot) => {
      setHud(snapshot);
    });
    engine.onBagToggle = () => {
      setSubModal((prev) => (prev === 'bag' ? 'none' : 'bag'));
    };
    engineRef.current = engine;
    return () => {
      engine.onBagToggle = null;
      engine.dispose();
      engineRef.current = null;
    };
  }, [nfMode, wayBackMode]);

  useEffect(() => {
    engineRef.current?.setBagOpen(subModal === 'bag');
  }, [subModal]);

  const handleSettingsChange = (next: GameSettings) => {
    setSettings(next);
    saveSettings(next);
    engineRef.current?.applySettings(next);
  };

  const handleToggleMute = () => {
    engineRef.current?.toggleMute();
    setSettings((prev) => {
      const next = { ...prev, muted: !prev.muted };
      saveSettings(next);
      return next;
    });
  };

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.setSuspended(wayBackMode !== 'off' || nfMode === 'playing');
    if (wayBackMode === 'playing') {
      engine.setExternalMusicTheme('way_back', 'none');
    } else if (wayBackMode === 'museum') {
      engine.setExternalMusicTheme('memory_museum', 'none');
    }
  }, [wayBackMode, nfMode]);

  const handleNewGameRequest = () => {
    setSubModal('newSlot');
  };

  const isMenuActive =
    nfMode === 'off' &&
    wayBackMode === 'off' &&
    (hud.mode === 'title' ||
      hud.mode === 'paused' ||
      hud.mode === 'gameover' ||
      hud.mode === 'credits' ||
      subModal !== 'none' ||
      (hud.mode === 'ending' && hud.endingPhase?.stage === 'title'));

  const handleMenuBack = () => {
    if (subModal === 'touchEditor') {
      setSubModal('settings');
      return;
    }
    if (subModal !== 'none') {
      setSubModal('none');
      return;
    }
    if (hud.mode === 'credits') {
      engineRef.current?.returnToTitle();
      return;
    }
    if (hud.mode === 'paused') {
      engineRef.current?.resumeGame();
    }
  };

  useMenuController({
    active: isMenuActive,
    scopeKey: `${hud.mode}:${subModal}`,
    bindings: settings.gamepadBindings,
    onSound: (confirm) => engineRef.current?.playUiSound(confirm),
    onBack:
      subModal !== 'none' || hud.mode === 'credits' || hud.mode === 'paused'
        ? handleMenuBack
        : undefined,
    onStartShortcut:
      hud.mode === 'title' && subModal === 'none'
        ? () => {
            if (hud.canContinue) engineRef.current?.continueLatestSave();
            else engineRef.current?.startNewGame();
          }
        : undefined,
    onToggleLanguage:
      hud.mode === 'title' && subModal === 'none'
        ? () =>
            handleSettingsChange({
              ...settings,
              language: settings.language === 'ar' ? 'en' : 'ar',
            })
        : undefined,
  });

  const ui = UI_STRINGS[settings.language];

  return (
    <main className="relative w-full h-full overflow-hidden bg-[#08090c]">
      {/* Isolated Canvas2D game surface */}
      <canvas
        ref={canvasRef}
        data-testid="game-canvas"
        className="block w-full h-full game-canvas-pixel"
      />

      {/* Active HUD / Intro / Dialogue / Ending */}
      {hud.mode !== 'title' && hud.mode !== 'credits' && (
        <GameHud
          hud={hud}
          lang={settings.language}
          muted={settings.muted}
          subtitles={settings.subtitles}
          onToggleMute={handleToggleMute}
          onOpenPause={() => {
            engineRef.current?.clearInputs();
            window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape' }));
          }}
          onOpenBag={() => setSubModal((prev) => (prev === 'bag' ? 'none' : 'bag'))}
          onAdvanceDialogue={() => engineRef.current?.advanceDialogue()}
          onSelectWeapon={(id) => engineRef.current?.selectWeapon(id)}
          onMend={() => engineRef.current?.tryMendLantern()}
          onDismissChestPopup={() => engineRef.current?.dismissChestPopup()}
        />
      )}

      {/* Automatic Translucent Mobile Landscape Touch Controls */}
      {hud.mode !== 'title' && hud.mode !== 'credits' && hud.mode !== 'cutscene' && subModal === 'none' && (
        <MobileControls
          hud={hud}
          lang={settings.language}
          setting={settings.showTouchControls ?? 'auto'}
          layout={settings.touchLayout}
          onMove={(dir, down, up) => engineRef.current?.setVirtualMove(dir, down, up)}
          onAction={(action) => engineRef.current?.triggerVirtualAction(action)}
          onReleaseJump={() => engineRef.current?.releaseVirtualJump()}
        />
      )}

      {/* Cinematic Story Cutscene Overlay */}
      {hud.mode === 'cutscene' && hud.cutscene && (
        <CutsceneOverlay
          cutscene={hud.cutscene}
          lang={settings.language}
          onAdvance={() => engineRef.current?.advanceCutscene()}
          onSkip={() => engineRef.current?.skipCutscene()}
        />
      )}

      {/* Title Screen */}
      {hud.mode === 'title' && subModal === 'none' && nfMode === 'off' && wayBackMode === 'off' && (
        <TitleMenu
          lang={settings.language}
          canContinue={hud.canContinue}
          controllerConnected={hud.controllerConnected}
          isPlayStationController={hud.isPlayStationController}
          part1Unlocked={part1Unlocked}
          noForgivenessUnlocked={nfUnlocked}
          onChangeLanguage={(next) =>
            handleSettingsChange({ ...settings, language: next })
          }
          onContinue={() => engineRef.current?.continueLatestSave()}
          onNewGame={handleNewGameRequest}
          onOpenLoad={() => setSubModal('load')}
          onOpenJourney={() => setSubModal('journey')}
          onOpenSettings={() => setSubModal('settings')}
          onOpenCredits={() => engineRef.current?.showCredits()}
          onQuit={() => setSubModal('quit')}
          onOpenWayBack={() => setWayBackMode('playing')}
          onOpenNoForgiveness={() => setNfMode('playing')}
        />
      )}

      {/* Pause Modal */}
      {hud.mode === 'paused' && subModal === 'none' && (
        <ModalShell title={ui.paused} lang={settings.language} maxWidth="max-w-sm">
          <div className="flex flex-col gap-2.5">
            <OverlayButton primary onClick={() => engineRef.current?.resumeGame()}>
              {ui.resume}
            </OverlayButton>
            <OverlayButton onClick={() => setSubModal('save')}>
              {ui.saveGame}
            </OverlayButton>
            <OverlayButton onClick={() => setSubModal('load')}>
              {ui.loadGame}
            </OverlayButton>
            <OverlayButton onClick={() => setSubModal('bag')}>
              {ui.bagLabel} ({hud.collectedMemories.length}/{ALL_MEMORIES.length})
            </OverlayButton>
            <OverlayButton onClick={() => setSubModal('settings')}>
              {ui.settings}
            </OverlayButton>
            <OverlayButton onClick={() => engineRef.current?.restartCurrentArea()}>
              {ui.restartArea}
            </OverlayButton>
            <OverlayButton onClick={() => engineRef.current?.returnToTitle()}>
              {ui.returnToMenu}
            </OverlayButton>
          </div>
        </ModalShell>
      )}

      {/* Game Over Modal */}
      {hud.mode === 'gameover' && (
        <ModalShell title={ui.gameOver} lang={settings.language} maxWidth="max-w-md">
          <p className="text-sm text-[#a8a298] mb-5">
            {ui[hud.deathReasonKey as keyof typeof ui] as string}
          </p>
          <div className="grid grid-cols-3 gap-3 mb-6 text-center border-y border-[#d6cfc2]/12 py-4">
            <div>
              <div className="text-[10px] tracking-[0.14em] text-[#8d8a84]">{ui.progress}</div>
              <div className="font-mono text-lg tabular-nums text-[#eae5da]">{hud.progressPercent}%</div>
            </div>
            <div>
              <div className="text-[10px] tracking-[0.14em] text-[#8d8a84]">{ui.playtime}</div>
              <div className="font-mono text-lg tabular-nums text-[#eae5da]">{formatPlaytime(hud.playtimeSeconds)}</div>
            </div>
            <div>
              <div className="text-[10px] tracking-[0.14em] text-[#8d8a84]">{ui.enemiesDefeated}</div>
              <div className="font-mono text-lg tabular-nums text-[#eae5da]">{hud.enemiesDefeated}</div>
            </div>
          </div>
          <div className="flex items-center justify-end gap-3">
            <OverlayButton onClick={() => engineRef.current?.returnToTitle()}>
              {ui.returnToMenu}
            </OverlayButton>
            <OverlayButton primary dataStart onClick={() => engineRef.current?.restartCurrentArea()}>
              {ui.tryAgain}
            </OverlayButton>
          </div>
        </ModalShell>
      )}

      {/* Ending Return Button */}
      {hud.mode === 'ending' && hud.endingPhase?.stage === 'title' && (
        <div
          data-menu-scope="true"
          className="fixed bottom-12 inset-x-0 flex justify-center z-50"
        >
          <button
            type="button"
            data-start="true"
            onClick={() => engineRef.current?.returnToTitle()}
            className="px-6 py-2.5 text-sm tracking-[0.14em] border border-[#1a1d24]/30 text-[#1a1d24] hover:bg-[#1a1d24] hover:text-[#f4f6f8] transition-colors cursor-pointer"
          >
            {ui.returnToMenu}
          </button>
        </div>
      )}

      {/* Credits Modal */}
      {hud.mode === 'credits' && (
        <CreditsModal
          lang={settings.language}
          onClose={() => engineRef.current?.returnToTitle()}
        />
      )}

      {/* Sub-Modals */}
      {subModal === 'newSlot' && (
        <SaveSlotsModal
          lang={settings.language}
          mode="new"
          onClose={() => setSubModal('none')}
          onLoadSlot={(slot) => {
            setSubModal('none');
            engineRef.current?.loadFromSlot(slot);
          }}
          onSaveSlot={(slot) => engineRef.current?.saveToSlot(slot)}
          onStartNewSlot={(slot, occupied) => {
            setPendingNewSlot(slot);
            if (occupied) {
              setSubModal('overwrite');
            } else {
              setSubModal('none');
              engineRef.current?.startNewGame(slot);
            }
          }}
        />
      )}
      {subModal === 'load' && (
        <SaveSlotsModal
          lang={settings.language}
          mode="load"
          onClose={() => setSubModal('none')}
          onLoadSlot={(slot) => {
            setSubModal('none');
            engineRef.current?.loadFromSlot(slot);
          }}
          onSaveSlot={(slot) => engineRef.current?.saveToSlot(slot)}
        />
      )}
      {subModal === 'save' && (
        <SaveSlotsModal
          lang={settings.language}
          mode="save"
          onClose={() => setSubModal('none')}
          onLoadSlot={(slot) => {
            setSubModal('none');
            engineRef.current?.loadFromSlot(slot);
          }}
          onSaveSlot={(slot) => engineRef.current?.saveToSlot(slot)}
        />
      )}
      {subModal === 'settings' && (
        <SettingsModal
          settings={settings}
          onChange={handleSettingsChange}
          onOpenTouchEditor={() => setSubModal('touchEditor')}
          onClose={() => setSubModal('none')}
          onReturnToMenu={
            hud.mode === 'paused'
              ? () => {
                  setSubModal('none');
                  engineRef.current?.returnToTitle();
                }
              : undefined
          }
        />
      )}
      {subModal === 'touchEditor' && (
        <TouchControlsEditor
          lang={settings.language}
          layout={mergeTouchLayout(settings.touchLayout)}
          onChange={(nextLayout) =>
            handleSettingsChange({
              ...settings,
              touchLayout: nextLayout,
            })
          }
          onClose={() => setSubModal('settings')}
        />
      )}
      {subModal === 'memories' && (
        <MemoriesModal
          lang={settings.language}
          collectedIds={hud.collectedMemories}
          onClose={() => setSubModal('none')}
        />
      )}
      {subModal === 'bag' && (
        <BagModal
          hud={hud}
          lang={settings.language}
          onSelectWeapon={(id) => engineRef.current?.selectWeapon(id)}
          onMend={() => engineRef.current?.tryMendLantern()}
          onClose={() => setSubModal('none')}
        />
      )}
      {subModal === 'overwrite' && (
        <ModalShell title={ui.overwriteTitle} lang={settings.language} maxWidth="max-w-sm">
          <p className="text-sm text-[#bdb7ac] mb-6 leading-relaxed">{ui.overwriteBody}</p>
          <div className="flex items-center justify-end gap-3">
            <OverlayButton onClick={() => setSubModal('newSlot')}>{ui.cancel}</OverlayButton>
            <OverlayButton
              primary
              onClick={() => {
                setSubModal('none');
                engineRef.current?.startNewGame(pendingNewSlot);
              }}
            >
              {ui.confirm}
            </OverlayButton>
          </div>
        </ModalShell>
      )}
      {subModal === 'quit' && (
        <ModalShell title={ui.quit} lang={settings.language} maxWidth="max-w-sm">
          <p className="text-sm text-[#bdb7ac] mb-6 leading-relaxed">{ui.quitMessage}</p>
          <div className="flex justify-end">
            <OverlayButton primary onClick={() => setSubModal('none')}>
              {ui.back}
            </OverlayButton>
          </div>
        </ModalShell>
      )}

      {/* Secret Post-Ending Choice & 8-Digit Keypad */}
      {nfMode === 'gate' && (
        <PostEndingGateModal
          lang={settings.language}
          onStayIllusion={() => {
            setStayedInIllusion(true);
            setNfMode('off');
          }}
          onUnlockedEnter={() => {
            setNfUnlocked(true);
            setNfMode('playing');
          }}
          onEnterWayBack={() => {
            setNfMode('off');
            setWayBackMode('playing');
          }}
        />
      )}

      {/* Isolated Secret Chapter: NO FORGIVENESS */}
      {nfMode === 'playing' && (
        <NoForgivenessView
          settings={settings}
          initialStageId={nfInitialStage}
          onToggleMute={handleToggleMute}
          onExitToTitle={() => {
            setNfUnlocked(isNoForgivenessUnlocked());
            setNfInitialStage(undefined);
            setNfMode('off');
            engineRef.current?.returnToTitle();
          }}
        />
      )}

      {/* Part II: The Way Back (T6) */}
      {wayBackMode === 'playing' && (
        <WayBackView
          settings={settings}
          muted={settings.muted}
          onToggleMute={handleToggleMute}
          onStageChange={(sid) =>
            engineRef.current?.setExternalMusicTheme('way_back', sid === 'bridge' ? 'wind' : 'none')
          }
          onPlaySfx={(kind) => engineRef.current?.playExternalSfx(kind)}
          onEnterMuseumPreview={() => setWayBackMode('museum')}
          onExitToTitle={() => {
            setWayBackMode('off');
            engineRef.current?.returnToTitle();
          }}
        />
      )}

      {/* T7: Native 2D Pixel-Art Memory Museum matching The Last Soul's world & T1 sprites */}
      {wayBackMode === 'museum' && (
        <MemoryMuseum2D
          settings={settings}
          muted={settings.muted}
          onToggleMute={handleToggleMute}
          onPlaySfx={(kind) => engineRef.current?.playExternalSfx(kind)}
          onSelectTrack={(theme) => engineRef.current?.setExternalMusicTheme(theme, 'none')}
          onBackToWayBack={() => setWayBackMode('playing')}
          onExitToTitle={() => {
            setWayBackMode('off');
            engineRef.current?.returnToTitle();
          }}
        />
      )}

      {/* Chapters, Achievements & Season 2 Modal */}
      {subModal === 'journey' && (
        <JourneyModal
          lang={settings.language}
          onSelectChapter={(areaId) => {
            setSubModal('none');
            engineRef.current?.startChapter(areaId);
          }}
          onSelectNfStage={(stageId) => {
            setSubModal('none');
            setNfInitialStage(stageId);
            setNfMode('playing');
          }}
          onClose={() => setSubModal('none')}
        />
      )}
    </main>
  );
}

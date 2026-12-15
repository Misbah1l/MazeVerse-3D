import { useEffect, useMemo, useRef, useState } from 'react';
import { useGameStore } from './game/state/gameStore.js';
import { useCampaignStore } from './game/state/campaignStore.js';
import type { MazeConfig } from './game/engine/mazeEngine.js';
import { solveBFS } from './game/core/solve.js';
import type { Direction } from './game/core/grid.js';
import {
  TOTAL_CAMPAIGN_LEVELS,
  campaignLevelConfig,
  getCampaignLevel,
} from './game/campaign/campaignLevels.js';
import { canPlayLevel } from './game/campaign/campaignProgress.js';
import { MazeCanvas } from './game/ui/MazeCanvas.js';
import { GameHeader } from './game/ui/GameHeader.js';
import { useKeyboardControls } from './game/ui/useKeyboardControls.js';
import { MobileControls } from './game/ui/MobileControls.js';
import { AlgorithmLab } from './game/ui/AlgorithmLab.js';
import { useAlgorithmLab } from './game/ui/useAlgorithmLab.js';
import { CameraModeSelector } from './game/ui/CameraModeSelector.js';
import { ThemeSelector } from './game/ui/ThemeSelector.js';
import { PauseMenu } from './game/ui/PauseMenu.js';
import { TaskCard } from './game/ui/TaskCard.js';
import { GameWonOverlay } from './game/ui/GameWonOverlay.js';
import { DEFAULT_THEME_ID, type ThemeId } from './game/themes/themes.js';
import {
  loadMusicSettings,
  saveMusicSettings,
  type MusicSettings,
} from './game/audio/musicSettings.js';
import { ambientMusic } from './game/audio/ambientMusic.js';
import { MainMenu } from './game/ui/MainMenu.js';
import { CampaignScreen } from './game/ui/CampaignScreen.js';
import { FreePlaySetup } from './game/ui/FreePlaySetup.js';
import type { FreePlaySettings } from './game/freePlay/freePlayConfig.js';
import { CampaignCompleteOverlay } from './game/ui/CampaignCompleteOverlay.js';
import type { CameraMode } from './game/scene/CameraRig.js';
import './App.css';

const DEFAULT_MAZE_CONFIG: MazeConfig = {
  width: 10,
  height: 10,
  algorithm: 'dfs',
  seed: 42,
  startId: 0,
  goalId: 99,
};

type Screen = 'menu' | 'campaign' | 'free-play-setup' | 'game';
type GameMode = 'campaign' | 'free' | 'lab' | 'daily';

const DAILY_FINAL_DAY_SEED = (() => {
  const now = new Date();
  return {
    seed: now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate(),
    label: now.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
  };
})();

const DAILY_MAZE_CONFIG: MazeConfig = {
  width: 15,
  height: 15,
  algorithm: 'dfs',
  seed: DAILY_FINAL_DAY_SEED.seed,
  startId: 0,
  goalId: 15 * 15 - 1,
};

function App() {
  const snapshot = useGameStore((state) => state.snapshot);
  const grid = useGameStore((state) => state.grid);
  const isInitialized = useGameStore((state) => state.isInitialized);
  const error = useGameStore((state) => state.error);
  const initialize = useGameStore((state) => state.initialize);
  const regenerate = useGameStore((state) => state.regenerate);
  const shiftWall = useGameStore((state) => state.shiftWall);
  const resetMaze = useGameStore((state) => state.reset);

  const campaignCompleted = useCampaignStore((state) => state.completed);
  const hydrateCampaign = useCampaignStore((state) => state.hydrate);
  const completeCampaignLevel = useCampaignStore(
    (state) => state.completeLevel,
  );

  const [screen, setScreen] = useState<Screen>('menu');
  const [gameMode, setGameMode] = useState<GameMode>('free');
  const [campaignLevelId, setCampaignLevelId] = useState<number | null>(null);
  const [freePlaySettings, setFreePlaySettings] = useState<FreePlaySettings | null>(null);
  const [cameraMode, setCameraMode] = useState<CameraMode>('third-person');
  const [themeId, setThemeId] = useState<ThemeId>(DEFAULT_THEME_ID);
  const [musicSettings, setMusicSettings] = useState<MusicSettings>(() =>
    loadMusicSettings(),
  );
  const musicSettingsRef = useRef<MusicSettings>(musicSettings);
  const [paused, setPaused] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [lastConfig, setLastConfig] = useState<MazeConfig>(DEFAULT_MAZE_CONFIG);
  const timerRef = useRef<{
    key: string | null;
    startedAt: number | null;
    accumulated: number;
  }>({ key: null, startedAt: null, accumulated: 0 });

  useEffect(() => {
    if (!useGameStore.getState().isInitialized) {
      initialize(DEFAULT_MAZE_CONFIG);
    }
    hydrateCampaign();
  }, [initialize, hydrateCampaign]);

  // Ambient music: created lazily on the user's first pointer/key
  // interaction (browser autoplay rules), shared across every screen and
  // mode through the singleton engine, and disposed on app unmount.
  useEffect(() => {
    const startIfEnabled = (): void => {
      const settings = musicSettingsRef.current;
      if (settings.enabled) ambientMusic.start(settings.volume);
    };
    window.addEventListener('pointerdown', startIfEnabled, { once: true });
    window.addEventListener('keydown', startIfEnabled, { once: true });
    return () => {
      window.removeEventListener('pointerdown', startIfEnabled);
      window.removeEventListener('keydown', startIfEnabled);
      ambientMusic.dispose();
    };
  }, []);

  const applyMusicSettings = (next: MusicSettings): void => {
    musicSettingsRef.current = next;
    setMusicSettings(next);
    saveMusicSettings(next);
  };

  const handleMusicEnabledChange = (enabled: boolean): void => {
    const next = { ...musicSettingsRef.current, enabled };
    applyMusicSettings(next);
    if (enabled) {
      ambientMusic.start(next.volume);
    } else {
      ambientMusic.stop();
    }
  };

  const handleMusicVolumeChange = (volume: number): void => {
    const next = { ...musicSettingsRef.current, volume };
    applyMusicSettings(next);
    if (next.enabled) ambientMusic.setVolume(volume);
  };

  useKeyboardControls(!paused);

  // Play timer: runs only while the engine reports 'playing' and the game
  // is not paused. Wall shifts keep the same maze key, so the clock keeps
  // running across them; a new maze resets it.
  const mazeTimerKey = snapshot
    ? `${snapshot.seed}-${snapshot.width}x${snapshot.height}-${snapshot.algorithm}-${snapshot.startId}-${snapshot.goalId}`
    : null;
  useEffect(() => {
    const timer = timerRef.current;
    if (mazeTimerKey !== timer.key) {
      timer.key = mazeTimerKey;
      timer.startedAt = null;
      timer.accumulated = 0;
      setElapsedMs(0);
    }
  }, [mazeTimerKey]);

  useEffect(() => {
    const timer = timerRef.current;
    const status = snapshot?.status ?? null;
    if (status === 'playing' && !paused && timer.startedAt === null) {
      timer.startedAt = Date.now();
    }
    if ((status !== 'playing' || paused) && timer.startedAt !== null) {
      timer.accumulated += Date.now() - timer.startedAt;
      timer.startedAt = null;
      setElapsedMs(timer.accumulated);
    }
    if (status === 'ready' && timer.accumulated !== 0) {
      timer.accumulated = 0;
      setElapsedMs(0);
    }
  }, [snapshot?.status, paused]);

  useEffect(() => {
    if (snapshot?.status !== 'playing' || paused) return;
    const interval = window.setInterval(() => {
      const timer = timerRef.current;
      if (timer.startedAt !== null) {
        setElapsedMs(timer.accumulated + (Date.now() - timer.startedAt));
      }
    }, 250);
    return () => window.clearInterval(interval);
  }, [snapshot?.status, paused]);

  // Pause also halts Algorithm Lab playback while the overlay is open.
  // (effect registered after `lab` is declared below)

  // Escape toggles pause during play (only on the game screen).
  useEffect(() => {
    if (screen !== 'game') return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (snapshot?.status === 'won') return;
      setPaused((value) => !value);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [screen, snapshot?.status]);

  // Live HUD guidance from the real maze: BFS remaining route from the
  // player to the goal, plus the full start-to-goal optimum for progress.
  const exitInfo = useMemo(() => {
    if (!grid || !snapshot) {
      return { steps: null, direction: null, progress: null, initialSteps: null } as {
        steps: number | null;
        direction: Direction | null;
        progress: number | null;
        initialSteps: number | null;
      };
    }
    const remaining = solveBFS(grid, snapshot.playerPosition.id, snapshot.goalId);
    const initial = solveBFS(grid, snapshot.startId, snapshot.goalId);
    const steps = remaining.found ? remaining.path.length - 1 : null;
    const initialSteps = initial.found ? initial.path.length - 1 : null;
    let direction: Direction | null = null;
    if (remaining.found && remaining.path.length >= 2) {
      const from = remaining.path[0] as number;
      const to = remaining.path[1] as number;
      const fromCol = from % grid.width;
      const toCol = to % grid.width;
      const fromRow = Math.floor(from / grid.width);
      const toRow = Math.floor(to / grid.width);
      direction =
        toRow < fromRow ? 'north' : toRow > fromRow ? 'south' : toCol > fromCol ? 'east' : 'west';
    }
    const progress =
      snapshot.status === 'won'
        ? 1
        : steps !== null && initialSteps !== null && initialSteps > 0
          ? Math.min(1, Math.max(0, 1 - steps / initialSteps))
          : null;
    return { steps, direction, progress, initialSteps };
  }, [grid, snapshot]);

  const lab = useAlgorithmLab(
    grid,
    snapshot?.startId ?? null,
    snapshot?.goalId ?? null,
  );

  useEffect(() => {
    if (paused) lab.pause();
  }, [paused, lab]);

  const currentLevel =
    campaignLevelId !== null ? getCampaignLevel(campaignLevelId) : undefined;
  const inCampaign = gameMode === 'campaign' && currentLevel !== undefined;

  // Record a campaign win exactly once per completion: the store's
  // completeLevel is idempotent, so repeat signals change nothing.
  useEffect(() => {
    if (inCampaign && snapshot?.status === 'won' && campaignLevelId !== null) {
      completeCampaignLevel(campaignLevelId);
    }
  }, [inCampaign, snapshot?.status, campaignLevelId, completeCampaignLevel]);

  const startAlgorithmLab = () => {
    regenerate(DEFAULT_MAZE_CONFIG);
    setLastConfig(DEFAULT_MAZE_CONFIG);
    setPaused(false);
    setGameMode('lab');
    setCampaignLevelId(null);
    setScreen('game');
  };

  const startDailyChallenge = () => {
    regenerate(DAILY_MAZE_CONFIG);
    setLastConfig(DAILY_MAZE_CONFIG);
    setPaused(false);
    setGameMode('daily');
    setCampaignLevelId(null);
    setScreen('game');
  };

  const startFreePlayGame = (settings: FreePlaySettings, config: MazeConfig) => {
    setFreePlaySettings(settings);
    setThemeId(settings.themeId);
    setLastConfig(config);
    setPaused(false);
    regenerate(config);
    setGameMode('free');
    setCampaignLevelId(null);
    setScreen('game');
  };

  const replayLastMaze = () => {
    regenerate(lastConfig);
    setPaused(false);
  };

  const restartCurrentMaze = () => {
    resetMaze();
    setPaused(false);
  };

  const handleThemeChange = (nextThemeId: ThemeId) => {
    setThemeId(nextThemeId);
    setFreePlaySettings((previous) =>
      previous ? { ...previous, themeId: nextThemeId } : previous,
    );
  };

  const startCampaignLevel = (levelId: number) => {
    const level = getCampaignLevel(levelId);
    if (!level) return;
    if (!canPlayLevel(levelId, useCampaignStore.getState().completed)) return;
    regenerate(campaignLevelConfig(level));
    setLastConfig(campaignLevelConfig(level));
    setPaused(false);
    setGameMode('campaign');
    setCampaignLevelId(levelId);
    setScreen('game');
  };

  if (screen === 'menu') {
    return (
      <div className="app-shell menu-shell">
        <MainMenu
          campaignCompleted={campaignCompleted.length}
          campaignTotal={TOTAL_CAMPAIGN_LEVELS}
          dailyLabel={DAILY_FINAL_DAY_SEED.label}
          musicEnabled={musicSettings.enabled}
          musicVolume={musicSettings.volume}
          onCampaign={() => setScreen('campaign')}
          onFreePlay={() => setScreen('free-play-setup')}
          onDaily={startDailyChallenge}
          onAlgorithmLab={startAlgorithmLab}
          onMusicEnabledChange={handleMusicEnabledChange}
          onMusicVolumeChange={handleMusicVolumeChange}
        />
      </div>
    );
  }

  if (screen === 'free-play-setup') {
    return (
      <div className="app-shell setup-shell">
        <FreePlaySetup
          initialSettings={freePlaySettings ?? undefined}
          onStart={startFreePlayGame}
          onBack={() => setScreen('menu')}
        />
      </div>
    );
  }

  if (screen === 'campaign') {
    return (
      <div className="app-shell campaign-shell">
        <CampaignScreen
          completed={campaignCompleted}
          onPlayLevel={startCampaignLevel}
          onBack={() => setScreen('menu')}
        />
      </div>
    );
  }

  const campaignWon =
    inCampaign && snapshot?.status === 'won' && currentLevel !== undefined;
  const freeWon = !inCampaign && snapshot?.status === 'won';
  const wonModeLabel =
    gameMode === 'daily'
      ? `Daily Challenge · ${DAILY_FINAL_DAY_SEED.label}`
      : gameMode === 'lab'
        ? 'Algorithm Lab'
        : 'Free Play';

  // The selected theme applies in every mode (Free Play, Lab, Campaign),
  // matching the reference behavior of one global visual theme. Theme
  // choice is cosmetic and never recorded in campaign progress.
  const effectiveThemeId = themeId;

  return (
    <div className="app-shell">
      <GameHeader
        snapshot={snapshot}
        isInitialized={isInitialized}
        error={error}
        onShiftWall={shiftWall}
        elapsedMs={elapsedMs}
        exitSteps={exitInfo.steps}
        exitDirection={exitInfo.direction}
        progress={exitInfo.progress}
        onPause={() => setPaused(true)}
        campaignLabel={
          inCampaign
            ? `Level ${currentLevel.id} of ${TOTAL_CAMPAIGN_LEVELS} · ${currentLevel.name}`
            : gameMode === 'daily'
              ? `Daily Challenge · ${DAILY_FINAL_DAY_SEED.label}`
              : null
        }
        navAction={
          inCampaign
            ? { label: 'Level select', onClick: () => setScreen('campaign') }
            : {
                label: 'Main menu',
                onClick: () => {
                  setGameMode('free');
                  setCampaignLevelId(null);
                  setPaused(false);
                  setScreen('menu');
                },
              }
        }
      />
      <div className="stage-layout">
        <main className="maze-stage">
          {isInitialized && grid && snapshot ? (
            <>
              <MazeCanvas
                grid={grid}
                snapshot={snapshot}
                labVisited={lab.visitedCells}
                labPath={lab.pathCells}
                cameraMode={cameraMode}
                themeId={effectiveThemeId}
                nearExit={exitInfo.steps !== null && exitInfo.steps <= 5}
              />
              <CameraModeSelector mode={cameraMode} onChange={setCameraMode} />
              <ThemeSelector themeId={themeId} onChange={handleThemeChange} />
              {!freeWon && (
                <TaskCard
                  key={mazeTimerKey ?? 'none'}
                  exitSteps={exitInfo.steps}
                  exitDirection={exitInfo.direction}
                  moveCount={snapshot.moveCount}
                  wallShiftAvailable={snapshot.wallShiftAvailable}
                />
              )}
              {paused && snapshot.status !== 'won' && (
                <PauseMenu
                  moveCount={snapshot.moveCount}
                  elapsedMs={elapsedMs}
                  themeId={themeId}
                  cameraMode={cameraMode}
                  musicEnabled={musicSettings.enabled}
                  musicVolume={musicSettings.volume}
                  onResume={() => setPaused(false)}
                  onRestart={restartCurrentMaze}
                  onMainMenu={() => {
                    setGameMode('free');
                    setCampaignLevelId(null);
                    setPaused(false);
                    setScreen('menu');
                  }}
                  onThemeChange={handleThemeChange}
                  onCameraChange={setCameraMode}
                  onMusicEnabledChange={handleMusicEnabledChange}
                  onMusicVolumeChange={handleMusicVolumeChange}
                />
              )}
              {freeWon && (
                <GameWonOverlay
                  modeLabel={wonModeLabel}
                  moveCount={snapshot.moveCount}
                  optimalSteps={exitInfo.initialSteps}
                  wallShiftCount={snapshot.wallShiftCount}
                  elapsedMs={elapsedMs}
                  onReplay={replayLastMaze}
                  onMainMenu={() => {
                    setGameMode('free');
                    setCampaignLevelId(null);
                    setScreen('menu');
                  }}
                />
              )}
              {campaignWon && (
                <CampaignCompleteOverlay
                  level={currentLevel}
                  moveCount={snapshot.moveCount}
                  wallShiftCount={snapshot.wallShiftCount}
                  isFinalLevel={currentLevel.id === TOTAL_CAMPAIGN_LEVELS}
                  onNextLevel={() => startCampaignLevel(currentLevel.id + 1)}
                  onReplayLevel={() => startCampaignLevel(currentLevel.id)}
                  onReturnToCampaign={() => setScreen('campaign')}
                />
              )}
            </>
          ) : (
            <div className="stage-fallback" role="status">
              <p>{error ?? 'Preparing maze…'}</p>
            </div>
          )}
        </main>
        {!inCampaign && <AlgorithmLab lab={lab} />}
      </div>
      <MobileControls paused={paused} />
    </div>
  );
}

export default App;

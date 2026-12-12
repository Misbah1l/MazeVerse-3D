import { ArrowUp, Pause } from 'lucide-react';
import type { Direction } from '../core/grid.js';
import type { MazeSnapshot } from '../engine/mazeEngine.js';
import { formatElapsed } from './elapsed.js';

interface GameHeaderProps {
  snapshot: MazeSnapshot | null;
  isInitialized: boolean;
  error: string | null;
  /** Triggers one controlled wall shift; ignored unless playing. */
  onShiftWall?: () => void;
  /** Campaign level label shown during campaign play (e.g. "Level 2 of 8 · …"). */
  campaignLabel?: string | null;
  /** Secondary navigation action (Level select in campaign, Main menu otherwise). */
  navAction?: { label: string; onClick: () => void } | null;
  /** Elapsed play time in milliseconds (real clock, freezes on pause/win). */
  elapsedMs?: number;
  /** Remaining optimal steps to the goal from BFS, or null when unknown. */
  exitSteps?: number | null;
  /** First-step direction on the optimal route, for the exit arrow. */
  exitDirection?: Direction | null;
  /** Progress 0..1 toward the goal along the optimal route, or null. */
  progress?: number | null;
  /** Opens the pause menu; omitted in screens without pause. */
  onPause?: () => void;
}

const EXIT_ARROW_ROTATION: Readonly<Record<Direction, number>> = {
  north: 0,
  east: 90,
  south: 180,
  west: 270,
};

function formatStatus(snapshot: MazeSnapshot | null): string {
  if (!snapshot) return 'Uninitialized';
  return snapshot.status.charAt(0).toUpperCase() + snapshot.status.slice(1);
}

export function GameHeader({
  snapshot,
  isInitialized,
  error,
  onShiftWall,
  campaignLabel = null,
  navAction = null,
  elapsedMs,
  exitSteps = null,
  exitDirection = null,
  progress = null,
  onPause,
}: GameHeaderProps) {
  const shiftUnavailable =
    snapshot !== null && !snapshot.wallShiftAvailable;
  const shiftStatusText = !snapshot
    ? ''
    : shiftUnavailable
      ? 'Wall shifting unavailable for corridor mazes.'
      : snapshot.wallShiftCount > 0
        ? `Wall shifted · #${snapshot.wallShiftCount}`
        : '';

  return (
    <>
      <header className="app-header">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true" />
          <div>
            <h1>MazeVerse 3D</h1>
            <p>Generated maze · move with WASD, arrows, or touch</p>
          </div>
        </div>

        <div className="header-actions">
          <dl className="game-stats">
            <div>
              <dt>Status</dt>
              <dd
                className={`stat-value status-${snapshot?.status ?? 'uninitialized'}`}
              >
                {formatStatus(snapshot)}
              </dd>
            </div>
            <div>
              <dt>Maze</dt>
              <dd>
                {snapshot
                  ? `${snapshot.width} × ${snapshot.height}`
                  : '—'}
              </dd>
            </div>
            <div>
              <dt>Algorithm</dt>
              <dd>{snapshot ? snapshot.algorithm.toUpperCase() : '—'}</dd>
            </div>
            <div>
              <dt>Moves</dt>
              <dd>{snapshot ? snapshot.moveCount : '—'}</dd>
            </div>
            <div>
              <dt>Time</dt>
              <dd>{elapsedMs !== undefined ? formatElapsed(elapsedMs) : '—'}</dd>
            </div>
            <div>
              <dt>Exit</dt>
              <dd className="stat-exit">
                {exitDirection && (
                  <span
                    className="stat-exit-arrow"
                    style={{ transform: `rotate(${EXIT_ARROW_ROTATION[exitDirection]}deg)` }}
                    aria-hidden="true"
                  >
                    <ArrowUp size={13} strokeWidth={2.6} />
                  </span>
                )}
                {exitSteps !== null ? `${exitSteps} steps` : '—'}
              </dd>
            </div>
          </dl>

          {progress !== null && (
            <div
              className="hud-progress"
              role="progressbar"
              aria-label="Progress toward the exit"
              aria-valuenow={Math.round(progress * 100)}
              aria-valuemin={0}
              aria-valuemax={100}
              title="Progress along the shortest route"
            >
              <span
                className="hud-progress-fill"
                style={{ transform: `scaleX(${Math.min(1, Math.max(0, progress))})` }}
              />
            </div>
          )}

          <div className="shift-control">
            <button
              type="button"
              className="shift-btn"
              onClick={() => onShiftWall?.()}
              disabled={
                !onShiftWall ||
                snapshot?.status !== 'playing' ||
                !snapshot?.wallShiftAvailable
              }
              aria-label="Shift a wall"
              title="Opens one wall and closes another, keeping the maze connected"
            >
              Shift wall
            </button>
            <span className="shift-status" role="status" aria-live="polite">
              {shiftStatusText}
            </span>
          </div>

          {onPause && (
            <button
              type="button"
              className="pause-btn"
              onClick={onPause}
              disabled={snapshot?.status === 'won'}
              aria-label="Pause game"
              title="Pause (Esc)"
            >
              <Pause size={16} aria-hidden="true" />
            </button>
          )}

          {(campaignLabel || navAction) && (
            <div className="nav-control">
              {campaignLabel && (
                <span className="campaign-chip">{campaignLabel}</span>
              )}
              {navAction && (
                <button
                  type="button"
                  className="nav-btn"
                  onClick={navAction.onClick}
                >
                  {navAction.label}
                </button>
              )}
            </div>
          )}
        </div>
      </header>

      <div className="legend" aria-label="Marker legend">
        <span>
          <i className="legend-dot legend-player" /> Player
        </span>
        <span>
          <i className="legend-dot legend-start" /> Start
        </span>
        <span>
          <i className="legend-dot legend-goal" /> Goal
        </span>
        <span className="controls-hint">
          Move: WASD or arrow keys · Walls: Shift wall button
        </span>
        {!isInitialized && <span className="legend-note">Preparing maze…</span>}
      </div>

      {snapshot?.status === 'won' && !campaignLabel && (
        <div className="won-banner" role="status">
          Maze complete! Finished in {snapshot.moveCount}{' '}
          {snapshot.moveCount === 1 ? 'move' : 'moves'}.
        </div>
      )}

      {error && (
        <div className="error-banner" role="alert">
          {error}
        </div>
      )}
    </>
  );
}

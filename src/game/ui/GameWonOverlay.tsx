import { Home, RotateCcw, Trophy } from 'lucide-react';
import { formatElapsed } from './elapsed.js';

interface GameWonOverlayProps {
  /** Short context label, e.g. "Free Play" or "Daily Challenge". */
  modeLabel: string;
  moveCount: number;
  /** Shortest-path length of the maze at completion (optimal moves). */
  optimalSteps: number | null;
  wallShiftCount: number;
  elapsedMs: number;
  onReplay: () => void;
  onMainMenu: () => void;
}

/**
 * Victory panel for non-campaign modes (Free Play, Algorithm Lab, Daily).
 * Every statistic comes from live game state: moves and wall shifts from
 * the engine snapshot, optimal steps from the BFS solver, time from the
 * play timer. Replay regenerates the identical configuration.
 */
export function GameWonOverlay({
  modeLabel,
  moveCount,
  optimalSteps,
  wallShiftCount,
  elapsedMs,
  onReplay,
  onMainMenu,
}: GameWonOverlayProps) {
  const efficiency =
    optimalSteps !== null && moveCount > 0
      ? Math.min(100, Math.round((optimalSteps / moveCount) * 100))
      : null;

  const stats: readonly { label: string; value: string }[] = [
    { label: 'Moves', value: String(moveCount) },
    { label: 'Time', value: formatElapsed(elapsedMs) },
    ...(optimalSteps !== null ? [{ label: 'Optimal', value: String(optimalSteps) }] : []),
    ...(efficiency !== null ? [{ label: 'Efficiency', value: `${efficiency}%` }] : []),
    { label: 'Wall shifts', value: String(wallShiftCount) },
  ];

  return (
    <div className="complete-overlay" role="dialog" aria-modal="true" aria-label="Maze complete">
      <div className="complete-panel">
        <span className="complete-icon" aria-hidden="true">
          <Trophy size={26} strokeWidth={1.9} />
        </span>
        <span className="complete-kicker">{modeLabel}</span>
        <h2>Maze complete!</h2>
        <p>You reached the beacon. Here is how the run went:</p>
        <dl className="complete-stats">
          {stats.map((stat) => (
            <div key={stat.label}>
              <dt>{stat.label}</dt>
              <dd>{stat.value}</dd>
            </div>
          ))}
        </dl>
        <div className="complete-actions">
          <button type="button" className="complete-btn-primary" onClick={onReplay}>
            <RotateCcw size={16} aria-hidden="true" /> Replay maze
          </button>
          <button type="button" className="complete-btn" onClick={onMainMenu}>
            <Home size={16} aria-hidden="true" /> Main menu
          </button>
        </div>
      </div>
    </div>
  );
}

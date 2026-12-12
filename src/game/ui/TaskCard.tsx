import { useEffect, useState } from 'react';
import { ArrowUp, ChevronDown, ChevronUp, Target } from 'lucide-react';
import type { Direction } from '../core/grid.js';

interface TaskCardProps {
  /** Remaining optimal steps to the exit, or null when unknown. */
  exitSteps: number | null;
  /** Direction of the first step on the optimal route, or null at the goal. */
  exitDirection: Direction | null;
  moveCount: number;
  wallShiftAvailable: boolean;
}

const DIRECTION_ROTATION: Readonly<Record<Direction, number>> = {
  north: 0,
  east: 90,
  south: 180,
  west: 270,
};

/**
 * Collapsible objective card overlaid on the maze stage. Starts expanded,
 * auto-collapses after a few seconds (or once the player is underway),
 * and can be pinned open by clicking its header. Every value shown comes
 * from live game state (optimal-route distance via BFS in App).
 */
export function TaskCard({ exitSteps, exitDirection, moveCount, wallShiftAvailable }: TaskCardProps) {
  const [expanded, setExpanded] = useState(true);
  const [pinned, setPinned] = useState(false);

  useEffect(() => {
    if (pinned) return;
    const timer = window.setTimeout(() => setExpanded(false), 6000);
    return () => window.clearTimeout(timer);
  }, [pinned]);

  // Once underway, an unpinned card stays collapsed (derived, no effect).
  const shown = pinned ? expanded : expanded && moveCount < 8;

  return (
    <div className="task-card">
      <button
        type="button"
        className="task-card-head"
        aria-expanded={shown}
        onClick={() => {
          setPinned(true);
          setExpanded(!shown);
        }}
      >
        <Target size={15} className="task-card-target" aria-hidden="true" />
        <span>Reach the pink beacon</span>
        <span className="task-card-chevron" aria-hidden="true">
          {shown ? <ChevronDown size={15} /> : <ChevronUp size={15} />}
        </span>
      </button>
      {shown && (
        <div className="task-card-body">
          <div className="task-row">
            <span>Move</span>
            <span className="task-kbd-hint">
              <kbd>WASD</kbd> / <kbd>←↑↓→</kbd>
            </span>
            <span className="task-touch-hint">Use the D-pad</span>
          </div>
          <div className="task-row">
            <span>Exit</span>
            <span className="task-exit">
              {exitDirection && (
                <span
                  className="task-exit-arrow"
                  style={{ transform: `rotate(${DIRECTION_ROTATION[exitDirection]}deg)` }}
                  aria-hidden="true"
                >
                  <ArrowUp size={13} strokeWidth={2.6} />
                </span>
              )}
              {exitSteps !== null ? `${exitSteps} optimal steps` : '—'}
            </span>
          </div>
          {wallShiftAvailable && (
            <div className="task-row">
              <span>Shift wall</span>
              <span className="task-kbd-hint">Header button</span>
              <span className="task-touch-hint">Header button</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

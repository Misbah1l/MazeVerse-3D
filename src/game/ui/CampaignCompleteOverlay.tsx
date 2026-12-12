import { ArrowRight, LayoutGrid, RotateCcw, Trophy } from 'lucide-react';
import type { CampaignLevel } from '../campaign/campaignLevels.js';

interface CampaignCompleteOverlayProps {
  level: CampaignLevel;
  moveCount: number;
  wallShiftCount: number;
  isFinalLevel: boolean;
  onNextLevel: () => void;
  onReplayLevel: () => void;
  onReturnToCampaign: () => void;
}

/** Victory panel shown over the maze when a campaign level is completed. */
export function CampaignCompleteOverlay({
  level,
  moveCount,
  wallShiftCount,
  isFinalLevel,
  onNextLevel,
  onReplayLevel,
  onReturnToCampaign,
}: CampaignCompleteOverlayProps) {
  return (
    <div className="complete-overlay" role="dialog" aria-label="Level complete">
      <div className="complete-panel">
        <span className="complete-icon" aria-hidden="true">
          <Trophy size={34} strokeWidth={1.6} />
        </span>
        <p className="complete-kicker">
          Level {level.id} · {level.name}
        </p>
        <h2>{isFinalLevel ? 'Campaign Complete!' : 'Level Complete!'}</h2>
        <p className="complete-desc">
          {isFinalLevel
            ? 'Every maze conquered — the Grand Maze yields. MazeVerse bows to you.'
            : 'The golden goal is yours. The next maze has already unlocked.'}
        </p>

        <dl className="complete-stats">
          <div>
            <dt>Moves</dt>
            <dd>{moveCount}</dd>
          </div>
          <div>
            <dt>Wall shifts</dt>
            <dd>{wallShiftCount}</dd>
          </div>
          <div>
            <dt>Maze</dt>
            <dd>
              {level.width} × {level.height}
            </dd>
          </div>
        </dl>

        <div className="complete-actions">
          {!isFinalLevel && (
            <button type="button" className="complete-btn-primary" onClick={onNextLevel}>
              Next level <ArrowRight size={16} aria-hidden="true" />
            </button>
          )}
          <button type="button" className="complete-btn" onClick={onReplayLevel}>
            <RotateCcw size={15} aria-hidden="true" /> Replay level
          </button>
          <button type="button" className="complete-btn" onClick={onReturnToCampaign}>
            <LayoutGrid size={15} aria-hidden="true" /> Return to campaign
          </button>
        </div>
      </div>
    </div>
  );
}

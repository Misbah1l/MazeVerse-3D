import { ArrowLeft, Check, Lock, Play, RotateCcw } from 'lucide-react';
import {
  CAMPAIGN_LEVELS,
  TOTAL_CAMPAIGN_LEVELS,
} from '../campaign/campaignLevels.js';
import { canPlayLevel } from '../campaign/campaignProgress.js';

interface CampaignScreenProps {
  completed: readonly number[];
  onPlayLevel: (levelId: number) => void;
  onBack: () => void;
}

type LevelStatus = 'completed' | 'available' | 'locked';

/** Eight-level campaign map with locked / available / completed states. */
export function CampaignScreen({ completed, onPlayLevel, onBack }: CampaignScreenProps) {
  const completedCount = completed.length;
  const progressPercent = Math.round((completedCount / TOTAL_CAMPAIGN_LEVELS) * 100);

  return (
    <main className="campaign-screen" aria-label="Campaign levels">
      <div className="campaign-head">
        <button type="button" className="ghost-btn" onClick={onBack}>
          <ArrowLeft size={16} aria-hidden="true" /> Menu
        </button>
        <div className="campaign-title">
          <h1>Campaign</h1>
          <p>
            Eight mazes stand between you and the Grand Maze. Reach the golden
            goal to unlock the next — shift walls when a route turns cruel.
          </p>
        </div>
      </div>

      <div className="campaign-progress" aria-label={`Campaign progress: ${completedCount} of ${TOTAL_CAMPAIGN_LEVELS} levels completed`}>
        <div className="campaign-progress-text">
          <span>
            {completedCount} of {TOTAL_CAMPAIGN_LEVELS} levels completed
          </span>
          <span>{progressPercent}%</span>
        </div>
        <div className="campaign-progress-track" aria-hidden="true">
          <div
            className="campaign-progress-fill"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      <div className="level-grid">
        {CAMPAIGN_LEVELS.map((level) => {
          const isCompleted = completed.includes(level.id);
          const playable = canPlayLevel(level.id, completed);
          const status: LevelStatus = isCompleted
            ? 'completed'
            : playable
              ? 'available'
              : 'locked';

          return (
            <article key={level.id} className={`level-card level-${status}`}>
              <div className="level-card-top">
                <span className="level-number" aria-hidden="true">
                  {level.id}
                </span>
                <span className={`level-status-pill level-pill-${status}`}>
                  {status === 'completed' && (
                    <>
                      <Check size={13} aria-hidden="true" /> Completed
                    </>
                  )}
                  {status === 'available' && 'Available'}
                  {status === 'locked' && (
                    <>
                      <Lock size={13} aria-hidden="true" /> Locked
                    </>
                  )}
                </span>
              </div>

              <h2 className="level-name">{level.name}</h2>
              <p className="level-meta">
                {level.width} × {level.height} · {level.algorithm.toUpperCase()}
              </p>
              <p className="level-desc">{level.description}</p>

              <button
                type="button"
                className={`level-play-btn level-play-${status}`}
                disabled={status === 'locked'}
                onClick={() => onPlayLevel(level.id)}
                aria-label={
                  status === 'locked'
                    ? `Level ${level.id}, ${level.name}, locked`
                    : `${status === 'completed' ? 'Replay' : 'Play'} level ${level.id}, ${level.name}`
                }
              >
                {status === 'locked' ? (
                  <>
                    <Lock size={15} aria-hidden="true" /> Locked
                  </>
                ) : status === 'completed' ? (
                  <>
                    <RotateCcw size={15} aria-hidden="true" /> Replay level
                  </>
                ) : (
                  <>
                    <Play size={15} aria-hidden="true" /> Play level
                  </>
                )}
              </button>
            </article>
          );
        })}
      </div>
    </main>
  );
}

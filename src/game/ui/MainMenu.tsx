import { CalendarDays, ChevronRight, FlaskConical, Gamepad2, Map } from 'lucide-react';
import { MusicControls } from './MusicControls.js';

interface MainMenuProps {
  campaignCompleted: number;
  campaignTotal: number;
  /** Today's date label for the Daily Challenge card (e.g. "Dec 11"). */
  dailyLabel: string;
  musicEnabled: boolean;
  musicVolume: number;
  onCampaign: () => void;
  onFreePlay: () => void;
  onDaily: () => void;
  onAlgorithmLab: () => void;
  onMusicEnabledChange: (enabled: boolean) => void;
  onMusicVolumeChange: (volume: number) => void;
}

/** Top-level mode selection: Campaign, Free Play, Daily, or Algorithm Lab. */
export function MainMenu({
  campaignCompleted,
  campaignTotal,
  dailyLabel,
  musicEnabled,
  musicVolume,
  onCampaign,
  onFreePlay,
  onDaily,
  onAlgorithmLab,
  onMusicEnabledChange,
  onMusicVolumeChange,
}: MainMenuProps) {
  return (
    <main className="menu-screen" aria-label="Main menu">
      <div className="menu-hero">
        <span className="brand-mark brand-mark-large" aria-hidden="true" />
        <span className="menu-kicker">3D maze puzzles</span>
        <h1>MazeVerse 3D</h1>
        <p>
          Wander living mazes, bend their walls, and watch algorithms think —
          one golden goal at a time.
        </p>
      </div>

      <div className="mode-cards">
        <button type="button" className="mode-card mode-card-campaign" onClick={onCampaign}>
          <span className="mode-card-icon" aria-hidden="true">
            <Map size={26} strokeWidth={1.8} />
          </span>
          <span className="mode-card-text">
            <span className="mode-card-title">Campaign</span>
            <span className="mode-card-desc">
              Journey through eight deepening mazes, from a gentle 5×5 to the
              Grand Maze.
            </span>
            <span className="mode-card-progress">
              {campaignCompleted} of {campaignTotal} levels completed
            </span>
          </span>
          <ChevronRight className="mode-card-chevron" size={20} aria-hidden="true" />
        </button>

        <button type="button" className="mode-card" onClick={onFreePlay}>
          <span className="mode-card-icon" aria-hidden="true">
            <Gamepad2 size={26} strokeWidth={1.8} />
          </span>
          <span className="mode-card-text">
            <span className="mode-card-title">Free Play</span>
            <span className="mode-card-desc">
              Design your own maze — size, generator, and seed — then explore
              it at your own pace.
            </span>
          </span>
          <ChevronRight className="mode-card-chevron" size={20} aria-hidden="true" />
        </button>

        <button type="button" className="mode-card" onClick={onDaily}>
          <span className="mode-card-icon" aria-hidden="true">
            <CalendarDays size={26} strokeWidth={1.8} />
          </span>
          <span className="mode-card-text">
            <span className="mode-card-title">Daily Challenge</span>
            <span className="mode-card-desc">
              One 15×15 maze seeded by today&apos;s date — the same labyrinth
              for everyone, all day.
            </span>
            <span className="mode-card-progress">{dailyLabel}</span>
          </span>
          <ChevronRight className="mode-card-chevron" size={20} aria-hidden="true" />
        </button>

        <button type="button" className="mode-card" onClick={onAlgorithmLab}>
          <span className="mode-card-icon" aria-hidden="true">
            <FlaskConical size={26} strokeWidth={1.8} />
          </span>
          <span className="mode-card-text">
            <span className="mode-card-title">Algorithm Lab</span>
            <span className="mode-card-desc">
              Step through BFS, DFS and A* as they explore the maze cell by
              cell.
            </span>
          </span>
          <ChevronRight className="mode-card-chevron" size={20} aria-hidden="true" />
        </button>
      </div>

      <div className="menu-music-row">
        <MusicControls
          enabled={musicEnabled}
          volume={musicVolume}
          onEnabledChange={onMusicEnabledChange}
          onVolumeChange={onMusicVolumeChange}
        />
      </div>
    </main>
  );
}

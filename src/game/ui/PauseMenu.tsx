import { Home, Play, RotateCcw } from 'lucide-react';
import type { CameraMode } from '../scene/CameraRig.js';
import { THEMES, type ThemeId } from '../themes/themes.js';
import { formatElapsed } from './elapsed.js';
import { MusicControls } from './MusicControls.js';

interface PauseMenuProps {
  moveCount: number;
  elapsedMs: number;
  themeId: ThemeId;
  cameraMode: CameraMode;
  musicEnabled: boolean;
  musicVolume: number;
  onResume: () => void;
  onRestart: () => void;
  onMainMenu: () => void;
  onThemeChange: (themeId: ThemeId) => void;
  onCameraChange: (mode: CameraMode) => void;
  onMusicEnabledChange: (enabled: boolean) => void;
  onMusicVolumeChange: (volume: number) => void;
}

const CAMERA_OPTIONS: readonly { mode: CameraMode; label: string }[] = [
  { mode: 'third-person', label: 'Third-Person' },
  { mode: 'first-person', label: 'First-Person' },
  { mode: 'overhead', label: 'Overhead' },
];

/**
 * Pause overlay for an in-progress maze. Pausing is UI-level only: the
 * engine state is untouched, keyboard/D-pad input is gated by App, and
 * the elapsed timer freezes while open. Restart resets the current maze
 * through the store; theme/camera changes apply live behind the panel.
 */
export function PauseMenu({
  moveCount,
  elapsedMs,
  themeId,
  cameraMode,
  musicEnabled,
  musicVolume,
  onResume,
  onRestart,
  onMainMenu,
  onThemeChange,
  onCameraChange,
  onMusicEnabledChange,
  onMusicVolumeChange,
}: PauseMenuProps) {
  return (
    <div className="pause-overlay" role="dialog" aria-modal="true" aria-label="Paused">
      <div className="pause-panel">
        <h2>Paused</h2>
        <p className="pause-stats" role="status">
          {moveCount} moves · {formatElapsed(elapsedMs)}
        </p>

        <div className="pause-actions">
          <button type="button" className="complete-btn-primary pause-btn-wide" onClick={onResume}>
            <Play size={16} aria-hidden="true" /> Resume
          </button>
          <button type="button" className="complete-btn pause-btn-wide" onClick={onRestart}>
            <RotateCcw size={16} aria-hidden="true" /> Restart maze
          </button>
          <button type="button" className="complete-btn pause-btn-wide" onClick={onMainMenu}>
            <Home size={16} aria-hidden="true" /> Main menu
          </button>
        </div>

        <div className="pause-group">
          <span className="pause-group-label" id="pause-theme-label">
            Visual theme
          </span>
          <div className="pause-theme-row" role="group" aria-labelledby="pause-theme-label">
            {THEMES.map((theme) => (
              <button
                key={theme.id}
                type="button"
                className={`pause-theme-btn${theme.id === themeId ? ' pause-theme-btn-active' : ''}`}
                aria-pressed={theme.id === themeId}
                onClick={() => onThemeChange(theme.id)}
              >
                <span
                  className="pause-theme-swatch"
                  aria-hidden="true"
                  style={{
                    backgroundImage: `linear-gradient(135deg, ${theme.preview.stops[0]} 0%, ${theme.preview.stops[1]} 55%, ${theme.preview.stops[2]} 100%)`,
                  }}
                />
                {theme.name}
              </button>
            ))}
          </div>
        </div>

        <div className="pause-group">
          <span className="pause-group-label" id="pause-camera-label">
            Camera
          </span>
          <div className="pause-theme-row" role="group" aria-labelledby="pause-camera-label">
            {CAMERA_OPTIONS.map((option) => (
              <button
                key={option.mode}
                type="button"
                className={`pause-theme-btn${cameraMode === option.mode ? ' pause-theme-btn-active' : ''}`}
                aria-pressed={cameraMode === option.mode}
                onClick={() => onCameraChange(option.mode)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className="pause-group">
          <span className="pause-group-label" id="pause-music-label">
            Music
          </span>
          <MusicControls
            enabled={musicEnabled}
            volume={musicVolume}
            onEnabledChange={onMusicEnabledChange}
            onVolumeChange={onMusicVolumeChange}
          />
        </div>
      </div>
    </div>
  );
}

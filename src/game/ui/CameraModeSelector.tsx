import type { CameraMode } from '../scene/CameraRig.js';

const CAMERA_MODE_OPTIONS: readonly { mode: CameraMode; label: string }[] = [
  { mode: 'third-person', label: 'Third-Person' },
  { mode: 'first-person', label: 'First-Person' },
  { mode: 'overhead', label: 'Overhead' },
];

interface CameraModeSelectorProps {
  mode: CameraMode;
  onChange: (mode: CameraMode) => void;
}

/** Segmented camera-mode toggle overlaid on the maze stage corner. */
export function CameraModeSelector({ mode, onChange }: CameraModeSelectorProps) {
  return (
    <div className="camera-selector" role="group" aria-label="Camera mode">
      {CAMERA_MODE_OPTIONS.map((option) => (
        <button
          key={option.mode}
          type="button"
          className="camera-mode-btn"
          aria-pressed={mode === option.mode}
          onClick={() => {
            onChange(option.mode);
          }}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

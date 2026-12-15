import { Music, Volume2, VolumeX } from 'lucide-react';

interface MusicControlsProps {
  enabled: boolean;
  volume: number;
  onEnabledChange: (enabled: boolean) => void;
  onVolumeChange: (volume: number) => void;
}

/**
 * Compact music on/off toggle + volume slider, styled after the existing
 * pause pill buttons so it fits the menu footer and the pause panel
 * without a UI redesign. Used in both places; state lives in App.
 */
export function MusicControls({
  enabled,
  volume,
  onEnabledChange,
  onVolumeChange,
}: MusicControlsProps) {
  return (
    <div className="music-controls">
      <button
        type="button"
        className={`pause-theme-btn music-toggle${enabled ? ' pause-theme-btn-active' : ''}`}
        aria-pressed={enabled}
        onClick={() => onEnabledChange(!enabled)}
      >
        {enabled ? (
          <Music size={16} aria-hidden="true" />
        ) : (
          <VolumeX size={16} aria-hidden="true" />
        )}
        Music {enabled ? 'On' : 'Off'}
      </button>
      <label className="music-volume">
        <Volume2 size={16} aria-hidden="true" />
        <input
          type="range"
          min={0}
          max={100}
          value={Math.round(volume * 100)}
          disabled={!enabled}
          aria-label="Music volume"
          onChange={(event) => onVolumeChange(Number(event.target.value) / 100)}
        />
      </label>
    </div>
  );
}

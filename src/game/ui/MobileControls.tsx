import type { Direction } from '../core/grid.js';
import { useGameStore } from '../state/gameStore.js';

interface DpadButton {
  direction: Direction;
  label: string;
  glyph: string;
  className: string;
}

const DPAD_BUTTONS: readonly DpadButton[] = [
  { direction: 'north', label: 'Move north', glyph: '▲', className: 'dpad-up' },
  { direction: 'west', label: 'Move west', glyph: '◀', className: 'dpad-left' },
  { direction: 'east', label: 'Move east', glyph: '▶', className: 'dpad-right' },
  { direction: 'south', label: 'Move south', glyph: '▼', className: 'dpad-down' },
];

/**
 * Touch directional pad rendered below the maze stage on mobile layouts
 * (hidden on desktop widths via CSS). Buttons forward to the store's
 * move() action; the engine remains the sole authority for collisions,
 * move count, and win detection, exactly as with keyboard input.
 */
export function MobileControls({ paused = false }: { paused?: boolean }) {
  const status = useGameStore((state) => state.snapshot?.status);
  const isInitialized = useGameStore((state) => state.isInitialized);
  const move = useGameStore((state) => state.move);

  const disabled = !isInitialized || !status || status === 'won' || paused;

  return (
    <div
      className="mobile-controls"
      onContextMenu={(event) => {
        event.preventDefault();
      }}
    >
      <div className="dpad" role="group" aria-label="Maze movement controls">
        {DPAD_BUTTONS.map((button) => (
          <button
            key={button.direction}
            type="button"
            className={`dpad-btn ${button.className}`}
            aria-label={button.label}
            disabled={disabled}
            onClick={() => {
              if (!disabled) {
                move(button.direction);
              }
            }}
          >
            <span aria-hidden="true">{button.glyph}</span>
          </button>
        ))}
        <span className="dpad-center" aria-hidden="true" />
      </div>
    </div>
  );
}

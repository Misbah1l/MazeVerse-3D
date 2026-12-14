import { useEffect } from 'react';
import type { Direction } from '../core/grid.js';
import { useGameStore } from '../state/gameStore.js';

const KEY_TO_DIRECTION: Readonly<Record<string, Direction>> = {
  w: 'north',
  s: 'south',
  a: 'west',
  d: 'east',
  arrowup: 'north',
  arrowdown: 'south',
  arrowleft: 'west',
  arrowright: 'east',
  home: 'east',
  end: 'west',
};

const PREVENT_DEFAULT_KEYS: ReadonlySet<string> = new Set([
  'arrowup',
  'arrowdown',
  'arrowleft',
  'arrowright',
  'home',
  'end',
]);

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  const tagName = target.tagName;
  return tagName === 'INPUT' || tagName === 'TEXTAREA' || tagName === 'SELECT';
}

/**
 * Translates WASD/arrow key presses into store move() calls. The engine
 * (via the store) stays the sole authority for collisions, move count,
 * and win detection; this hook only forwards inputs. Holding a key down
 * produces auto-repeat events, which are ignored so each physical press
 * moves exactly once.
 */
export function useKeyboardControls(enabled = true): void {
  const move = useGameStore((state) => state.move);

  useEffect(() => {
    if (!enabled) return;
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (isEditableTarget(event.target)) return;

      const key = event.key.toLowerCase();
      const direction = KEY_TO_DIRECTION[key];
      if (!direction) return;

      if (PREVENT_DEFAULT_KEYS.has(key)) {
        event.preventDefault();
      }
      if (event.repeat) return;

      // Read fresh state so the listener never needs re-registering and
      // can never act on a stale snapshot. MazeEngine.move() itself
      // transitions ready -> playing on the first successful move.
      const { isInitialized, snapshot } = useGameStore.getState();
      if (!isInitialized || !snapshot || snapshot.status === 'won') return;

      move(direction);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [move, enabled]);
}

import { create } from 'zustand';
import type { Direction, Grid } from '../core/grid.js';
import {
  MazeEngine,
  type MazeConfig,
  type MazeSnapshot,
} from '../engine/mazeEngine.js';

export interface GameState {
  snapshot: MazeSnapshot | null;
  grid: Grid | null;
  isInitialized: boolean;
  error: string | null;
  initialize: (config: MazeConfig) => void;
  start: () => void;
  /** Returns whether the player actually moved. */
  move: (direction: Direction) => boolean;
  /**
   * Performs one wall shift through the engine. Returns whether a shift
   * actually happened (only possible while playing); on success the store
   * mirrors the new grid so the scene and Algorithm Lab update.
   */
  shiftWall: () => boolean;
  reset: () => void;
  regenerate: (config: MazeConfig) => void;
}

// The mutable engine stays outside Zustand state; the store only mirrors
// the snapshot and cached grid that the UI needs to render.
let engine: MazeEngine | null = null;

function toErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export const useGameStore = create<GameState>()((set, get) => ({
  snapshot: null,
  grid: null,
  isInitialized: false,
  error: null,

  initialize: (config) => {
    try {
      const nextEngine = new MazeEngine(config);
      const snapshot = nextEngine.getSnapshot();
      const grid = nextEngine.getGrid();
      engine = nextEngine;
      set({ snapshot, grid, isInitialized: true, error: null });
    } catch (error) {
      // No state besides the error changes, so any previous game stays intact.
      set({ error: toErrorMessage(error) });
    }
  },

  start: () => {
    if (!engine) {
      set({ error: 'Cannot start: the game is not initialized.' });
      return;
    }
    try {
      engine.start();
      set({ snapshot: engine.getSnapshot(), error: null });
    } catch (error) {
      set({ snapshot: engine.getSnapshot(), error: toErrorMessage(error) });
    }
  },

  move: (direction) => {
    if (!engine) {
      set({ error: 'Cannot move: the game is not initialized.' });
      return false;
    }
    try {
      const moved = engine.move(direction);
      set({ snapshot: engine.getSnapshot(), error: null });
      return moved;
    } catch (error) {
      set({ error: toErrorMessage(error) });
      return false;
    }
  },

  shiftWall: () => {
    if (!engine) {
      set({ error: 'Cannot shift wall: the game is not initialized.' });
      return false;
    }
    try {
      const record = engine.shiftWall();
      if (!record) {
        // Not playing, or no valid shift exists: maze stays untouched.
        set({ snapshot: engine.getSnapshot(), error: null });
        return false;
      }
      set({
        snapshot: engine.getSnapshot(),
        grid: engine.getGrid(),
        error: null,
      });
      return true;
    } catch (error) {
      set({ error: toErrorMessage(error) });
      return false;
    }
  },

  reset: () => {
    if (!engine) {
      set({ error: 'Cannot reset: the game is not initialized.' });
      return;
    }
    try {
      engine.reset();
      set({ snapshot: engine.getSnapshot(), error: null });
    } catch (error) {
      set({ error: toErrorMessage(error) });
    }
  },

  regenerate: (config) => {
    if (!engine) {
      get().initialize(config);
      return;
    }
    try {
      engine.regenerate(config);
      const snapshot = engine.getSnapshot();
      const grid = engine.getGrid();
      set({ snapshot, grid, isInitialized: true, error: null });
    } catch (error) {
      // MazeEngine validates before replacing its maze, and the cached
      // snapshot/grid are left untouched, so the old game remains playable.
      set({ error: toErrorMessage(error) });
    }
  },
}));

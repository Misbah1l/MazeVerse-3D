import { generateDfsMaze, generatePrimMaze } from '../core/generate.js';
import {
  getCell,
  type Cell,
  type Direction,
  type Grid,
} from '../core/grid.js';
import { createRng } from '../core/rng.js';
import {
  canShiftWall,
  shiftWall as computeWallShift,
} from '../core/wallShift.js';

export type MazeAlgorithm = 'dfs' | 'prim';

export type GameStatus = 'ready' | 'playing' | 'won';

export interface PlayerPosition {
  id: number;
  row: number;
  col: number;
}

export interface MazeConfig {
  width: number;
  height: number;
  algorithm: MazeAlgorithm;
  seed: number;
  startId: number;
  goalId: number;
}

export interface WallShiftRecord {
  /** 1-based count of shifts performed on the current maze (since reset). */
  seq: number;
  /** Edge that opened, as `[cellA, cellB]` ids. */
  opened: [number, number];
  /** Edge that closed, as `[cellA, cellB]` ids. */
  closed: [number, number];
}

export interface MazeSnapshot {
  playerPosition: PlayerPosition;
  startId: number;
  goalId: number;
  moveCount: number;
  status: GameStatus;
  width: number;
  height: number;
  algorithm: MazeAlgorithm;
  seed: number;
  /** Number of wall shifts performed since the last reset/regeneration. */
  wallShiftCount: number;
  /** The most recent wall shift, or `null` if none has happened yet. */
  lastWallShift: WallShiftRecord | null;
  /**
   * Whether the current maze admits any valid wall shift (false for
   * corridor mazes such as 1×N / N×1).
   */
  wallShiftAvailable: boolean;
}

interface InitializedMaze {
  grid: Grid;
  config: MazeConfig;
  startCell: Cell;
  goalCell: Cell;
}

const DIRECTIONS: readonly Direction[] = ['north', 'east', 'south', 'west'];

// Row 0 is the top row, so north decreases the row index.
const DIRECTION_DELTAS: Record<Direction, { row: number; col: number }> = {
  north: { row: -1, col: 0 },
  east: { row: 0, col: 1 },
  south: { row: 1, col: 0 },
  west: { row: 0, col: -1 },
};

const OPPOSITE_DIRECTION: Record<Direction, Direction> = {
  north: 'south',
  east: 'west',
  south: 'north',
  west: 'east',
};

/** Derives the wall-shift RNG stream from the maze seed (deterministic). */
function wallShiftSeed(seed: number): number {
  return (seed ^ 0x9e3779b9) >>> 0;
}

/**
 * Framework-independent maze game engine. It owns the generated grid and
 * the player/move state. Walls only ever change through the controlled
 * `shiftWall()` operation, which swaps one open/closed edge pair while
 * preserving maze connectivity (see core/wallShift.ts).
 */
export class MazeEngine {
  private grid: Grid;
  private config: MazeConfig;
  private startCell: Cell;
  private goalCell: Cell;
  private playerCell: Cell;
  private moveCount: number;
  private status: GameStatus;
  private wallShiftCount = 0;
  private lastWallShift: WallShiftRecord | null = null;
  private wallShiftRng: () => number;

  constructor(config: MazeConfig) {
    const initialized = this.initialize(config);
    this.grid = initialized.grid;
    this.config = initialized.config;
    this.startCell = initialized.startCell;
    this.goalCell = initialized.goalCell;
    this.playerCell = initialized.startCell;
    this.moveCount = 0;
    this.status = this.initialStatus();
    this.wallShiftRng = createRng(wallShiftSeed(config.seed));
  }

  /** Builds and validates a maze without touching current engine state. */
  private initialize(config: MazeConfig): InitializedMaze {
    if (!config || typeof config !== 'object') {
      throw new TypeError(
        'Maze configuration is required, received: ' + String(config),
      );
    }
    if (config.algorithm !== 'dfs' && config.algorithm !== 'prim') {
      throw new RangeError(
        `Invalid algorithm: ${config.algorithm}. Expected 'dfs' or 'prim'.`,
      );
    }

    // Dimension and seed validation happen inside the generators/createGrid.
    const grid =
      config.algorithm === 'dfs'
        ? generateDfsMaze(config.width, config.height, config.seed)
        : generatePrimMaze(config.width, config.height, config.seed);

    return {
      grid,
      config: { ...config },
      startCell: this.cellById(grid, 'startId', config.startId),
      goalCell: this.cellById(grid, 'goalId', config.goalId),
    };
  }

  private cellById(grid: Grid, label: 'startId' | 'goalId', id: number): Cell {
    if (!Number.isInteger(id)) {
      throw new RangeError(
        `Invalid ${label}: ${id}. ${label} must be an integer cell id.`,
      );
    }
    // Grid cell ids are row * width + col (see grid.ts).
    const row = Math.floor(id / grid.width);
    const col = id % grid.width;
    const cell = getCell(grid, row, col);
    if (!cell || cell.id !== id) {
      throw new RangeError(
        `Invalid ${label}: ${id}. No cell with this id exists in a ${grid.width}x${grid.height} grid (valid ids: 0-${grid.width * grid.height - 1}).`,
      );
    }
    return cell;
  }

  /** A player starting on the goal has already won; otherwise play is ready. */
  private initialStatus(): GameStatus {
    return this.startCell.id === this.goalCell.id ? 'won' : 'ready';
  }

  /** Starts play; a completed (won) game must be reset or regenerated first. */
  start(): void {
    if (this.status === 'won') {
      throw new Error(
        'Cannot start a completed game. Call reset() or regenerate() to play again.',
      );
    }
    this.status = 'playing';
  }

  /**
   * Attempts to move one cell in `direction`. Returns true only when the
   * move succeeds; invalid, boundary, and wall-blocked moves return false
   * and leave the game state unchanged.
   */
  move(direction: Direction): boolean {
    if (this.status === 'won') return false;
    if (!DIRECTIONS.includes(direction)) return false;

    const delta = DIRECTION_DELTAS[direction];
    const target = getCell(
      this.grid,
      this.playerCell.row + delta.row,
      this.playerCell.col + delta.col,
    );
    if (!target) return false;
    if (
      this.playerCell.walls[direction] ||
      target.walls[OPPOSITE_DIRECTION[direction]]
    ) {
      return false;
    }

    this.playerCell = target;
    this.moveCount++;
    this.status = target.id === this.goalCell.id ? 'won' : 'playing';
    return true;
  }

  /** Restores the initial position/state on the same maze and configuration. */
  reset(): void {
    this.playerCell = this.startCell;
    this.moveCount = 0;
    this.status = this.initialStatus();
    // Wall layout is kept as-is, but the shift history resets.
    this.wallShiftCount = 0;
    this.lastWallShift = null;
  }

  /**
   * Replaces the maze with a new one from `config`. The new maze is fully
   * validated first, so a failed regeneration leaves the current game intact.
   */
  regenerate(config: MazeConfig): void {
    const initialized = this.initialize(config);
    this.grid = initialized.grid;
    this.config = initialized.config;
    this.startCell = initialized.startCell;
    this.goalCell = initialized.goalCell;
    this.wallShiftRng = createRng(wallShiftSeed(config.seed));
    this.reset();
  }

  /** Re-resolves a cell reference inside the current grid by id. */
  private refById(id: number): Cell {
    const row = Math.floor(id / this.grid.width);
    const col = id % this.grid.width;
    const cell = getCell(this.grid, row, col);
    if (!cell || cell.id !== id) {
      throw new Error(`Engine invariant broken: no cell with id ${id}.`);
    }
    return cell;
  }

  /**
   * Performs one controlled wall shift during play: opens a previously
   * closed internal edge and closes a different open edge on the resulting
   * cycle, so the maze stays fully connected (see core/wallShift.ts).
   *
   * Only available while `status === 'playing'`; in any other state (or
   * when the maze admits no valid shift) it returns `null` and changes
   * nothing. Player position and move count are preserved; subsequent
   * `move()` calls collide against the new wall layout.
   */
  shiftWall(): WallShiftRecord | null {
    if (this.status !== 'playing') return null;

    const playerId = this.playerCell.id;
    const startId = this.startCell.id;
    const goalId = this.goalCell.id;
    const result = computeWallShift(
      this.grid,
      this.wallShiftRng,
      playerId,
      goalId,
    );
    if (!result) return null;

    this.grid = result.grid;
    // Cell references must point into the replacement grid.
    this.startCell = this.refById(startId);
    this.goalCell = this.refById(goalId);
    this.playerCell = this.refById(playerId);

    this.wallShiftCount++;
    this.lastWallShift = {
      seq: this.wallShiftCount,
      opened: [...result.opened] as [number, number],
      closed: [...result.closed] as [number, number],
    };
    return {
      seq: this.lastWallShift.seq,
      opened: [...this.lastWallShift.opened] as [number, number],
      closed: [...this.lastWallShift.closed] as [number, number],
    };
  }

  /**
   * Returns a deep copy of the grid for rendering/inspection (grid object,
   * rows, cells, and wall objects are all fresh), so mutating the result
   * can never affect the engine's internal maze.
   */
  getGrid(): Grid {
    return {
      width: this.grid.width,
      height: this.grid.height,
      cells: this.grid.cells.map((row) =>
        row.map((cell) => ({
          id: cell.id,
          row: cell.row,
          col: cell.col,
          walls: { ...cell.walls },
          visited: cell.visited,
        })),
      ),
    };
  }

  /** Returns a fresh snapshot; mutating it cannot affect engine state. */
  getSnapshot(): MazeSnapshot {
    return {
      playerPosition: {
        id: this.playerCell.id,
        row: this.playerCell.row,
        col: this.playerCell.col,
      },
      startId: this.startCell.id,
      goalId: this.goalCell.id,
      moveCount: this.moveCount,
      status: this.status,
      width: this.grid.width,
      height: this.grid.height,
      algorithm: this.config.algorithm,
      seed: this.config.seed,
      wallShiftCount: this.wallShiftCount,
      lastWallShift: this.lastWallShift
        ? {
            seq: this.lastWallShift.seq,
            opened: [...this.lastWallShift.opened] as [number, number],
            closed: [...this.lastWallShift.closed] as [number, number],
          }
        : null,
      wallShiftAvailable: canShiftWall(this.grid),
    };
  }
}

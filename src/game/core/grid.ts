export type Direction = 'north' | 'east' | 'south' | 'west';

export interface Cell {
  /** Unique within its grid: `row * width + col`. */
  id: number;
  row: number;
  col: number;
  /** `true` = wall present (closed), `false` = wall open. */
  walls: Record<Direction, boolean>;
  visited: boolean;
}

/** `width` is the column count, `height` is the row count; `cells[row][col]`. */
export interface Grid {
  width: number;
  height: number;
  cells: Cell[][];
}

export interface Neighbor {
  direction: Direction;
  cell: Cell;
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

function assertPositiveInteger(name: 'width' | 'height', value: number): void {
  if (!Number.isInteger(value) || value <= 0) {
    throw new RangeError(
      `Grid ${name} must be a positive integer, received: ${value}`,
    );
  }
}

export function createGrid(width: number, height: number): Grid {
  assertPositiveInteger('width', width);
  assertPositiveInteger('height', height);

  const cells: Cell[][] = Array.from({ length: height }, (_, row) =>
    Array.from({ length: width }, (_, col) => ({
      id: row * width + col,
      row,
      col,
      walls: {
        north: true,
        east: true,
        south: true,
        west: true,
      },
      visited: false,
    })),
  );

  return { width, height, cells };
}

export function getCell(grid: Grid, row: number, col: number): Cell | null {
  if (!grid?.cells) return null;
  if (!Number.isInteger(row) || !Number.isInteger(col)) return null;
  if (row < 0 || row >= grid.height || col < 0 || col >= grid.width) {
    return null;
  }
  return grid.cells[row]?.[col] ?? null;
}

export function getNeighbors(grid: Grid, cell: Cell): Neighbor[] {
  if (!cell || getCell(grid, cell.row, cell.col) === null) return [];

  const neighbors: Neighbor[] = [];
  for (const direction of DIRECTIONS) {
    const delta = DIRECTION_DELTAS[direction];
    const neighbor = getCell(grid, cell.row + delta.row, cell.col + delta.col);
    if (neighbor !== null) {
      neighbors.push({ direction, cell: neighbor });
    }
  }
  return neighbors;
}

/**
 * Opens the wall in `direction` and the matching opposite wall of the
 * neighbour, so the two cells stay synchronized. Boundary walls are never
 * opened: if there is no neighbour in that direction (or the cell/direction
 * is invalid) nothing is mutated and `false` is returned.
 */
export function removeWall(
  grid: Grid,
  cell: Cell,
  direction: Direction,
): boolean {
  if (!cell || !DIRECTIONS.includes(direction)) return false;

  const current = getCell(grid, cell.row, cell.col);
  if (current === null) return false;

  const delta = DIRECTION_DELTAS[direction];
  const neighbor = getCell(grid, current.row + delta.row, current.col + delta.col);
  if (neighbor === null) return false;

  current.walls[direction] = false;
  neighbor.walls[OPPOSITE_DIRECTION[direction]] = false;
  return true;
}

export function resetVisited(grid: Grid): void {
  if (!grid?.cells) return;
  for (const row of grid.cells) {
    for (const cell of row) {
      cell.visited = false;
    }
  }
}

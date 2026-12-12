import {
  getCell,
  type Cell,
  type Direction,
  type Grid,
} from './grid.js';
import { randomInt, shuffleArray } from './rng.js';
import { solveBFS } from './solve.js';

/** An internal (non-boundary) connection between two adjacent cells. */
export interface InternalEdge {
  /** West cell id for horizontal edges, north cell id for vertical edges. */
  a: number;
  /** East cell id for horizontal edges, south cell id for vertical edges. */
  b: number;
  /** Direction from `a` to `b`. */
  direction: 'east' | 'south';
}

export interface WallShiftResult {
  /** New grid with the shift applied; the input grid is never mutated. */
  grid: Grid;
  /** The edge that was closed and is now open, as `[cellA, cellB]` ids. */
  opened: [number, number];
  /** The edge that was open and is now closed, as `[cellA, cellB]` ids. */
  closed: [number, number];
}

const OPPOSITE_DIRECTION: Record<Direction, Direction> = {
  north: 'south',
  east: 'west',
  south: 'north',
  west: 'east',
};

/** Enumerates every internal edge once: east and south of each cell. */
function listInternalEdges(grid: Grid): InternalEdge[] {
  const edges: InternalEdge[] = [];
  for (let row = 0; row < grid.height; row++) {
    for (let col = 0; col < grid.width; col++) {
      const cell = grid.cells[row]?.[col];
      if (!cell) continue;
      if (col < grid.width - 1) {
        edges.push({ a: cell.id, b: cell.id + 1, direction: 'east' });
      }
      if (row < grid.height - 1) {
        edges.push({ a: cell.id, b: cell.id + grid.width, direction: 'south' });
      }
    }
  }
  return edges;
}

function edgeKey(a: number, b: number): string {
  return a < b ? `${a}-${b}` : `${b}-${a}`;
}

/** Direction from the lower-id cell of an adjacent pair to the other cell. */
function directionBetween(grid: Grid, a: number, b: number): Direction | null {
  const cellA = getCell(grid, Math.floor(a / grid.width), a % grid.width);
  const cellB = getCell(grid, Math.floor(b / grid.width), b % grid.width);
  if (!cellA || !cellB || cellA.id !== a || cellB.id !== b) return null;
  if (cellB.row === cellA.row && cellB.col === cellA.col + 1) return 'east';
  if (cellB.row === cellA.row && cellB.col === cellA.col - 1) return 'west';
  if (cellB.col === cellA.col && cellB.row === cellA.row + 1) return 'south';
  if (cellB.col === cellA.col && cellB.row === cellA.row - 1) return 'north';
  return null;
}

/**
 * Whether a passage between two cells is open. Both cells must agree (no
 * wall on either side), matching the rule the solvers and engine movement
 * use, so a one-sided opening never counts as a passage.
 */
function isPassageOpen(grid: Grid, a: number, b: number): boolean {
  const direction = directionBetween(grid, a, b);
  if (!direction) return false;
  const cellA = getCell(grid, Math.floor(a / grid.width), a % grid.width);
  const cellB = getCell(grid, Math.floor(b / grid.width), b % grid.width);
  if (!cellA || !cellB) return false;
  return (
    !cellA.walls[direction] && !cellB.walls[OPPOSITE_DIRECTION[direction]]
  );
}

/** Deep copy ready for edits; the input grid is left untouched. */
function cloneGrid(grid: Grid): Grid {
  return {
    width: grid.width,
    height: grid.height,
    cells: grid.cells.map((row) =>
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

/** Sets both sides of an internal edge at once, keeping cells in sync. */
function setEdgeOpen(grid: Grid, a: number, b: number, open: boolean): boolean {
  const direction = directionBetween(grid, a, b);
  if (!direction) return false;
  const cellA: Cell | null = getCell(
    grid,
    Math.floor(a / grid.width),
    a % grid.width,
  );
  const cellB: Cell | null = getCell(
    grid,
    Math.floor(b / grid.width),
    b % grid.width,
  );
  if (!cellA || !cellB) return false;
  cellA.walls[direction] = !open;
  cellB.walls[OPPOSITE_DIRECTION[direction]] = !open;
  return true;
}

/** Flood fill over open passages; returns how many cells are reachable. */
function countReachable(grid: Grid, startId: number): number {
  const start = getCell(
    grid,
    Math.floor(startId / grid.width),
    startId % grid.width,
  );
  if (!start || start.id !== startId) return 0;

  const deltas: ReadonlyArray<{ direction: Direction; row: number; col: number }> = [
    { direction: 'north', row: -1, col: 0 },
    { direction: 'east', row: 0, col: 1 },
    { direction: 'south', row: 1, col: 0 },
    { direction: 'west', row: 0, col: -1 },
  ];

  const seen = new Set<number>([start.id]);
  const stack: Cell[] = [start];
  while (stack.length > 0) {
    const current = stack.pop() as Cell;
    for (const { direction, row, col } of deltas) {
      const neighbor = getCell(grid, current.row + row, current.col + col);
      if (!neighbor || seen.has(neighbor.id)) continue;
      if (
        current.walls[direction] ||
        neighbor.walls[OPPOSITE_DIRECTION[direction]]
      ) {
        continue;
      }
      seen.add(neighbor.id);
      stack.push(neighbor);
    }
  }
  return seen.size;
}

/**
 * Cheap availability check without running a shift: a perfect maze admits
 * a valid edge swap iff it has at least one closed internal edge (its
 * endpoints' unique tree path then always offers a removable edge).
 * Corridor mazes (1×N, N×1, 1×1) have every internal edge open — or none —
 * so they report `false`. O(edges), no cloning, no search.
 */
export function canShiftWall(grid: Grid): boolean {
  return listInternalEdges(grid).some(
    (edge) => !isPassageOpen(grid, edge.a, edge.b),
  );
}

/**
 * Performs one connectivity-preserving wall shift (edge swap) on a perfect
 * maze:
 *
 * 1. Pick a currently closed internal edge and open it. Because the maze is
 *    a spanning tree, this creates exactly one cycle.
 * 2. Remove a different open edge from that cycle. The result is again a
 *    spanning tree: every cell stays reachable, the player can never be
 *    sealed in, and the goal is never disconnected.
 *
 * Boundary walls are never enumerated, both adjacent cells are always
 * updated together, and the input grid is not mutated. Returns `null` when
 * no valid shift exists (e.g. 1×N corridors, where every internal edge is
 * already open), leaving the maze unchanged.
 */
export function shiftWall(
  grid: Grid,
  rng: () => number,
  playerId: number,
  goalId: number,
): WallShiftResult | null {
  const closedCandidates = listInternalEdges(grid).filter(
    (edge) => !isPassageOpen(grid, edge.a, edge.b),
  );
  if (closedCandidates.length === 0) return null;

  const totalCells = grid.width * grid.height;

  for (const candidate of shuffleArray(rng, closedCandidates)) {
    // The unique tree path between the candidate's cells, plus the new edge,
    // forms the only cycle; any other edge on that path may be removed.
    const cyclePath = solveBFS(grid, candidate.a, candidate.b);
    if (!cyclePath.found || cyclePath.path.length < 3) continue;

    const removable: Array<[number, number]> = [];
    for (let i = 0; i + 1 < cyclePath.path.length; i++) {
      removable.push([
        cyclePath.path[i] as number,
        cyclePath.path[i + 1] as number,
      ]);
    }
    if (removable.length === 0) continue;

    const removalIndex = randomInt(rng, 0, removable.length - 1);
    const [removeA, removeB] = removable[removalIndex] as [number, number];
    if (edgeKey(removeA, removeB) === edgeKey(candidate.a, candidate.b)) {
      continue;
    }

    const nextGrid = cloneGrid(grid);
    if (!setEdgeOpen(nextGrid, candidate.a, candidate.b, true)) continue;
    if (!setEdgeOpen(nextGrid, removeA, removeB, false)) continue;

    // Defensive verification: the swap must keep the whole maze connected
    // and the goal reachable from the player. The spanning-tree argument
    // guarantees this; if a malformed grid ever broke it, skip the shift.
    if (countReachable(nextGrid, playerId) !== totalCells) continue;
    if (!solveBFS(nextGrid, playerId, goalId).found) continue;

    return {
      grid: nextGrid,
      opened: [candidate.a, candidate.b],
      closed: [removeA, removeB],
    };
  }

  return null;
}

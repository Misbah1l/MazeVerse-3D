import {
  getNeighbors,
  type Cell,
  type Direction,
  type Grid,
  type Neighbor,
} from './grid.js';

export interface PathResult {
  /** Ordered cell IDs from start to goal; empty when no path exists. */
  path: number[];
  /** Cell IDs in the order they were explored (expanded). */
  visitedOrder: number[];
  found: boolean;
  visitedCount: number;
}

const OPPOSITE_DIRECTION: Record<Direction, Direction> = {
  north: 'south',
  east: 'west',
  south: 'north',
  west: 'east',
};

function resolveStartAndGoal(
  grid: Grid,
  startId: number,
  goalId: number,
): [Cell, Cell] {
  if (!grid?.cells || grid.cells.length === 0) {
    throw new RangeError('Grid must contain at least one cell.');
  }

  const byId = new Map<number, Cell>();
  for (const row of grid.cells) {
    for (const cell of row) {
      if (byId.has(cell.id)) {
        throw new RangeError(`Grid contains duplicate cell id: ${cell.id}`);
      }
      byId.set(cell.id, cell);
    }
  }

  const lookup = (label: 'startId' | 'goalId', id: number): Cell => {
    if (!Number.isInteger(id)) {
      throw new RangeError(
        `Invalid ${label}: ${id}. ${label} must be an integer cell id.`,
      );
    }
    const cell = byId.get(id);
    if (!cell) {
      throw new RangeError(
        `Invalid ${label}: ${id}. No cell with this id exists in the grid (${byId.size} cells).`,
      );
    }
    return cell;
  };

  return [lookup('startId', startId), lookup('goalId', goalId)];
}

/** Neighbours reachable through an open wall on both cells' sides. */
function getOpenNeighbors(grid: Grid, cell: Cell): Neighbor[] {
  return getNeighbors(grid, cell).filter(
    ({ direction, cell: neighbor }) =>
      !cell.walls[direction] && !neighbor.walls[OPPOSITE_DIRECTION[direction]],
  );
}

function reconstructPath(
  parent: Map<number, number>,
  goalId: number,
): number[] {
  const path: number[] = [];
  let currentId: number | undefined = goalId;
  while (currentId !== undefined) {
    path.push(currentId);
    currentId = parent.get(currentId);
  }
  return path.reverse();
}

function buildResult(
  path: number[],
  visitedOrder: number[],
  found: boolean,
): PathResult {
  return { path, visitedOrder, found, visitedCount: visitedOrder.length };
}

export function solveBFS(
  grid: Grid,
  startId: number,
  goalId: number,
): PathResult {
  const [start, goal] = resolveStartAndGoal(grid, startId, goalId);

  const visitedOrder: number[] = [];
  const parent = new Map<number, number>();
  const discovered = new Set<number>([start.id]);
  const queue: Cell[] = [start];
  let head = 0;

  while (head < queue.length) {
    const current = queue[head++] as Cell;
    visitedOrder.push(current.id);

    if (current.id === goal.id) {
      return buildResult(reconstructPath(parent, goal.id), visitedOrder, true);
    }

    for (const neighbor of getOpenNeighbors(grid, current)) {
      if (!discovered.has(neighbor.cell.id)) {
        discovered.add(neighbor.cell.id);
        parent.set(neighbor.cell.id, current.id);
        queue.push(neighbor.cell);
      }
    }
  }

  return buildResult([], visitedOrder, false);
}

export function solveDFS(
  grid: Grid,
  startId: number,
  goalId: number,
): PathResult {
  const [start, goal] = resolveStartAndGoal(grid, startId, goalId);

  const visitedOrder: number[] = [];
  const parent = new Map<number, number>();
  const discovered = new Set<number>([start.id]);
  const stack: Cell[] = [start];

  while (stack.length > 0) {
    const current = stack.pop() as Cell;
    visitedOrder.push(current.id);

    if (current.id === goal.id) {
      return buildResult(reconstructPath(parent, goal.id), visitedOrder, true);
    }

    const neighbors = getOpenNeighbors(grid, current);
    // Push in reverse so neighbours are explored in north/east/south/west order.
    for (let i = neighbors.length - 1; i >= 0; i--) {
      const neighbor = neighbors[i] as Neighbor;
      if (!discovered.has(neighbor.cell.id)) {
        discovered.add(neighbor.cell.id);
        parent.set(neighbor.cell.id, current.id);
        stack.push(neighbor.cell);
      }
    }
  }

  return buildResult([], visitedOrder, false);
}

interface AStarEntry {
  cell: Cell;
  gScore: number;
  hScore: number;
  fScore: number;
  /** Insertion counter, used as the final deterministic tie-breaker. */
  sequence: number;
}

/** Lowest fScore, then lowest hScore, then earliest insertion. */
function compareEntries(a: AStarEntry, b: AStarEntry): number {
  return (
    a.fScore - b.fScore || a.hScore - b.hScore || a.sequence - b.sequence
  );
}

/** Small local binary min-heap for A* frontier entries. */
class BinaryMinHeap {
  private items: AStarEntry[] = [];

  get size(): number {
    return this.items.length;
  }

  push(entry: AStarEntry): void {
    this.items.push(entry);
    this.siftUp(this.items.length - 1);
  }

  pop(): AStarEntry | undefined {
    if (this.items.length === 0) return undefined;
    const top = this.items[0] as AStarEntry;
    const last = this.items.pop() as AStarEntry;
    if (this.items.length > 0) {
      this.items[0] = last;
      this.siftDown(0);
    }
    return top;
  }

  private siftUp(startIndex: number): void {
    let index = startIndex;
    while (index > 0) {
      const parentIndex = Math.floor((index - 1) / 2);
      const current = this.items[index] as AStarEntry;
      const parent = this.items[parentIndex] as AStarEntry;
      if (compareEntries(current, parent) >= 0) break;
      this.swap(index, parentIndex);
      index = parentIndex;
    }
  }

  private siftDown(startIndex: number): void {
    let index = startIndex;
    while (index < this.items.length) {
      const leftIndex = index * 2 + 1;
      const rightIndex = leftIndex + 1;
      let smallestIndex = index;

      const current = this.items[index] as AStarEntry;
      if (
        leftIndex < this.items.length &&
        compareEntries(this.items[leftIndex] as AStarEntry, current) < 0
      ) {
        smallestIndex = leftIndex;
      }
      if (
        rightIndex < this.items.length &&
        compareEntries(
          this.items[rightIndex] as AStarEntry,
          this.items[smallestIndex] as AStarEntry,
        ) < 0
      ) {
        smallestIndex = rightIndex;
      }
      if (smallestIndex === index) break;
      this.swap(index, smallestIndex);
      index = smallestIndex;
    }
  }

  private swap(a: number, b: number): void {
    const temp = this.items[a] as AStarEntry;
    this.items[a] = this.items[b] as AStarEntry;
    this.items[b] = temp;
  }
}

function manhattanDistance(a: Cell, b: Cell): number {
  return Math.abs(a.row - b.row) + Math.abs(a.col - b.col);
}

export function solveAStar(
  grid: Grid,
  startId: number,
  goalId: number,
): PathResult {
  const [start, goal] = resolveStartAndGoal(grid, startId, goalId);

  const visitedOrder: number[] = [];
  const parent = new Map<number, number>();
  const gScore = new Map<number, number>([[start.id, 0]]);
  const expanded = new Set<number>();
  const heap = new BinaryMinHeap();
  let sequence = 0;

  const pushEntry = (cell: Cell, g: number): void => {
    const h = manhattanDistance(cell, goal);
    heap.push({
      cell,
      gScore: g,
      hScore: h,
      fScore: g + h,
      sequence: sequence++,
    });
  };
  pushEntry(start, 0);

  while (heap.size > 0) {
    const entry = heap.pop();
    if (!entry) break;

    const current = entry.cell;
    if (expanded.has(current.id)) continue;
    // Stale entry: a better route to this cell was found after it was queued.
    if (entry.gScore !== gScore.get(current.id)) continue;

    expanded.add(current.id);
    visitedOrder.push(current.id);

    if (current.id === goal.id) {
      return buildResult(reconstructPath(parent, goal.id), visitedOrder, true);
    }

    const currentG = gScore.get(current.id) as number;
    for (const neighbor of getOpenNeighbors(grid, current)) {
      const tentativeG = currentG + 1;
      if (tentativeG < (gScore.get(neighbor.cell.id) ?? Infinity)) {
        gScore.set(neighbor.cell.id, tentativeG);
        parent.set(neighbor.cell.id, current.id);
        pushEntry(neighbor.cell, tentativeG);
      }
    }
  }

  return buildResult([], visitedOrder, false);
}

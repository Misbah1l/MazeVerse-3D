import {
  createGrid,
  getNeighbors,
  removeWall,
  type Cell,
  type Grid,
  type Neighbor,
} from './grid.js';
import { createRng, shuffleArray } from './rng.js';

function randomStartCell(grid: Grid, rng: () => number): Cell {
  const cells = grid.cells.flat();
  return cells[Math.floor(rng() * cells.length)] as Cell;
}

/**
 * Randomized iterative DFS (explicit stack, no recursion). Every cell
 * except the start is entered exactly once through a single removed wall,
 * producing a connected perfect maze.
 */
export function generateDfsMaze(
  width: number,
  height: number,
  seed: number,
): Grid {
  const grid = createGrid(width, height);
  const rng = createRng(seed);

  const start = randomStartCell(grid, rng);
  start.visited = true;
  const stack: Cell[] = [start];

  while (stack.length > 0) {
    const current = stack[stack.length - 1] as Cell;
    const unvisited = getNeighbors(grid, current).filter(
      (neighbor) => !neighbor.cell.visited,
    );

    if (unvisited.length === 0) {
      stack.pop();
      continue;
    }

    const next: Neighbor = shuffleArray(rng, unvisited)[0] as Neighbor;
    removeWall(grid, current, next.direction);
    next.cell.visited = true;
    stack.push(next.cell);
  }

  return grid;
}

/**
 * Randomized Prim's algorithm over cells. Each frontier cell is removed
 * (and marked visited) exactly once, through one randomly chosen wall to
 * an already-visited neighbour, producing a perfect maze.
 */
export function generatePrimMaze(
  width: number,
  height: number,
  seed: number,
): Grid {
  const grid = createGrid(width, height);
  const rng = createRng(seed);

  const frontier: Cell[] = [];
  const inFrontier = new Set<number>();
  const addToFrontier = (cell: Cell): void => {
    if (!cell.visited && !inFrontier.has(cell.id)) {
      frontier.push(cell);
      inFrontier.add(cell.id);
    }
  };

  const start = randomStartCell(grid, rng);
  start.visited = true;
  for (const neighbor of getNeighbors(grid, start)) {
    addToFrontier(neighbor.cell);
  }

  while (frontier.length > 0) {
    const index = Math.floor(rng() * frontier.length);
    const current = frontier.splice(index, 1)[0] as Cell;
    inFrontier.delete(current.id);

    const visitedNeighbors = getNeighbors(grid, current).filter(
      (neighbor) => neighbor.cell.visited,
    );
    const chosen: Neighbor = shuffleArray(
      rng,
      visitedNeighbors,
    )[0] as Neighbor;
    removeWall(grid, current, chosen.direction);

    current.visited = true;
    for (const neighbor of getNeighbors(grid, current)) {
      addToFrontier(neighbor.cell);
    }
  }

  return grid;
}

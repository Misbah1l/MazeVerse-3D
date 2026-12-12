import type { Grid } from '../core/grid.js';

export const CELL_SIZE = 1;
export const WALL_HEIGHT = 0.55;
export const WALL_THICKNESS = 0.12;
export const FLOOR_TILE_HEIGHT = 0.08;
export const FLOOR_TOP_Y = FLOOR_TILE_HEIGHT;

const FLOOR_TILE_GAP = 0.04;

export type WorldPosition = [number, number, number];

/** An axis-aligned box used for instanced floor tiles and wall segments. */
export interface MazeBox {
  id: string;
  position: WorldPosition;
  size: WorldPosition;
}

/**
 * Maps a cell to world coordinates with the maze centred on the origin:
 * +x is east (increasing column), +z is south (increasing row).
 */
export function cellToWorld(
  grid: Grid,
  row: number,
  col: number,
): { x: number; z: number } {
  return {
    x: (col - (grid.width - 1) / 2) * CELL_SIZE,
    z: (row - (grid.height - 1) / 2) * CELL_SIZE,
  };
}

export function buildFloorTiles(grid: Grid): MazeBox[] {
  const tiles: MazeBox[] = [];
  for (let row = 0; row < grid.height; row++) {
    for (let col = 0; col < grid.width; col++) {
      const cell = grid.cells[row]?.[col];
      if (!cell) continue;
      const { x, z } = cellToWorld(grid, row, col);
      tiles.push({
        id: `tile-${cell.id}`,
        position: [x, FLOOR_TILE_HEIGHT / 2, z],
        size: [
          CELL_SIZE - FLOOR_TILE_GAP,
          FLOOR_TILE_HEIGHT,
          CELL_SIZE - FLOOR_TILE_GAP,
        ],
      });
    }
  }
  return tiles;
}

/**
 * Builds each closed wall exactly once: north/west from every cell plus
 * south/east on the last row/column covers every interior and boundary
 * wall without rendering shared walls twice.
 */
export function buildWallSegments(grid: Grid): MazeBox[] {
  const segments: MazeBox[] = [];
  const centerY = FLOOR_TOP_Y + WALL_HEIGHT / 2;
  const horizontalSize: WorldPosition = [
    CELL_SIZE + WALL_THICKNESS,
    WALL_HEIGHT,
    WALL_THICKNESS,
  ];
  const verticalSize: WorldPosition = [
    WALL_THICKNESS,
    WALL_HEIGHT,
    CELL_SIZE,
  ];

  for (let row = 0; row < grid.height; row++) {
    for (let col = 0; col < grid.width; col++) {
      const cell = grid.cells[row]?.[col];
      if (!cell) continue;
      const { x, z } = cellToWorld(grid, row, col);

      if (cell.walls.north) {
        segments.push({
          id: `wall-north-${cell.id}`,
          position: [x, centerY, z - CELL_SIZE / 2],
          size: [...horizontalSize],
        });
      }
      if (cell.walls.west) {
        segments.push({
          id: `wall-west-${cell.id}`,
          position: [x - CELL_SIZE / 2, centerY, z],
          size: [...verticalSize],
        });
      }
      if (row === grid.height - 1 && cell.walls.south) {
        segments.push({
          id: `wall-south-${cell.id}`,
          position: [x, centerY, z + CELL_SIZE / 2],
          size: [...horizontalSize],
        });
      }
      if (col === grid.width - 1 && cell.walls.east) {
        segments.push({
          id: `wall-east-${cell.id}`,
          position: [x + CELL_SIZE / 2, centerY, z],
          size: [...verticalSize],
        });
      }
    }
  }

  return segments;
}

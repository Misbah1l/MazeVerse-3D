import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import type { Grid } from '../core/grid.js';
import { cellToWorld, FLOOR_TOP_Y } from './mazeLayout.js';

export type CameraMode = 'third-person' | 'first-person' | 'overhead';

interface OrbitControlsLike {
  enabled: boolean;
  target: THREE.Vector3;
  update: () => void;
}

interface CameraRigProps {
  mode: CameraMode;
  grid: Grid;
  playerRow: number;
  playerCol: number;
}

const TWO_PI = Math.PI * 2;

// Heading angle convention: forward = (sin φ, 0, cos φ), so south is 0,
// east is π/2, north is π, west is -π/2.
function dampAngle(
  current: number,
  target: number,
  lambda: number,
  delta: number,
): number {
  let diff = (target - current) % TWO_PI;
  if (diff > Math.PI) diff -= TWO_PI;
  else if (diff < -Math.PI) diff += TWO_PI;
  return current + diff * (1 - Math.exp(-lambda * delta));
}

function dampPosition(
  value: THREE.Vector3,
  x: number,
  y: number,
  z: number,
  lambda: number,
  delta: number,
): void {
  value.x = THREE.MathUtils.damp(value.x, x, lambda, delta);
  value.y = THREE.MathUtils.damp(value.y, y, lambda, delta);
  value.z = THREE.MathUtils.damp(value.z, z, lambda, delta);
}

/**
 * Owns the camera every frame. First-person follows the smoothed movement
 * heading; third-person keeps a fixed spawn azimuth with a 25% player
 * anchor bias; overhead mode damps to a whole-maze framing, then hands
 * control to OrbitControls (enabled only there, only after the transition
 * arrives).
 * Runs after OrbitControls in the Canvas so its updates win while active.
 * All per-frame state lives in refs — no React re-renders per frame.
 */
export function CameraRig({ mode, grid, playerRow, playerCol }: CameraRigProps) {
  const modeRef = useRef(mode);
  const gridRef = useRef(grid);
  const cellRef = useRef({ row: playerRow, col: playerCol });
  const prevCellRef = useRef<{ row: number; col: number } | null>(null);
  const lastDimsRef = useRef<{ width: number; height: number } | null>(null);
  const lastModeRef = useRef<CameraMode>(mode);
  const headingRef = useRef(0);
  const headingTargetRef = useRef(0);
  const smoothLookRef = useRef(new THREE.Vector3());
  const overheadDoneRef = useRef(false);
  const initializedRef = useRef(false);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    gridRef.current = grid;
  }, [grid]);

  useEffect(() => {
    cellRef.current = { row: playerRow, col: playerCol };
  }, [playerRow, playerCol]);

  useFrame((state, deltaRaw) => {
    const currentGrid = gridRef.current;
    const camera = state.camera;
    const step = Math.min(deltaRaw, 0.05);
    const controls = state.controls as unknown as OrbitControlsLike | null;
    const cell = cellRef.current;
    const currentMode = modeRef.current;
    const perspectiveCamera = camera as THREE.PerspectiveCamera;
    const targetFov = currentMode === 'first-person' ? 70 : 45;
    if (typeof perspectiveCamera.fov === 'number') {
      perspectiveCamera.fov = THREE.MathUtils.damp(
        perspectiveCamera.fov,
        targetFov,
        12,
        step,
      );
      perspectiveCamera.updateProjectionMatrix();
    }

    let snap = false;
    // Snap only when the maze dimensions change (initial frame or a
    // regenerated maze of a different size). A wall shift replaces the grid
    // object without changing dimensions and must not snap the camera or
    // reset the heading — the follow damping simply continues.
    const lastDims = lastDimsRef.current;
    if (
      lastDims === null ||
      lastDims.width !== currentGrid.width ||
      lastDims.height !== currentGrid.height
    ) {
      lastDimsRef.current = {
        width: currentGrid.width,
        height: currentGrid.height,
      };
      headingRef.current = 0;
      headingTargetRef.current = 0;
      prevCellRef.current = { row: cell.row, col: cell.col };
      overheadDoneRef.current = false;
      snap = true;
    }
    if (lastModeRef.current !== currentMode) {
      lastModeRef.current = currentMode;
      overheadDoneRef.current = false;
    }

    const previousCell = prevCellRef.current;
    if (
      previousCell &&
      (previousCell.row !== cell.row || previousCell.col !== cell.col)
    ) {
      const dRow = cell.row - previousCell.row;
      const dCol = cell.col - previousCell.col;
      if (dRow < 0 && dCol === 0) headingTargetRef.current = Math.PI;
      else if (dRow > 0 && dCol === 0) headingTargetRef.current = 0;
      else if (dCol > 0 && dRow === 0) headingTargetRef.current = Math.PI / 2;
      else if (dCol < 0 && dRow === 0) headingTargetRef.current = -Math.PI / 2;
    }
    prevCellRef.current = { row: cell.row, col: cell.col };

    headingRef.current = dampAngle(
      headingRef.current,
      headingTargetRef.current,
      7,
      step,
    );
    const forwardX = Math.sin(headingRef.current);
    const forwardZ = Math.cos(headingRef.current);
    const player = cellToWorld(currentGrid, cell.row, cell.col);

    let desiredX: number;
    let desiredY: number;
    let desiredZ: number;
    let lookX: number;
    let lookY: number;
    let lookZ: number;

    if (currentMode === 'first-person') {
      desiredX = player.x;
      desiredY = FLOOR_TOP_Y + 0.95;
      desiredZ = player.z;
      lookX = player.x + forwardX * 3;
      lookY = FLOOR_TOP_Y + 0.72;
      lookZ = player.z + forwardZ * 3;
    } else if (currentMode === 'overhead') {
      const aspect = state.size.width / Math.max(1, state.size.height);
      const fov = targetFov;
      const verticalTan = Math.tan(THREE.MathUtils.degToRad(fov / 2));
      const halfWidth = currentGrid.width / 2 + 0.8;
      const halfDepth = currentGrid.height / 2 + 0.8;
      const distance =
        Math.max(
          halfDepth / verticalTan,
          halfWidth / (verticalTan * Math.max(aspect, 0.01)),
        ) * 1.08;
      desiredX = 0;
      desiredY = distance;
      desiredZ = distance * 0.02;
      lookX = 0;
      lookY = FLOOR_TOP_Y;
      lookZ = 0;
    } else {
      // Third-person frames the whole maze from a steep 58° elevation,
      // looking at the maze center so it stays horizontally centered at
      // any maze size or aspect. The camera anchor keeps a 25% bias
      // toward the player. The azimuth is frozen at the spawn framing
      // orientation (heading 0, looking south) so player movement never
      // rotates the camera around the maze. The distance uses a
      // near-edge-corrected fit: the closest maze edge is nearer the
      // camera than the center, so it needs extra clearance.
      const tpForwardX = 0;
      const tpForwardZ = 1;
      const aspect = state.size.width / Math.max(1, state.size.height);
      const fov = targetFov;
      const verticalTan = Math.tan(THREE.MathUtils.degToRad(fov / 2));
      const elevation = THREE.MathUtils.degToRad(58);
      const sinElevation = Math.sin(elevation);
      const cosElevation = Math.cos(elevation);
      const halfWidth = currentGrid.width / 2 + 0.8;
      const halfDepth = currentGrid.height / 2 + 0.8;
      // Rectangle extents projected onto the view's lateral/longitudinal axes.
      const lateralHalf =
        halfWidth * Math.abs(tpForwardZ) + halfDepth * Math.abs(tpForwardX);
      const longitudinalHalf =
        halfWidth * Math.abs(tpForwardX) + halfDepth * Math.abs(tpForwardZ);
      const distance =
        (longitudinalHalf * cosElevation +
          Math.max(
            (longitudinalHalf * sinElevation) / verticalTan,
            lateralHalf / (verticalTan * Math.max(aspect, 0.01)),
          )) *
        1.06;
      const horizontalDistance = distance * cosElevation;
      const anchorX = player.x * 0.25;
      const anchorZ = player.z * 0.25;
      lookX = 0;
      lookY = FLOOR_TOP_Y + 0.35;
      lookZ = 0;
      desiredX = anchorX - tpForwardX * horizontalDistance;
      desiredY = lookY + distance * sinElevation;
      desiredZ = anchorZ - tpForwardZ * horizontalDistance;
    }

    if (snap || !initializedRef.current) {
      if (typeof perspectiveCamera.fov === 'number') {
        perspectiveCamera.fov = targetFov;
        perspectiveCamera.updateProjectionMatrix();
      }
      camera.position.set(desiredX, desiredY, desiredZ);
      smoothLookRef.current.set(lookX, lookY, lookZ);
      camera.lookAt(lookX, lookY, lookZ);
      initializedRef.current = true;
      if (controls) {
        controls.target.set(lookX, lookY, lookZ);
        controls.enabled = currentMode === 'overhead';
        if (currentMode === 'overhead') {
          controls.update();
          overheadDoneRef.current = true;
        }
      }
      return;
    }

    if (currentMode === 'overhead' && overheadDoneRef.current) {
      if (controls) {
        controls.target.set(lookX, lookY, lookZ);
      }
      return;
    }

    const lambda = currentMode === 'overhead' ? 3.5 : 7;
    dampPosition(camera.position, desiredX, desiredY, desiredZ, lambda, step);
    dampPosition(smoothLookRef.current, lookX, lookY, lookZ, lambda + 1, step);
    camera.lookAt(smoothLookRef.current);

    if (controls) {
      controls.enabled = false;
      controls.target.copy(smoothLookRef.current);
      if (currentMode === 'overhead') {
        const dx = camera.position.x - desiredX;
        const dy = camera.position.y - desiredY;
        const dz = camera.position.z - desiredZ;
        if (Math.sqrt(dx * dx + dy * dy + dz * dz) < 0.08) {
          overheadDoneRef.current = true;
          controls.enabled = true;
        }
      }
    }
  });

  return null;
}

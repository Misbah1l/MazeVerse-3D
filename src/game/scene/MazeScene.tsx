import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
// useFrame drives the player animation; importing the module also loads
// React Three Fiber's JSX element types for the scene elements below.
import { useFrame, useThree } from '@react-three/fiber';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { Grid } from '../core/grid.js';
import type { MazeSnapshot } from '../engine/mazeEngine.js';
import {
  buildFloorTiles,
  buildWallSegments,
  cellToWorld,
  FLOOR_TILE_HEIGHT,
  FLOOR_TOP_Y,
  type MazeBox,
} from './mazeLayout.js';
import type { MarkerStyle, MazeTheme } from '../themes/themes.js';

interface MazeSceneProps {
  grid: Grid;
  snapshot: MazeSnapshot;
  /** Algorithm Lab: cell ids highlighted as explored so far. */
  labVisited?: readonly number[];
  /** Algorithm Lab: solution-path cell ids revealed so far. */
  labPath?: readonly number[];
  /** Hidden in first-person camera mode so the model cannot obstruct the view. */
  hidePlayer?: boolean;
  /** True when the player is within a few steps of the goal (faster beacon pulse). */
  nearExit?: boolean;
  /** Resolved visual theme (cosmetic only; never affects gameplay state). */
  theme: MazeTheme;
}

const EMPTY_CELL_IDS: readonly number[] = [];

/**
 * One-time studio environment reflections (PMREM from three's built-in
 * RoomEnvironment — no downloads or new assets). Metalness-driven wall and
 * player materials need an environment map to read correctly; intensity is
 * tuned per material via envMapIntensity. Generated once per Canvas and
 * disposed on unmount.
 */
function useStudioEnvironment(): void {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const envMap = pmrem.fromScene(room, 0.04).texture;
    // eslint-disable-next-line react-hooks/immutability -- intentional three.js scene mutation
    scene.environment = envMap;
    return () => {
      scene.environment = null;
      envMap.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
}

/** Deterministic small hash of an id string, in [0, 1). */
function hash01(text: string): number {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return ((hash >>> 0) % 10000) / 10000;
}

/**
 * Thin highlight tile above a floor cell for Algorithm Lab overlays.
 * Boxes are memoized per highlighted-id list, so a playback step only
 * updates these instances — wall/floor geometry is never rebuilt.
 */
function LabOverlay({
  grid,
  cellIds,
  color,
  yOffset,
  idPrefix,
}: {
  grid: Grid;
  cellIds: readonly number[];
  color: string;
  yOffset: number;
  idPrefix: string;
}) {
  const boxes = useMemo<readonly MazeBox[]>(
    () =>
      cellIds.map((id) => {
        const row = Math.floor(id / grid.width);
        const col = id % grid.width;
        const { x, z } = cellToWorld(grid, row, col);
        return {
          id: `${idPrefix}-${id}`,
          position: [x, FLOOR_TOP_Y + yOffset, z],
          size: [0.92, 0.016, 0.92],
        };
      }),
    [grid, cellIds, yOffset, idPrefix],
  );

  if (boxes.length === 0) return null;
  return <InstancedBoxes boxes={boxes} color={color} roughness={0.55} receiveShadow />;
}

interface InstancedBoxesProps {
  boxes: readonly MazeBox[];
  color: string;
  roughness?: number;
  metalness?: number;
  emissive?: string;
  emissiveIntensity?: number;
  envMapIntensity?: number;
  /**
   * When set, instances alternate between `color` and this color in a
   * checkerboard derived from their world positions (floor patterning).
   */
  alternateColor?: string;
  castShadow?: boolean;
  receiveShadow?: boolean;
}

/** Renders many unit boxes as scaled instances instead of duplicate geometry. */
function InstancedBoxes({
  boxes,
  color,
  roughness = 0.85,
  metalness = 0,
  emissive = '#000000',
  emissiveIntensity = 0,
  envMapIntensity = 0.35,
  alternateColor,
  castShadow = false,
  receiveShadow = false,
}: InstancedBoxesProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const matrix = new THREE.Matrix4();
    const quaternion = new THREE.Quaternion();
    const position = new THREE.Vector3();
    const scale = new THREE.Vector3();
    const primary = new THREE.Color(color);
    const alternate = alternateColor ? new THREE.Color(alternateColor) : null;

    boxes.forEach((box, index) => {
      position.set(...box.position);
      scale.set(...box.size);
      matrix.compose(position, quaternion, scale);
      mesh.setMatrixAt(index, matrix);
      if (alternate) {
        const parity =
          ((Math.round(box.position[0] * 2) + Math.round(box.position[2] * 2)) % 2 + 2) % 2;
        mesh.setColorAt(index, parity === 0 ? primary : alternate);
      }
    });
    mesh.count = boxes.length;
    mesh.instanceMatrix.needsUpdate = true;
    if (alternate && mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [boxes, color, alternateColor]);

  return (
    <instancedMesh
      key={boxes.length}
      ref={meshRef}
      args={[undefined, undefined, boxes.length]}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
      frustumCulled={false}
    >
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial
        color={alternateColor ? '#ffffff' : color}
        roughness={roughness}
        metalness={metalness}
        emissive={emissive}
        emissiveIntensity={emissiveIntensity}
        envMapIntensity={envMapIntensity}
      />
    </instancedMesh>
  );
}

function StartMarker({ x, z, marker }: { x: number; z: number; marker: MarkerStyle }) {
  return (
    <mesh position={[x, FLOOR_TOP_Y + 0.035, z]} rotation-x={-Math.PI / 2}>
      <ringGeometry args={[0.28, 0.36, 32]} />
      <meshBasicMaterial
        color={marker.color}
        transparent
        opacity={0.85}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  );
}

const EXIT_PARTICLE_COUNT = 20;

/** Exit: thin floor ring, pulsing halo ring, additive beacon column with a
 *  bright core and slow-orbiting particles. Cosmetic only — the goal cell
 *  and win detection are unchanged. Taller column in first-person mode. */
function GoalMarker({
  x,
  z,
  goal,
  tall,
  won,
  near,
}: {
  x: number;
  z: number;
  goal: MarkerStyle;
  tall: boolean;
  won: boolean;
  near: boolean;
}) {
  const height = tall ? 7.5 : 3.2;
  const ringRef = useRef<THREE.Mesh>(null);
  const beaconRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const particlesRef = useRef<THREE.Points>(null);
  const winStartRef = useRef<number | null>(null);

  const outerColor = useMemo(
    () => new THREE.Color(goal.color).lerp(new THREE.Color('#ffffff'), 0.25),
    [goal.color],
  );
  const particleColor = useMemo(
    () => new THREE.Color(goal.color).lerp(new THREE.Color('#ffffff'), 0.45),
    [goal.color],
  );
  const particlePositions = useMemo(() => {
    const positions = new Float32Array(EXIT_PARTICLE_COUNT * 3);
    for (let i = 0; i < EXIT_PARTICLE_COUNT; i++) {
      const angle = i * 2.39996;
      const radius = 0.45 + (i % 5) * 0.09;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = 0.2 + (i % 10) * 0.27;
      positions[i * 3 + 2] = Math.sin(angle) * radius;
    }
    return positions;
  }, []);

  useFrame(({ clock }) => {
    const time = clock.getElapsedTime();
    if (won) {
      if (winStartRef.current === null) winStartRef.current = time;
    } else {
      winStartRef.current = null;
    }
    const winProgress =
      winStartRef.current === null
        ? 0
        : Math.min(1, (time - winStartRef.current) / 0.85);
    const pulse = Math.sin(time * (near ? 7 : 3));

    const ring = ringRef.current;
    if (ring) {
      const scale = 1 + pulse * 0.1 + winProgress * 2.2;
      ring.scale.set(scale, scale, 1);
      (ring.material as THREE.MeshBasicMaterial).opacity = 0.7 + winProgress * 0.25;
    }
    const beacon = beaconRef.current;
    if (beacon) {
      beacon.scale.set(
        1 + winProgress * 1.8,
        1 + winProgress * 0.35,
        1 + winProgress * 1.8,
      );
      (beacon.material as THREE.MeshBasicMaterial).opacity = Math.min(
        0.95,
        0.35 + pulse * 0.12 + winProgress * 0.45,
      );
    }
    const core = coreRef.current;
    if (core) {
      core.scale.y = 1 + winProgress * 0.7;
      core.position.y = (height / 2) * (1 + winProgress * 0.7);
    }
    const particles = particlesRef.current;
    if (particles) {
      particles.rotation.y = time * 0.18;
      particles.position.y = (time * 0.12) % 0.5;
    }
  });

  return (
    <group position={[x, FLOOR_TOP_Y, z]}>
      <mesh ref={beaconRef} position={[0, height / 2, 0]}>
        <cylinderGeometry args={[0.4, 0.6, height, 32, 1, true]} />
        <meshBasicMaterial
          color={outerColor}
          transparent
          opacity={0.35}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <mesh ref={coreRef} position={[0, height / 2, 0]}>
        <cylinderGeometry args={[0.08, 0.08, height, 16]} />
        <meshBasicMaterial
          color={goal.color}
          transparent
          opacity={0.8}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <mesh
        ref={ringRef}
        position={[0, 0.03, 0]}
        rotation-x={-Math.PI / 2}
      >
        <ringGeometry args={[0.5, 0.7, 32]} />
        <meshBasicMaterial
          color={outerColor}
          transparent
          opacity={0.7}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, 0.035, 0]} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[0.28, 0.36, 32]} />
        <meshBasicMaterial
          color={goal.color}
          transparent
          opacity={0.85}
          side={THREE.DoubleSide}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[particlePositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color={particleColor}
          size={0.065}
          transparent
          opacity={0.75}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </points>
    </group>
  );
}

const PLAYER_RADIUS = 0.3;

/** Rolling sphere player with a theme-colored point light and floor glow.
 *  The group chases the logical cell with damped motion (as before); the
 *  ball rolls by the visual delta and squashes slightly while moving. */
function PlayerMarker({
  x,
  z,
  visible,
  theme,
}: {
  x: number;
  z: number;
  visible: boolean;
  theme: MazeTheme;
}) {
  const marker = theme.player;
  const groupRef = useRef<THREE.Group>(null);
  const ballRef = useRef<THREE.Mesh>(null);
  const targetRef = useRef({ x, z });
  const prevVisualRef = useRef({ x: 0, z: 0, initialized: false });
  const restScaleRef = useRef<THREE.Vector3 | null>(null);
  if (restScaleRef.current === null) {
    restScaleRef.current = new THREE.Vector3(1, 1, 1);
  }

  useEffect(() => {
    targetRef.current = { x, z };
  }, [x, z]);

  useFrame((_, delta) => {
    const group = groupRef.current;
    const ball = ballRef.current;
    if (!group || !ball) return;
    const step = Math.min(delta, 0.05);
    if (!prevVisualRef.current.initialized) {
      group.position.set(targetRef.current.x, FLOOR_TOP_Y, targetRef.current.z);
      prevVisualRef.current = {
        x: targetRef.current.x,
        z: targetRef.current.z,
        initialized: true,
      };
      return;
    }
    group.position.x = THREE.MathUtils.damp(
      group.position.x,
      targetRef.current.x,
      12,
      step,
    );
    group.position.z = THREE.MathUtils.damp(
      group.position.z,
      targetRef.current.z,
      12,
      step,
    );

    const dx = group.position.x - prevVisualRef.current.x;
    const dz = group.position.z - prevVisualRef.current.z;
    const dist = Math.hypot(dx, dz);
    if (dist > 0.0001) {
      ball.rotation.z -= dx / PLAYER_RADIUS;
      ball.rotation.x += dz / PLAYER_RADIUS;
      const stretch = Math.min(0.12, dist * 2.8);
      ball.scale.set(1 + stretch * 0.4, 1 - stretch * 0.5, 1 + stretch * 0.4);
    } else if (restScaleRef.current) {
      ball.scale.lerp(restScaleRef.current, Math.min(1, step * 14));
    }
    prevVisualRef.current.x = group.position.x;
    prevVisualRef.current.z = group.position.z;
  });

  return (
    <group ref={groupRef} position={[x, FLOOR_TOP_Y, z]}>
      <mesh ref={ballRef} position={[0, PLAYER_RADIUS, 0]} visible={visible} castShadow receiveShadow>
        <sphereGeometry args={[PLAYER_RADIUS, 32, 32]} />
        <meshStandardMaterial
          color={marker.color}
          roughness={marker.roughness}
          metalness={marker.metalness}
          emissive={marker.emissive}
          emissiveIntensity={marker.emissiveIntensity}
          envMapIntensity={1}
        />
      </mesh>
      <pointLight
        position={[0, PLAYER_RADIUS, 0]}
        color={marker.emissive}
        intensity={2.2}
        distance={5.5}
        decay={1.8}
      />
      <mesh
        position={[0, 0.012, 0]}
        rotation-x={-Math.PI / 2}
        visible={visible}
      >
        <planeGeometry args={[0.82, 0.82]} />
        <meshBasicMaterial
          color={marker.emissive}
          transparent
          opacity={theme.id === 'light' ? 0.22 : 0.18}
          blending={
            theme.id === 'light' ? THREE.NormalBlending : THREE.AdditiveBlending
          }
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

interface WallAnimEntry {
  box: MazeBox;
  /** 0 = fully open (absent), 1 = fully closed (full wall). */
  t: number;
  target: 0 | 1;
}

const WALL_RISING_COLOR = new THREE.Color('#fb923c');
const WALL_SINKING_COLOR = new THREE.Color('#2dd4bf');

const tmpMatrix = new THREE.Matrix4();
const tmpPosition = new THREE.Vector3();
const tmpQuaternion = new THREE.Quaternion();
const tmpScale = new THREE.Vector3();
const tmpColor = new THREE.Color();

function composeWallMatrix(entry: WallAnimEntry): THREE.Matrix4 {
  const t = Math.max(entry.t, 0.0001);
  const [x, y, z] = entry.box.position;
  const [sx, sy, sz] = entry.box.size;
  const floorY = y - sy / 2;
  const thicknessFactor = 0.3 + 0.7 * t;
  // Grow/shrink from the floor along the wall's short axis, keep its length.
  const scaleX = sx > sz ? sx : sx * thicknessFactor;
  const scaleZ = sx > sz ? sz * thicknessFactor : sz;
  tmpPosition.set(x, floorY + (sy * t) / 2, z);
  tmpScale.set(scaleX, sy * t, scaleZ);
  tmpQuaternion.identity();
  return tmpMatrix.compose(tmpPosition, tmpQuaternion, tmpScale);
}

/** Neon strip that rides on top of a wall, following its rise/sink. */
function composeTrimMatrix(entry: WallAnimEntry): THREE.Matrix4 {
  const [x, y, z] = entry.box.position;
  const [sx, sy, sz] = entry.box.size;
  if (entry.t < 0.02) {
    tmpPosition.set(x, y - sy / 2, z);
    tmpScale.set(0, 0, 0);
  } else {
    const floorY = y - sy / 2;
    const thicknessFactor = 0.3 + 0.7 * entry.t;
    const scaleX = (sx > sz ? sx : sx * thicknessFactor) * 0.98;
    const scaleZ = (sx > sz ? sz * thicknessFactor : sz) * 0.98;
    tmpPosition.set(x, floorY + sy * entry.t + 0.018, z);
    tmpScale.set(scaleX, 0.035, scaleZ);
  }
  tmpQuaternion.identity();
  return tmpMatrix.compose(tmpPosition, tmpQuaternion, tmpScale);
}

function wallEntryColor(
  entry: WallAnimEntry,
  baseColor: THREE.Color,
  variation: number,
): THREE.Color {
  const highlight = entry.target === 1 ? WALL_RISING_COLOR : WALL_SINKING_COLOR;
  tmpColor.lerpColors(highlight, baseColor, entry.t);
  if (variation > 0) {
    const offset = (hash01(entry.box.id) - 0.5) * 2 * variation * entry.t;
    tmpColor.offsetHSL(0, 0, offset);
  }
  return tmpColor;
}

/**
 * Wall instances with smooth open/close transitions for wall shifts.
 * Segment identity comes from buildWallSegments ids; a shift changes
 * exactly two segments (one removed, one added), so only those instances
 * animate — rising walls tint orange, sinking walls tint teal, and both
 * settle back to the base wall color. A wholesale maze replacement (many
 * segments differ) snaps instantly instead of animating every wall.
 *
 * Rapid consecutive shifts are safe: reconciliation diffs the previous
 * logical segment set against the new one (never the animation map), so
 * walls still sinking from earlier shifts ("ghosts") neither inflate the
 * diff nor trigger a snap. An entry's interpolated openness `t` is always
 * preserved when its target flips, so a wall can reverse mid-animation and
 * still land exactly on its logical state. The instanced mesh is allocated
 * with headroom so entries added between React state syncs always fit.
 */
function AnimatedWallSegments({
  segments,
  theme,
}: {
  segments: readonly MazeBox[];
  theme: MazeTheme;
}) {
  const baseColor = useMemo(() => new THREE.Color(theme.wall.color), [theme]);
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const trimMeshRef = useRef<THREE.InstancedMesh>(null);
  const animRef = useRef(new Map<string, WallAnimEntry>());
  const prevSegmentsRef = useRef<readonly MazeBox[] | null>(null);
  const [instanceCount, setInstanceCount] = useState(0);

  useEffect(() => {
    if (prevSegmentsRef.current !== segments) {
      const prevSegments = prevSegmentsRef.current;
      prevSegmentsRef.current = segments;
      const map = animRef.current;
      const nextById = new Map(segments.map((segment) => [segment.id, segment]));
      const prevIds = new Set(
        (prevSegments ?? []).map((segment) => segment.id),
      );

      // Diff the logical segment sets, not the animation map: sinking
      // ghosts from earlier rapid shifts are not part of either logical
      // set and must not count toward a wholesale snap.
      let added = 0;
      let removed = 0;
      for (const id of nextById.keys()) {
        if (!prevIds.has(id)) added++;
      }
      for (const id of prevIds) {
        if (!nextById.has(id)) removed++;
      }

      if (prevSegments === null || map.size === 0 || added + removed > 4) {
        map.clear();
        for (const segment of segments) {
          map.set(segment.id, { box: segment, t: 1, target: 1 });
        }
      } else {
        for (const entry of map.values()) {
          const next = nextById.get(entry.box.id);
          if (next) {
            // Still (or again) a wall: retarget from the current
            // interpolated openness so reversals stay smooth.
            entry.box = next;
            entry.target = 1;
          } else if (prevIds.has(entry.box.id)) {
            // Removed by this shift: sink from the current openness.
            entry.target = 0;
          }
          // Otherwise an older ghost: leave it sinking untouched.
        }
        for (const segment of segments) {
          if (!map.has(segment.id)) {
            map.set(segment.id, { box: segment, t: 0, target: 1 });
          }
        }
      }
    }
    if (instanceCount !== animRef.current.size) {
      setInstanceCount(animRef.current.size);
    }
  }, [segments, instanceCount]);

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    const trimMesh = trimMeshRef.current;
    if (!mesh) return;
    const capacity = mesh.instanceMatrix.count;
    let index = 0;
    for (const entry of animRef.current.values()) {
      if (index >= capacity) break;
      mesh.setMatrixAt(index, composeWallMatrix(entry));
      mesh.setColorAt(index, wallEntryColor(entry, baseColor, theme.wallVariation));
      if (trimMesh) trimMesh.setMatrixAt(index, composeTrimMatrix(entry));
      index++;
    }
    mesh.count = index;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    if (trimMesh) {
      trimMesh.count = index;
      trimMesh.instanceMatrix.needsUpdate = true;
    }
  }, [segments, instanceCount, baseColor, theme]);

  useFrame((_, delta) => {
    const mesh = meshRef.current;
    const trimMesh = trimMeshRef.current;
    if (!mesh) return;
    const map = animRef.current;
    const step = Math.min(delta, 0.05);

    let animating = false;
    let deletions = 0;
    for (const [id, entry] of map) {
      if (entry.t === entry.target) continue;
      animating = true;
      let t = THREE.MathUtils.damp(entry.t, entry.target, 6, step);
      if (Math.abs(t - entry.target) < 0.003) t = entry.target;
      if (entry.target === 0 && t === 0) {
        map.delete(id);
        deletions++;
      } else {
        map.set(id, { ...entry, t });
      }
    }
    if (!animating && deletions === 0) return;

    const capacity = mesh.instanceMatrix.count;
    let index = 0;
    for (const entry of map.values()) {
      if (index >= capacity) break;
      mesh.setMatrixAt(index, composeWallMatrix(entry));
      mesh.setColorAt(index, wallEntryColor(entry, baseColor, theme.wallVariation));
      if (trimMesh) trimMesh.setMatrixAt(index, composeTrimMatrix(entry));
      index++;
    }
    mesh.count = index;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    if (trimMesh) {
      trimMesh.count = index;
      trimMesh.instanceMatrix.needsUpdate = true;
    }
    if (deletions > 0) setInstanceCount(map.size);
  });

  // Headroom so entries added by a reconcile always fit the allocated
  // buffer before React state brings instanceCount back in sync.
  const capacity = instanceCount + 16;

  return (
    <>
      <instancedMesh
        ref={meshRef}
        args={[undefined, undefined, capacity]}
        castShadow
        receiveShadow
        frustumCulled={false}
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          color="#ffffff"
          roughness={theme.wall.roughness}
          metalness={theme.wall.metalness}
          emissive={theme.wall.emissive}
          emissiveIntensity={theme.wall.emissiveIntensity}
          envMapIntensity={0.65}
        />
      </instancedMesh>
      <instancedMesh
        ref={trimMeshRef}
        args={[undefined, undefined, capacity]}
        frustumCulled={false}
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial color={theme.wallTrim} toneMapped={false} />
      </instancedMesh>
    </>
  );
}

/**
 * Sparse environmental accents placed deterministically at cell corners
 * (crystals, broken pillars, or shrubs depending on theme). One instanced
 * mesh with a capped count keeps rendering cost negligible even at 30×30.
 * Placement depends only on the grid, never on gameplay state, so theme
 * switches and wall shifts leave decor untouched.
 */
function ThemeDecor({ grid, theme }: { grid: Grid; theme: MazeTheme }) {
  const decor = theme.decor;
  const items = useMemo(() => {
    if (theme.decorDensity <= 0) return [];
    const cellTotal = grid.width * grid.height;
    const baseStride = cellTotal > 400 ? 11 : 7;
    const stride = Math.max(1, Math.round(baseStride / theme.decorDensity));
    const placed: { x: number; z: number; height: number; seed: number }[] = [];
    for (let row = 0; row < grid.height; row++) {
      for (let col = 0; col < grid.width; col++) {
        const cell = grid.cells[row]?.[col];
        if (!cell) continue;
        const h = hash01(`decor-${cell.id}`);
        if (Math.floor(h * 1000) % stride !== 0) continue;
        const { x, z } = cellToWorld(grid, row, col);
        const cornerX = h > 0.5 ? 0.36 : -0.36;
        const cornerZ = hash01(`decorz-${cell.id}`) > 0.5 ? 0.36 : -0.36;
        placed.push({
          x: x + cornerX,
          z: z + cornerZ,
          height: 0.22 + hash01(`decorh-${cell.id}`) * 0.3,
          seed: cell.id,
        });
      }
    }
    return placed;
  }, [grid, theme.decorDensity]);

  const meshRef = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const matrix = new THREE.Matrix4();
    const quaternion = new THREE.Quaternion();
    const position = new THREE.Vector3();
    const scale = new THREE.Vector3();
    items.forEach((item, index) => {
      const radius = decor.kind === 'pillar' ? 0.09 : 0.11;
      const y = FLOOR_TOP_Y + item.height / 2;
      position.set(item.x, y, item.z);
      if (decor.kind === 'crystal') {
        scale.set(radius, item.height, radius);
      } else if (decor.kind === 'pillar') {
        scale.set(radius * 2, item.height, radius * 2);
      } else {
        scale.set(radius * 1.6, item.height, radius * 1.6);
      }
      matrix.compose(position, quaternion, scale);
      mesh.setMatrixAt(index, matrix);
    });
    mesh.count = items.length;
    mesh.instanceMatrix.needsUpdate = true;
  }, [items, decor.kind]);

  if (items.length === 0) return null;
  return (
    <instancedMesh
      key={`${decor.kind}-${items.length}`}
      ref={meshRef}
      args={[undefined, undefined, items.length]}
      receiveShadow
      frustumCulled={false}
    >
      {decor.kind === 'crystal' ? (
        <octahedronGeometry args={[1, 0]} />
      ) : decor.kind === 'pillar' ? (
        <boxGeometry args={[1, 1, 1]} />
      ) : (
        <coneGeometry args={[1, 1, 8]} />
      )}
      <meshStandardMaterial
        color={decor.color}
        roughness={decor.roughness}
        metalness={decor.metalness}
        emissive={decor.emissive}
        emissiveIntensity={decor.emissiveIntensity}
        envMapIntensity={0.5}
      />
    </instancedMesh>
  );
}

/**
 * Renders a maze (floor, walls, start/goal/player markers) inside a
 * React Three Fiber Canvas. Props are treated as read-only; no game
 * state is created or mutated here.
 */
export function MazeScene({
  grid,
  snapshot,
  labVisited = EMPTY_CELL_IDS,
  labPath = EMPTY_CELL_IDS,
  hidePlayer = false,
  nearExit = false,
  theme,
}: MazeSceneProps) {
  useStudioEnvironment();
  const floorTiles = useMemo(() => buildFloorTiles(grid), [grid]);
  const wallSegments = useMemo(() => buildWallSegments(grid), [grid]);

  const startCell = grid.cells.flat().find((cell) => cell.id === snapshot.startId);
  const goalCell = grid.cells.flat().find((cell) => cell.id === snapshot.goalId);
  const startWorld = startCell
    ? cellToWorld(grid, startCell.row, startCell.col)
    : null;
  const goalWorld = goalCell
    ? cellToWorld(grid, goalCell.row, goalCell.col)
    : null;
  const playerWorld = cellToWorld(
    grid,
    snapshot.playerPosition.row,
    snapshot.playerPosition.col,
  );
  const shadowExtent = Math.max(grid.width, grid.height) / 2 + 4;

  return (
    <>
      <color attach="background" args={[theme.background]} />
      {theme.fog && (
        <fog attach="fog" args={[theme.fog.color, theme.fog.near, theme.fog.far]} />
      )}
      <hemisphereLight
        color={theme.lighting.hemisphereSky}
        groundColor={theme.lighting.hemisphereGround}
        intensity={theme.lighting.hemisphereIntensity}
      />
      <ambientLight intensity={theme.lighting.ambientIntensity} />
      <directionalLight
        position={[shadowExtent, 12, shadowExtent * 0.8]}
        color={theme.lighting.directionalColor}
        intensity={theme.lighting.directionalIntensity}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-shadowExtent}
        shadow-camera-right={shadowExtent}
        shadow-camera-top={shadowExtent}
        shadow-camera-bottom={-shadowExtent}
        shadow-camera-near={1}
        shadow-camera-far={Math.max(50, (shadowExtent + 14) * 2)}
        shadow-bias={-0.0004}
      />
      <directionalLight
        position={[-shadowExtent * 0.7, 8, -shadowExtent * 0.6]}
        color={theme.lighting.fillColor}
        intensity={theme.lighting.fillIntensity}
      />

      {/* Base slab beneath the slightly inset floor tiles. */}
      <mesh position={[0, -FLOOR_TILE_HEIGHT / 2, 0]} receiveShadow>
        <boxGeometry args={[grid.width, FLOOR_TILE_HEIGHT, grid.height]} />
        <meshStandardMaterial
          color={theme.baseSlab.color}
          roughness={theme.baseSlab.roughness}
          metalness={theme.baseSlab.metalness}
          emissive={theme.baseSlab.emissive}
          emissiveIntensity={theme.baseSlab.emissiveIntensity}
          envMapIntensity={0.25}
        />
      </mesh>

      <InstancedBoxes
        boxes={floorTiles}
        color={theme.floor.color}
        alternateColor={theme.floorAlternate}
        roughness={theme.floor.roughness}
        metalness={theme.floor.metalness}
        emissive={theme.floor.emissive}
        emissiveIntensity={theme.floor.emissiveIntensity}
        envMapIntensity={0.3}
        receiveShadow
      />
      <AnimatedWallSegments segments={wallSegments} theme={theme} />
      <ThemeDecor grid={grid} theme={theme} />

      <LabOverlay
        grid={grid}
        cellIds={labVisited}
        color="#22d3ee"
        yOffset={0.008}
        idPrefix="lab-visited"
      />
      <LabOverlay
        grid={grid}
        cellIds={labPath}
        color="#facc15"
        yOffset={0.02}
        idPrefix="lab-path"
      />
      {startWorld && <StartMarker x={startWorld.x} z={startWorld.z} marker={theme.start} />}
      {goalWorld && (
        <GoalMarker
          x={goalWorld.x}
          z={goalWorld.z}
          goal={theme.goal}
          tall={hidePlayer}
          won={snapshot.status === 'won'}
          near={nearExit}
        />
      )}
      <PlayerMarker
        x={playerWorld.x}
        z={playerWorld.z}
        visible={!hidePlayer}
        theme={theme}
      />
    </>
  );
}

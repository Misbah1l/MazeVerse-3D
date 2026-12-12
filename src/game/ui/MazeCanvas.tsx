import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { Grid } from '../core/grid.js';
import type { MazeSnapshot } from '../engine/mazeEngine.js';
import { MazeScene } from '../scene/MazeScene.js';
import { CameraRig, type CameraMode } from '../scene/CameraRig.js';
import { getTheme, type ThemeId } from '../themes/themes.js';

interface MazeCanvasProps {
  grid: Grid;
  snapshot: MazeSnapshot;
  labVisited?: readonly number[];
  labPath?: readonly number[];
  cameraMode: CameraMode;
  /** Visual theme id; resolved to theme configuration data here. */
  themeId: ThemeId;
  /** True when within a few steps of the goal (faster beacon pulse). */
  nearExit?: boolean;
}

const CAMERA_FOV = 45;

/**
 * Responsive Canvas hosting the maze. CameraRig owns the camera each
 * frame (follow modes, overhead framing/transition); OrbitControls are
 * enabled by the rig only in overhead mode after its transition arrives.
 * Rendered after OrbitControls so rig updates win while it is active.
 */
export function MazeCanvas({
  grid,
  snapshot,
  labVisited,
  labPath,
  cameraMode,
  themeId,
  nearExit = false,
}: MazeCanvasProps) {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{
        position: [0, 8, 12],
        fov: CAMERA_FOV,
        near: 0.1,
        far: 200,
      }}
    >
      <MazeScene
        grid={grid}
        snapshot={snapshot}
        labVisited={labVisited}
        labPath={labPath}
        hidePlayer={cameraMode === 'first-person'}
        nearExit={nearExit}
        theme={getTheme(themeId)}
      />
      <OrbitControls
        makeDefault
        enableZoom
        enableRotate
        enablePan={false}
        target={[0, 0, 0]}
        maxPolarAngle={Math.PI * 0.495}
      />
      <CameraRig
        mode={cameraMode}
        grid={grid}
        playerRow={snapshot.playerPosition.row}
        playerCol={snapshot.playerPosition.col}
      />
    </Canvas>
  );
}

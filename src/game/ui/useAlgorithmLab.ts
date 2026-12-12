import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Grid } from '../core/grid.js';
import {
  solveAStar,
  solveBFS,
  solveDFS,
  type PathResult,
} from '../core/solve.js';

export type SolverAlgorithm = 'bfs' | 'dfs' | 'astar';

type SolverFunction = (
  grid: Grid,
  startId: number,
  goalId: number,
) => PathResult;

const SOLVERS: Readonly<Record<SolverAlgorithm, SolverFunction>> = {
  bfs: solveBFS,
  dfs: solveDFS,
  astar: solveAStar,
};

export type LabPhase = 'idle' | 'exploring' | 'revealing' | 'complete';

export interface AlgorithmLabState {
  algorithm: SolverAlgorithm;
  result: PathResult | null;
  step: number;
  totalSteps: number;
  visitedCells: readonly number[];
  pathCells: readonly number[];
  phase: LabPhase;
  isPlaying: boolean;
  isComplete: boolean;
  speedMs: number;
  canStart: boolean;
  selectAlgorithm: (algorithm: SolverAlgorithm) => void;
  start: () => void;
  play: () => void;
  pause: () => void;
  nextStep: () => void;
  previousStep: () => void;
  reset: () => void;
  setSpeedMs: (speedMs: number) => void;
}

const EMPTY_CELLS: readonly number[] = [];

/**
 * Owns Algorithm Lab playback state. The timeline is a single step index:
 * steps 1..visitedOrder.length reveal explored cells in solver order, and
 * any remaining steps reveal the discovered path cell by cell. Solvers are
 * the existing core functions; the grid is only ever read, never mutated.
 */
export function useAlgorithmLab(
  grid: Grid | null,
  startId: number | null,
  goalId: number | null,
): AlgorithmLabState {
  const [algorithm, setAlgorithm] = useState<SolverAlgorithm>('bfs');
  // A run is tagged with the grid/start/goal it was computed from; when the
  // maze changes the tag no longer matches and the run reads as absent.
  const [run, setRun] = useState<{
    result: PathResult;
    grid: Grid;
    startId: number;
    goalId: number;
  } | null>(null);
  const [step, setStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(300);

  const result =
    run && run.grid === grid && run.startId === startId && run.goalId === goalId
      ? run.result
      : null;

  const totalSteps = useMemo(() => {
    if (!result) return 0;
    return result.visitedOrder.length + (result.found ? result.path.length : 0);
  }, [result]);

  // Playback stops by derivation once the final step is reached.
  const playing = isPlaying && (!result || step < totalSteps);

  // Single playback interval; cleanup runs on pause, completion, speed or
  // algorithm changes, reset, and unmount, so timers can never stack up.
  useEffect(() => {
    if (!playing || !result || totalSteps === 0) return;
    const timerId = window.setInterval(() => {
      setStep((previous) => Math.min(previous + 1, totalSteps));
    }, speedMs);
    return () => {
      window.clearInterval(timerId);
    };
  }, [playing, result, totalSteps, speedMs]);

  const runSolver = useCallback((): PathResult | null => {
    if (!grid || startId === null || goalId === null) return null;
    try {
      return SOLVERS[algorithm](grid, startId, goalId);
    } catch {
      return null;
    }
  }, [grid, startId, goalId, algorithm]);

  const selectAlgorithm = useCallback((nextAlgorithm: SolverAlgorithm) => {
    setAlgorithm(nextAlgorithm);
    setRun(null);
    setStep(0);
    setIsPlaying(false);
  }, []);

  const start = useCallback(() => {
    if (!grid || startId === null || goalId === null) return;
    const nextResult = runSolver();
    if (!nextResult) return;
    setRun({ result: nextResult, grid, startId, goalId });
    setStep(0);
    setIsPlaying(true);
  }, [runSolver, grid, startId, goalId]);

  const play = useCallback(() => {
    if (result && step >= totalSteps) return;
    if (!result) {
      if (!grid || startId === null || goalId === null) return;
      const nextResult = runSolver();
      if (!nextResult) return;
      setRun({ result: nextResult, grid, startId, goalId });
      setStep(0);
    }
    setIsPlaying(true);
  }, [result, step, totalSteps, runSolver, grid, startId, goalId]);

  const pause = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const nextStep = useCallback(() => {
    setIsPlaying(false);
    setStep((previous) => Math.min(previous + 1, totalSteps));
  }, [totalSteps]);

  const previousStep = useCallback(() => {
    setIsPlaying(false);
    setStep((previous) => Math.max(previous - 1, 0));
  }, []);

  const reset = useCallback(() => {
    setIsPlaying(false);
    setStep(0);
  }, []);

  const visitedCells = useMemo<readonly number[]>(() => {
    if (!result) return EMPTY_CELLS;
    return result.visitedOrder.slice(
      0,
      Math.min(step, result.visitedOrder.length),
    );
  }, [result, step]);

  const pathCells = useMemo<readonly number[]>(() => {
    if (!result || !result.found) return EMPTY_CELLS;
    const revealed = step - result.visitedOrder.length;
    if (revealed <= 0) return EMPTY_CELLS;
    return result.path.slice(0, revealed);
  }, [result, step]);

  const phase: LabPhase = !result
    ? 'idle'
    : step >= totalSteps
      ? 'complete'
      : step > result.visitedOrder.length
        ? 'revealing'
        : 'exploring';

  return {
    algorithm,
    result,
    step,
    totalSteps,
    visitedCells,
    pathCells,
    phase,
    isPlaying: playing,
    isComplete: phase === 'complete',
    speedMs,
    canStart: grid !== null && startId !== null && goalId !== null,
    selectAlgorithm,
    start,
    play,
    pause,
    nextStep,
    previousStep,
    reset,
    setSpeedMs,
  };
}

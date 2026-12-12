import type {
  AlgorithmLabState,
  SolverAlgorithm,
} from './useAlgorithmLab.js';

const ALGORITHM_INFO: Readonly<
  Record<SolverAlgorithm, { name: string; description: string }>
> = {
  bfs: {
    name: 'Breadth-First Search (BFS)',
    description:
      'BFS expands cells level by level, in order of distance from the start, until it reaches the goal. In a perfect maze only one path exists, so BFS finds the same unique path as the other algorithms — the exploration order is what differs.',
  },
  dfs: {
    name: 'Depth-First Search (DFS)',
    description:
      'DFS dives along one corridor as far as it can, backtracking at dead ends. In a perfect maze only one path exists, so DFS finds the same unique path as the others — reached by a different exploration order.',
  },
  astar: {
    name: 'A* Search',
    description:
      'A* expands the most promising cell next, balancing steps taken against a Manhattan-distance estimate to the goal. In a perfect maze it finds the same unique path, typically expanding fewer cells than BFS.',
  },
};

const SPEED_OPTIONS: readonly { label: string; ms: number }[] = [
  { label: 'Slow', ms: 700 },
  { label: 'Normal', ms: 300 },
  { label: 'Fast', ms: 120 },
  { label: 'Turbo', ms: 35 },
];

function formatPhase(lab: AlgorithmLabState): string {
  switch (lab.phase) {
    case 'idle':
      return 'Not started';
    case 'exploring':
      return 'Exploring';
    case 'revealing':
      return 'Revealing path';
    case 'complete':
      return lab.result?.found ? 'Complete — path found' : 'Complete — no path';
  }
}

interface AlgorithmLabProps {
  lab: AlgorithmLabState;
}

/** Control/status panel for the Algorithm Lab solver visualization. */
export function AlgorithmLab({ lab }: AlgorithmLabProps) {
  const info = ALGORITHM_INFO[lab.algorithm];
  const hasResult = lab.result !== null;
  const atStart = lab.step <= 0;
  const atEnd = hasResult && lab.step >= lab.totalSteps;

  return (
    <section className="algo-lab" aria-label="Algorithm Lab">
      <div className="algo-lab-top">
        <h2>Algorithm Lab</h2>
        <label className="algo-field">
          <span>Algorithm</span>
          <select
            aria-label="Solver algorithm"
            value={lab.algorithm}
            onChange={(event) => {
              lab.selectAlgorithm(event.target.value as SolverAlgorithm);
            }}
          >
            <option value="bfs">BFS</option>
            <option value="dfs">DFS</option>
            <option value="astar">A*</option>
          </select>
        </label>
        <label className="algo-field">
          <span>Speed</span>
          <select
            aria-label="Playback speed"
            value={String(lab.speedMs)}
            onChange={(event) => {
              lab.setSpeedMs(Number(event.target.value));
            }}
          >
            {SPEED_OPTIONS.map((option) => (
              <option key={option.ms} value={String(option.ms)}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="algo-controls" role="group" aria-label="Playback controls">
        <button
          type="button"
          className="algo-btn"
          onClick={lab.start}
          disabled={!lab.canStart}
        >
          Start
        </button>
        <button
          type="button"
          className="algo-btn"
          onClick={lab.play}
          disabled={!lab.canStart || lab.isPlaying || atEnd}
        >
          Play
        </button>
        <button
          type="button"
          className="algo-btn"
          onClick={lab.pause}
          disabled={!lab.isPlaying}
        >
          Pause
        </button>
        <button
          type="button"
          className="algo-btn"
          aria-label="Previous step"
          onClick={lab.previousStep}
          disabled={!hasResult || atStart}
        >
          Prev
        </button>
        <button
          type="button"
          className="algo-btn"
          aria-label="Next step"
          onClick={lab.nextStep}
          disabled={!hasResult || atEnd}
        >
          Next
        </button>
        <button
          type="button"
          className="algo-btn"
          onClick={lab.reset}
          disabled={!hasResult}
        >
          Reset
        </button>
      </div>

      <dl className="algo-stats">
        <div>
          <dt>Algorithm</dt>
          <dd>{info.name}</dd>
        </div>
        <div>
          <dt>Status</dt>
          <dd>{formatPhase(lab)}</dd>
        </div>
        <div>
          <dt>Step</dt>
          <dd>{hasResult ? `${lab.step} / ${lab.totalSteps}` : '—'}</dd>
        </div>
        <div>
          <dt>Visited cells</dt>
          <dd>
            {lab.result
              ? `${lab.visitedCells.length} / ${lab.result.visitedCount}`
              : '—'}
          </dd>
        </div>
        <div>
          <dt>Path length</dt>
          <dd>
            {!lab.result
              ? '—'
              : lab.result.found
                ? `${lab.result.path.length} cells · ${lab.result.path.length - 1} moves`
                : 'No path'}
          </dd>
        </div>
        <div>
          <dt>Legend</dt>
          <dd className="algo-legend">
            <span>
              <i className="legend-dot legend-visited" /> Visited
            </span>
            <span>
              <i className="legend-dot legend-path" /> Path
            </span>
          </dd>
        </div>
      </dl>

      <p className="algo-desc">{info.description}</p>
    </section>
  );
}

import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Dices,
  Gamepad2,
  Grid3x3,
  Minus,
  Play,
  Plus,
  RefreshCw,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import type { MazeAlgorithm, MazeConfig } from '../engine/mazeEngine.js';
import {
  DEFAULT_FREE_PLAY_DIMENSION,
  FREE_PLAY_PRESETS,
  MAX_FREE_PLAY_DIMENSION,
  MIN_FREE_PLAY_DIMENSION,
  MAX_SEED,
  MIN_SEED,
  algorithmLabel,
  clampDimension,
  defaultFreePlaySettings,
  freePlayMazeConfig,
  freePlaySettingsFromInput,
  generateRandomSeed,
  validateFreePlayInput,
  type FreePlaySettings,
  type SeedMode,
} from '../freePlay/freePlayConfig.js';
import { THEMES, getTheme, type ThemeId } from '../themes/themes.js';

interface FreePlaySetupProps {
  /** Previously used settings, restored when returning to setup. */
  initialSettings?: FreePlaySettings;
  onStart: (settings: FreePlaySettings, config: MazeConfig) => void;
  onBack: () => void;
}

const ALGORITHM_OPTIONS: readonly {
  value: MazeAlgorithm;
  title: string;
  description: string;
  icon: LucideIcon;
}[] = [
  {
    value: 'dfs',
    title: 'Randomized DFS',
    description: 'Winding passages and long, twisting corridors.',
    icon: Sparkles,
  },
  {
    value: 'prim',
    title: 'Randomized Prim',
    description: 'Broad, branching networks grown from a frontier.',
    icon: Grid3x3,
  },
];

function steppedValue(text: string, delta: number): string {
  const parsed = Number.parseInt(text.trim(), 10);
  if (!Number.isFinite(parsed)) {
    return String(DEFAULT_FREE_PLAY_DIMENSION);
  }
  return String(clampDimension(parsed + delta));
}

/** Free Play configuration screen: size, generator, seed, and a summary. */
export function FreePlaySetup({ initialSettings, onStart, onBack }: FreePlaySetupProps) {
  const [initial] = useState<FreePlaySettings>(
    () => initialSettings ?? defaultFreePlaySettings(),
  );
  const [rowsText, setRowsText] = useState(String(initial.rows));
  const [colsText, setColsText] = useState(String(initial.cols));
  const [algorithm, setAlgorithm] = useState<MazeAlgorithm>(initial.algorithm);
  const [seedMode, setSeedMode] = useState<SeedMode>(initial.seedMode);
  const [randomSeed, setRandomSeed] = useState(initial.randomSeed);
  const [customSeedText, setCustomSeedText] = useState(initial.customSeedText);
  const [themeId, setThemeId] = useState<ThemeId>(initial.themeId);

  const validation = useMemo(
    () =>
      validateFreePlayInput({
        rowsText,
        colsText,
        algorithm,
        seedMode,
        randomSeed,
        customSeedText,
        themeId,
      }),
    [rowsText, colsText, algorithm, seedMode, randomSeed, customSeedText, themeId],
  );

  const { rows, cols, seed } = validation;
  const cellCount = rows !== null && cols !== null ? rows * cols : null;

  const handleStart = () => {
    if (!validation.isValid || rows === null || cols === null || seed === null) {
      return;
    }
    const settings = freePlaySettingsFromInput(
      { rowsText, colsText, algorithm, seedMode, randomSeed, customSeedText, themeId },
      validation,
    );
    if (!settings) return;
    onStart(settings, freePlayMazeConfig(rows, cols, algorithm, seed));
  };

  const applyPreset = (presetRows: number, presetCols: number) => {
    setRowsText(String(presetRows));
    setColsText(String(presetCols));
  };

  const previewAspect =
    rows !== null && cols !== null ? `${cols} / ${rows}` : '1 / 1';
  const previewBackgroundSize =
    rows !== null && cols !== null
      ? `${100 / cols}% ${100 / rows}%`
      : '10% 10%';

  return (
    <main className="setup-screen" aria-label="Free Play setup">
      <div className="setup-head">
        <button type="button" className="ghost-btn" onClick={onBack}>
          <ArrowLeft size={16} aria-hidden="true" /> Main Menu
        </button>
        <div className="setup-title">
          <span className="setup-kicker">
            <Gamepad2 size={14} aria-hidden="true" /> Free Play
          </span>
          <h1>Design your maze</h1>
          <p>
            Shape the labyrinth, choose how it grows, and set its seed — then
            step inside. The same settings always grow the same maze.
          </p>
        </div>
      </div>

      <div className="setup-layout">
        <section className="setup-card" aria-label="Maze configuration">
          <div className="setup-section">
            <h2 className="setup-section-title">Maze size</h2>
            <div className="preset-row" role="group" aria-label="Preset sizes">
              {FREE_PLAY_PRESETS.map((preset) => {
                const active = rows === preset.rows && cols === preset.cols;
                return (
                  <button
                    key={preset.name}
                    type="button"
                    className={`preset-btn${active ? ' preset-btn-active' : ''}`}
                    aria-pressed={active}
                    aria-label={`${preset.name} preset, ${preset.rows} by ${preset.cols}`}
                    onClick={() => applyPreset(preset.rows, preset.cols)}
                  >
                    <span className="preset-name">{preset.name}</span>
                    <span className="preset-size">
                      {preset.rows} × {preset.cols}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="dimension-fields">
              <div className="dimension-field">
                <label htmlFor="fp-rows">Rows</label>
                <div className="stepper">
                  <button
                    type="button"
                    className="stepper-btn"
                    aria-label="Decrease rows"
                    disabled={rows !== null && rows <= MIN_FREE_PLAY_DIMENSION}
                    onClick={() => setRowsText(steppedValue(rowsText, -1))}
                  >
                    <Minus size={16} aria-hidden="true" />
                  </button>
                  <input
                    id="fp-rows"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    value={rowsText}
                    aria-invalid={validation.rowsError !== null}
                    aria-describedby={validation.rowsError ? 'fp-rows-error' : 'fp-rows-hint'}
                    onChange={(event) => setRowsText(event.target.value)}
                  />
                  <button
                    type="button"
                    className="stepper-btn"
                    aria-label="Increase rows"
                    disabled={rows !== null && rows >= MAX_FREE_PLAY_DIMENSION}
                    onClick={() => setRowsText(steppedValue(rowsText, 1))}
                  >
                    <Plus size={16} aria-hidden="true" />
                  </button>
                </div>
                {validation.rowsError ? (
                  <p className="field-error" id="fp-rows-error" role="alert">
                    {validation.rowsError}
                  </p>
                ) : (
                  <p className="field-hint" id="fp-rows-hint">
                    {MIN_FREE_PLAY_DIMENSION}–{MAX_FREE_PLAY_DIMENSION} rows
                  </p>
                )}
              </div>

              <div className="dimension-field">
                <label htmlFor="fp-cols">Columns</label>
                <div className="stepper">
                  <button
                    type="button"
                    className="stepper-btn"
                    aria-label="Decrease columns"
                    disabled={cols !== null && cols <= MIN_FREE_PLAY_DIMENSION}
                    onClick={() => setColsText(steppedValue(colsText, -1))}
                  >
                    <Minus size={16} aria-hidden="true" />
                  </button>
                  <input
                    id="fp-cols"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    value={colsText}
                    aria-invalid={validation.colsError !== null}
                    aria-describedby={validation.colsError ? 'fp-cols-error' : 'fp-cols-hint'}
                    onChange={(event) => setColsText(event.target.value)}
                  />
                  <button
                    type="button"
                    className="stepper-btn"
                    aria-label="Increase columns"
                    disabled={cols !== null && cols >= MAX_FREE_PLAY_DIMENSION}
                    onClick={() => setColsText(steppedValue(colsText, 1))}
                  >
                    <Plus size={16} aria-hidden="true" />
                  </button>
                </div>
                {validation.colsError ? (
                  <p className="field-error" id="fp-cols-error" role="alert">
                    {validation.colsError}
                  </p>
                ) : (
                  <p className="field-hint" id="fp-cols-hint">
                    {MIN_FREE_PLAY_DIMENSION}–{MAX_FREE_PLAY_DIMENSION} columns
                  </p>
                )}
              </div>

              <div className="dimension-readout" aria-live="polite">
                <span className="dimension-readout-size">
                  {rows !== null && cols !== null ? `${rows} × ${cols}` : '— × —'}
                </span>
                <span className="dimension-readout-cells">
                  {cellCount !== null ? `${cellCount} cells` : 'invalid size'}
                </span>
              </div>
            </div>
          </div>

          <div className="setup-section">
            <h2 className="setup-section-title">Generation algorithm</h2>
            <div className="algorithm-options" role="radiogroup" aria-label="Generation algorithm">
              {ALGORITHM_OPTIONS.map((option) => {
                const Icon = option.icon;
                const selected = algorithm === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    className={`algorithm-option${selected ? ' algorithm-option-selected' : ''}`}
                    onClick={() => setAlgorithm(option.value)}
                  >
                    <span className="algorithm-option-icon" aria-hidden="true">
                      <Icon size={20} strokeWidth={1.9} />
                    </span>
                    <span className="algorithm-option-text">
                      <span className="algorithm-option-title">{option.title}</span>
                      <span className="algorithm-option-desc">{option.description}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="setup-section">
            <h2 className="setup-section-title">Visual theme</h2>
            <div className="theme-cards" role="radiogroup" aria-label="Visual theme">
              {THEMES.map((theme) => {
                const selected = theme.id === themeId;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    className={`theme-card${selected ? ' theme-card-selected' : ''}`}
                    onClick={() => setThemeId(theme.id)}
                  >
                    <span
                      className="theme-card-preview"
                      aria-hidden="true"
                      style={{
                        backgroundImage: `linear-gradient(135deg, ${theme.preview.stops[0]} 0%, ${theme.preview.stops[1]} 55%, ${theme.preview.stops[2]} 100%)`,
                      }}
                    >
                      <span className="theme-card-preview-blocks" />
                    </span>
                    <span className="theme-card-text">
                      <span className="theme-card-name">{theme.name}</span>
                      <span className="theme-card-desc">{theme.description}</span>
                    </span>
                    {selected && (
                      <span className="theme-card-check" aria-hidden="true">
                        <Check size={14} strokeWidth={3} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="setup-section">
            <h2 className="setup-section-title">Seed</h2>
            <div className="seed-mode-row" role="group" aria-label="Seed mode">
              <button
                type="button"
                className={`seed-mode-btn${seedMode === 'random' ? ' seed-mode-btn-active' : ''}`}
                aria-pressed={seedMode === 'random'}
                onClick={() => setSeedMode('random')}
              >
                <Dices size={15} aria-hidden="true" /> Random seed
              </button>
              <button
                type="button"
                className={`seed-mode-btn${seedMode === 'custom' ? ' seed-mode-btn-active' : ''}`}
                aria-pressed={seedMode === 'custom'}
                onClick={() => setSeedMode('custom')}
              >
                Custom seed
              </button>
            </div>

            {seedMode === 'random' ? (
              <div className="seed-panel">
                <div className="seed-active">
                  <span className="seed-active-label">Active seed</span>
                  <span className="seed-value">{randomSeed}</span>
                </div>
                <button
                  type="button"
                  className="seed-reroll-btn"
                  onClick={() => setRandomSeed(generateRandomSeed())}
                >
                  <RefreshCw size={15} aria-hidden="true" /> New seed
                </button>
                <p className="field-hint">
                  Note this seed to replay the exact same maze later.
                </p>
              </div>
            ) : (
              <div className="seed-panel">
                <label htmlFor="fp-seed">Custom seed</label>
                <input
                  id="fp-seed"
                  className="seed-input"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  value={customSeedText}
                  placeholder="e.g. 42"
                  aria-invalid={validation.seedError !== null}
                  aria-describedby={validation.seedError ? 'fp-seed-error' : 'fp-seed-hint'}
                  onChange={(event) => setCustomSeedText(event.target.value)}
                />
                {validation.seedError ? (
                  <p className="field-error" id="fp-seed-error" role="alert">
                    {validation.seedError}
                  </p>
                ) : (
                  <p className="field-hint" id="fp-seed-hint">
                    Whole number from {MIN_SEED} to {MAX_SEED}. The same size,
                    algorithm, and seed always grow the same maze.
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="setup-actions">
            <button type="button" className="setup-back-btn" onClick={onBack}>
              <ArrowLeft size={16} aria-hidden="true" /> Back to Main Menu
            </button>
            <button
              type="button"
              className="setup-start-btn"
              disabled={!validation.isValid}
              onClick={handleStart}
            >
              <Play size={17} aria-hidden="true" /> Start Game
            </button>
          </div>
        </section>

        <aside className="setup-summary" aria-label="Configuration summary">
          <h2 className="setup-summary-title">Your maze</h2>
          <div
            className="setup-preview-visual"
            style={{ aspectRatio: previewAspect, backgroundSize: previewBackgroundSize }}
            aria-hidden="true"
          />
          <dl className="setup-summary-list">
            <div>
              <dt>Size</dt>
              <dd>{rows !== null && cols !== null ? `${rows} × ${cols}` : '—'}</dd>
            </div>
            <div>
              <dt>Cells</dt>
              <dd>{cellCount !== null ? cellCount : '—'}</dd>
            </div>
            <div>
              <dt>Algorithm</dt>
              <dd>{algorithmLabel(algorithm)}</dd>
            </div>
            <div>
              <dt>Seed</dt>
              <dd>{seed !== null ? seed : '—'}</dd>
            </div>
            <div>
              <dt>Theme</dt>
              <dd>{getTheme(themeId).name}</dd>
            </div>
          </dl>
          <p className="setup-summary-note">
            Top-left is the start, bottom-right is the golden goal. Wall
            shifting, all three cameras, and the Algorithm Lab stay available
            in play.
          </p>
        </aside>
      </div>
    </main>
  );
}

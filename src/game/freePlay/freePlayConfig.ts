import type { MazeAlgorithm, MazeConfig } from '../engine/mazeEngine.js';
import { DEFAULT_THEME_ID, type ThemeId } from '../themes/themes.js';

export const MIN_FREE_PLAY_DIMENSION = 2;
export const MAX_FREE_PLAY_DIMENSION = 30;
export const DEFAULT_FREE_PLAY_DIMENSION = 10;

export const MIN_SEED = 0;
export const MAX_SEED = 999_999_999;

export interface FreePlayPreset {
  name: string;
  rows: number;
  cols: number;
}

export const FREE_PLAY_PRESETS: readonly FreePlayPreset[] = [
  { name: 'Small', rows: 5, cols: 5 },
  { name: 'Medium', rows: 10, cols: 10 },
  { name: 'Large', rows: 16, cols: 16 },
  { name: 'Expert', rows: 24, cols: 24 },
];

export type SeedMode = 'random' | 'custom';

export interface FreePlaySettings {
  rows: number;
  cols: number;
  algorithm: MazeAlgorithm;
  seedMode: SeedMode;
  /** Active seed in random mode; retained when switching to custom. */
  randomSeed: number;
  /** Raw custom-seed text, kept verbatim so invalid input can be shown. */
  customSeedText: string;
  /** Cosmetic visual theme; never affects the generated maze. */
  themeId: ThemeId;
}

export interface FreePlayValidation {
  rowsError: string | null;
  colsError: string | null;
  seedError: string | null;
  /** Validated numeric rows, or null when the row input is invalid. */
  rows: number | null;
  /** Validated numeric columns, or null when the column input is invalid. */
  cols: number | null;
  /** Active seed, or null when the custom seed input is invalid. */
  seed: number | null;
  isValid: boolean;
}

export interface FreePlayInput {
  rowsText: string;
  colsText: string;
  algorithm: MazeAlgorithm;
  seedMode: SeedMode;
  randomSeed: number;
  customSeedText: string;
  themeId: ThemeId;
}

type ParseResult =
  | { ok: true; value: number }
  | { ok: false; error: string };

const INTEGER_PATTERN = /^-?\d+$/;
const SEED_PATTERN = /^\d+$/;

/** Generates a fresh random seed within the supported seed range. */
export function generateRandomSeed(): number {
  const cryptoObject = globalThis.crypto;
  if (cryptoObject && typeof cryptoObject.getRandomValues === 'function') {
    const values = new Uint32Array(1);
    cryptoObject.getRandomValues(values);
    const raw = values[0] as number;
    return raw % (MAX_SEED + 1);
  }
  return Math.floor(Math.random() * (MAX_SEED + 1));
}

/** Default setup state: 10×10, Randomized DFS, freshly generated seed. */
export function defaultFreePlaySettings(): FreePlaySettings {
  return {
    rows: DEFAULT_FREE_PLAY_DIMENSION,
    cols: DEFAULT_FREE_PLAY_DIMENSION,
    algorithm: 'dfs',
    seedMode: 'random',
    randomSeed: generateRandomSeed(),
    customSeedText: '42',
    themeId: DEFAULT_THEME_ID,
  };
}

/**
 * Parses a dimension field. Empty, decimal, non-numeric, and out-of-range
 * values are rejected; only whole numbers in [2, 30] pass.
 */
export function parseDimension(raw: string, label: 'Rows' | 'Columns'): ParseResult {
  const text = raw.trim();
  if (text === '') {
    return { ok: false, error: `${label} are required.` };
  }
  if (!INTEGER_PATTERN.test(text)) {
    return {
      ok: false,
      error: `${label} must be a whole number between ${MIN_FREE_PLAY_DIMENSION} and ${MAX_FREE_PLAY_DIMENSION}.`,
    };
  }
  const value = Number.parseInt(text, 10);
  if (
    !Number.isSafeInteger(value) ||
    value < MIN_FREE_PLAY_DIMENSION ||
    value > MAX_FREE_PLAY_DIMENSION
  ) {
    return {
      ok: false,
      error: `${label} must be a whole number between ${MIN_FREE_PLAY_DIMENSION} and ${MAX_FREE_PLAY_DIMENSION}.`,
    };
  }
  return { ok: true, value };
}

/** Parses a custom seed: a whole number from 0 to 999999999. */
export function parseSeed(raw: string): ParseResult {
  const text = raw.trim();
  if (text === '') {
    return { ok: false, error: 'Seed is required.' };
  }
  if (!SEED_PATTERN.test(text)) {
    return {
      ok: false,
      error: `Seed must be a whole number from ${MIN_SEED} to ${MAX_SEED}.`,
    };
  }
  const value = Number.parseInt(text, 10);
  if (!Number.isSafeInteger(value) || value < MIN_SEED || value > MAX_SEED) {
    return {
      ok: false,
      error: `Seed must be a whole number from ${MIN_SEED} to ${MAX_SEED}.`,
    };
  }
  return { ok: true, value };
}

/** Clamps a dimension into the supported range (used by steppers). */
export function clampDimension(value: number): number {
  return Math.min(
    MAX_FREE_PLAY_DIMENSION,
    Math.max(MIN_FREE_PLAY_DIMENSION, Math.round(value)),
  );
}

/** Validates raw setup-form input without touching any maze/engine state. */
export function validateFreePlayInput(input: FreePlayInput): FreePlayValidation {
  const rowsResult = parseDimension(input.rowsText, 'Rows');
  const colsResult = parseDimension(input.colsText, 'Columns');
  const seedResult =
    input.seedMode === 'random'
      ? ({ ok: true, value: input.randomSeed } as const)
      : parseSeed(input.customSeedText);

  const rows = rowsResult.ok ? rowsResult.value : null;
  const cols = colsResult.ok ? colsResult.value : null;
  const seed = seedResult.ok ? seedResult.value : null;

  return {
    rowsError: rowsResult.ok ? null : rowsResult.error,
    colsError: colsResult.ok ? null : colsResult.error,
    seedError: seedResult.ok ? null : seedResult.error,
    rows,
    cols,
    seed,
    isValid: rows !== null && cols !== null && seed !== null,
  };
}

/** Builds the engine config for validated Free Play settings. */
export function freePlayMazeConfig(
  rows: number,
  cols: number,
  algorithm: MazeAlgorithm,
  seed: number,
): MazeConfig {
  return {
    width: cols,
    height: rows,
    algorithm,
    seed,
    startId: 0,
    goalId: rows * cols - 1,
  };
}

export function freePlaySettingsFromInput(
  input: FreePlayInput,
  validation: FreePlayValidation,
): FreePlaySettings | null {
  if (!validation.isValid || validation.rows === null || validation.cols === null) {
    return null;
  }
  return {
    rows: validation.rows,
    cols: validation.cols,
    algorithm: input.algorithm,
    seedMode: input.seedMode,
    randomSeed: input.randomSeed,
    customSeedText: input.customSeedText,
    themeId: input.themeId,
  };
}

export function algorithmLabel(algorithm: MazeAlgorithm): string {
  return algorithm === 'dfs' ? 'Randomized DFS' : 'Randomized Prim';
}

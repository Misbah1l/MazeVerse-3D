import { CAMPAIGN_LEVELS } from './campaignLevels.js';

export const CAMPAIGN_STORAGE_KEY = 'mazeverse-3d:campaign:v1';

const STORAGE_VERSION = 1;

const VALID_LEVEL_IDS: ReadonlySet<number> = new Set(
  CAMPAIGN_LEVELS.map((level) => level.id),
);

/**
 * Filters an untrusted value down to valid, unique, sorted level ids.
 * Anything else (non-integers, out-of-range ids, duplicates) is dropped.
 */
export function sanitizeCompletedLevels(value: unknown): number[] {
  if (!Array.isArray(value)) return [];
  const valid = new Set<number>();
  for (const entry of value) {
    if (typeof entry === 'number' && Number.isInteger(entry) && VALID_LEVEL_IDS.has(entry)) {
      valid.add(entry);
    }
  }
  return [...valid].sort((a, b) => a - b);
}

/**
 * Parses persisted campaign progress. Missing, malformed, wrong-version or
 * otherwise untrusted data safely yields an empty completion set.
 */
export function parseCampaignProgress(raw: string | null): number[] {
  if (!raw) return [];
  try {
    const data: unknown = JSON.parse(raw);
    if (typeof data !== 'object' || data === null) return [];
    const record = data as Record<string, unknown>;
    if (record.version !== STORAGE_VERSION) return [];
    return sanitizeCompletedLevels(record.completed);
  } catch {
    return [];
  }
}

export function serializeCampaignProgress(completed: readonly number[]): string {
  return JSON.stringify({
    version: STORAGE_VERSION,
    completed: sanitizeCompletedLevels([...completed]),
  });
}

/** Loads persisted progress; storage failures degrade to a fresh start. */
export function loadCampaignProgress(): number[] {
  try {
    const storage = (globalThis as { localStorage?: Storage }).localStorage;
    if (!storage) return [];
    return parseCampaignProgress(storage.getItem(CAMPAIGN_STORAGE_KEY));
  } catch {
    return [];
  }
}

/** Persists progress on a best-effort basis (unavailable storage is ignored). */
export function saveCampaignProgress(completed: readonly number[]): void {
  try {
    const storage = (globalThis as { localStorage?: Storage }).localStorage;
    if (!storage) return;
    storage.setItem(CAMPAIGN_STORAGE_KEY, serializeCampaignProgress(completed));
  } catch {
    // Private mode / quota / disabled storage: progress simply won't persist.
  }
}

/** Level 1 is always available; later levels unlock when the previous one is completed. */
export function isLevelUnlocked(levelId: number, completed: readonly number[]): boolean {
  return levelId <= 1 || completed.includes(levelId - 1);
}

/** A level can be played when unlocked, or when already completed (replay). */
export function canPlayLevel(levelId: number, completed: readonly number[]): boolean {
  return isLevelUnlocked(levelId, completed) || completed.includes(levelId);
}

/**
 * Returns a new sorted completion list including `levelId`, or the original
 * list unchanged (same reference) when the level was already completed —
 * making duplicate completion updates a safe no-op.
 */
export function addCompletedLevel(
  completed: readonly number[],
  levelId: number,
): number[] {
  if (!VALID_LEVEL_IDS.has(levelId) || completed.includes(levelId)) {
    return completed as number[];
  }
  return [...completed, levelId].sort((a, b) => a - b);
}

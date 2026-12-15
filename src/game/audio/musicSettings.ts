export const MUSIC_STORAGE_KEY = 'mazeverse-3d:music:v1';

const STORAGE_VERSION = 1;

export interface MusicSettings {
  enabled: boolean;
  volume: number;
}

export const DEFAULT_MUSIC_SETTINGS: MusicSettings = {
  enabled: true,
  volume: 0.6,
};

function sanitizeVolume(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return DEFAULT_MUSIC_SETTINGS.volume;
  }
  return Math.min(1, Math.max(0, value));
}

/**
 * Parses persisted music settings. Missing, malformed, wrong-version or
 * otherwise untrusted data safely yields the defaults (music on, moderate
 * volume) — matching the forgiving campaign-progress loader.
 */
export function parseMusicSettings(raw: string | null): MusicSettings {
  if (!raw) return { ...DEFAULT_MUSIC_SETTINGS };
  try {
    const data: unknown = JSON.parse(raw);
    if (typeof data !== 'object' || data === null) {
      return { ...DEFAULT_MUSIC_SETTINGS };
    }
    const record = data as Record<string, unknown>;
    if (record.version !== STORAGE_VERSION) {
      return { ...DEFAULT_MUSIC_SETTINGS };
    }
    return {
      enabled:
        typeof record.enabled === 'boolean'
          ? record.enabled
          : DEFAULT_MUSIC_SETTINGS.enabled,
      volume: sanitizeVolume(record.volume),
    };
  } catch {
    return { ...DEFAULT_MUSIC_SETTINGS };
  }
}

export function serializeMusicSettings(settings: MusicSettings): string {
  return JSON.stringify({
    version: STORAGE_VERSION,
    enabled: settings.enabled,
    volume: sanitizeVolume(settings.volume),
  });
}

/** Loads persisted music settings; storage failures degrade to defaults. */
export function loadMusicSettings(): MusicSettings {
  try {
    const storage = (globalThis as { localStorage?: Storage }).localStorage;
    if (!storage) return { ...DEFAULT_MUSIC_SETTINGS };
    return parseMusicSettings(storage.getItem(MUSIC_STORAGE_KEY));
  } catch {
    return { ...DEFAULT_MUSIC_SETTINGS };
  }
}

/** Persists music settings on a best-effort basis (failures are ignored). */
export function saveMusicSettings(settings: MusicSettings): void {
  try {
    const storage = (globalThis as { localStorage?: Storage }).localStorage;
    if (!storage) return;
    storage.setItem(MUSIC_STORAGE_KEY, serializeMusicSettings(settings));
  } catch {
    // Private mode / quota / disabled storage: preference simply won't persist.
  }
}

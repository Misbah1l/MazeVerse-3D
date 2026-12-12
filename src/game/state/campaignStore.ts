import { create } from 'zustand';
import {
  addCompletedLevel,
  loadCampaignProgress,
  saveCampaignProgress,
} from '../campaign/campaignProgress.js';

export interface CampaignState {
  /** Sorted ids of completed campaign levels (persisted). */
  completed: number[];
  hydrated: boolean;
  /** Loads persisted progress once; later calls are no-ops. */
  hydrate: () => void;
  /**
   * Records completion of a level and unlocks the next one. Idempotent:
   * completing an already-completed level changes nothing and writes
   * nothing, so duplicate win signals cannot corrupt progression.
   */
  completeLevel: (levelId: number) => void;
}

// Campaign progress lives apart from the transient maze/game store: only
// completed levels are kept here (and persisted); an unfinished run's
// position, moves and maze are never stored.
export const useCampaignStore = create<CampaignState>()((set, get) => ({
  completed: [],
  hydrated: false,

  hydrate: () => {
    if (get().hydrated) return;
    set({ completed: loadCampaignProgress(), hydrated: true });
  },

  completeLevel: (levelId) => {
    const current = get().completed;
    const next = addCompletedLevel(current, levelId);
    if (next === current) return;
    saveCampaignProgress(next);
    set({ completed: next });
  },
}));

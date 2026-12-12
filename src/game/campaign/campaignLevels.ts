import type { MazeAlgorithm, MazeConfig } from '../engine/mazeEngine.js';

/** A single campaign level definition (immutable game content). */
export interface CampaignLevel {
  /** 1-based level id; also its position in progression order. */
  id: number;
  name: string;
  width: number;
  height: number;
  /** Deterministic maze seed: the same level always generates the same maze. */
  seed: number;
  algorithm: MazeAlgorithm;
  description: string;
}

/** The eight campaign levels, in progression order. */
export const CAMPAIGN_LEVELS: readonly CampaignLevel[] = [
  {
    id: 1,
    name: 'Sprouting Halls',
    width: 5,
    height: 5,
    seed: 10101,
    algorithm: 'dfs',
    description: 'A gentle first descent. Learn the turns and reach the golden goal.',
  },
  {
    id: 2,
    name: 'Whispering Pines',
    width: 7,
    height: 7,
    seed: 20202,
    algorithm: 'prim',
    description: 'The passages lengthen. Trust the corridors, not your instincts.',
  },
  {
    id: 3,
    name: 'Echoing Corridors',
    width: 9,
    height: 9,
    seed: 30303,
    algorithm: 'dfs',
    description: 'Every fork sounds the same. Chart a path and commit to it.',
  },
  {
    id: 4,
    name: 'Twisting Hollow',
    width: 11,
    height: 11,
    seed: 40404,
    algorithm: 'prim',
    description: 'The hollow folds back on itself. Watch for the way through.',
  },
  {
    id: 5,
    name: 'Ember Passages',
    width: 13,
    height: 13,
    seed: 50505,
    algorithm: 'dfs',
    description: 'Warm stone, longer shadows. The goal hides deeper now.',
  },
  {
    id: 6,
    name: 'Sapphire Labyrinth',
    width: 15,
    height: 15,
    seed: 60606,
    algorithm: 'prim',
    description: 'A jewel-toned maze of false hopes and narrow escapes.',
  },
  {
    id: 7,
    name: 'Twilight Spiral',
    width: 18,
    height: 18,
    seed: 70707,
    algorithm: 'dfs',
    description: 'Nearly there. The spiral tightens around the heart of the maze.',
  },
  {
    id: 8,
    name: 'The Grand Maze',
    width: 21,
    height: 21,
    seed: 80808,
    algorithm: 'prim',
    description: 'The final labyrinth. Every turn matters — reach the goal.',
  },
];

export const TOTAL_CAMPAIGN_LEVELS = CAMPAIGN_LEVELS.length;

export function getCampaignLevel(id: number): CampaignLevel | undefined {
  return CAMPAIGN_LEVELS.find((level) => level.id === id);
}

/** Builds the engine config for a campaign level (start top-left, goal bottom-right). */
export function campaignLevelConfig(level: CampaignLevel): MazeConfig {
  return {
    width: level.width,
    height: level.height,
    algorithm: level.algorithm,
    seed: level.seed,
    startId: 0,
    goalId: level.width * level.height - 1,
  };
}

/**
 * Visual theme definitions for MazeVerse 3D.
 *
 * This module is pure configuration data: it describes how a theme looks
 * (materials, lighting, fog, markers, wall trim, environmental decor, and
 * the preview swatches used by selectors) without containing any rendering
 * code. The scene components consume the resolved {@link MazeTheme} object,
 * so adding or tuning a theme never requires touching gameplay, generation,
 * or the camera rig. Theme choice is cosmetic only — it never affects maze
 * topology, positions, or scores.
 *
 * Theme identities (Neon Cyber, Aurora, Light) follow the visual character
 * of the reference designs: deep-space navy with cyan neon trim, indigo
 * violet with pink trim, and a bright pale hologram look. All materials and
 * scene code here are MazeVerse's own.
 */

export type ThemeId = 'neon-cyber' | 'aurora' | 'light';

/** Theme applied by default when no theme has been selected yet. */
export const DEFAULT_THEME_ID: ThemeId = 'neon-cyber';

export interface SurfaceMaterial {
  color: string;
  roughness: number;
  metalness: number;
  emissive: string;
  emissiveIntensity: number;
}

export interface MarkerStyle {
  color: string;
  roughness: number;
  metalness: number;
  emissive: string;
  emissiveIntensity: number;
}

export type DecorKind = 'crystal' | 'pillar' | 'shrub';

export interface DecorStyle {
  kind: DecorKind;
  color: string;
  roughness: number;
  metalness: number;
  emissive: string;
  emissiveIntensity: number;
}

export interface LightingStyle {
  hemisphereSky: string;
  hemisphereGround: string;
  hemisphereIntensity: number;
  ambientIntensity: number;
  directionalColor: string;
  directionalIntensity: number;
  fillColor: string;
  fillIntensity: number;
}

export interface FogStyle {
  color: string;
  near: number;
  far: number;
}

export interface ThemePreview {
  /** Gradient stops for selector swatches/cards, darkest to brightest. */
  stops: readonly [string, string, string];
}

export interface MazeTheme {
  id: ThemeId;
  name: string;
  description: string;
  preview: ThemePreview;
  background: string;
  fog: FogStyle | null;
  baseSlab: SurfaceMaterial;
  floor: SurfaceMaterial;
  /** Checkerboard alternate floor-tile color (adds woven/stone patterning). */
  floorAlternate: string;
  wall: SurfaceMaterial;
  /** Bright neon strip running along the top of every wall. */
  wallTrim: string;
  /** Per-wall lightness variation strength (0 disables). */
  wallVariation: number;
  lighting: LightingStyle;
  start: MarkerStyle;
  goal: MarkerStyle;
  player: MarkerStyle;
  decor: DecorStyle;
  /** Relative decor density multiplier (0 = no decor, 1 = baseline). */
  decorDensity: number;
}

export const THEMES: readonly MazeTheme[] = [
  {
    id: 'neon-cyber',
    name: 'Neon Cyber',
    description: 'Deep-space navy maze traced by a cyan neon line along every wall top.',
    preview: { stops: ['#050814', '#2a3654', '#22d3ee'] },
    background: '#050814',
    fog: { color: '#050814', near: 45, far: 130 },
    baseSlab: { color: '#05070f', roughness: 0.95, metalness: 0.05, emissive: '#000000', emissiveIntensity: 0 },
    floor: { color: '#090d18', roughness: 0.6, metalness: 0.3, emissive: '#000000', emissiveIntensity: 0 },
    floorAlternate: '#0e1626',
    wall: { color: '#2a3654', roughness: 0.35, metalness: 0.35, emissive: '#000000', emissiveIntensity: 0 },
    wallTrim: '#22d3ee',
    wallVariation: 0.02,
    lighting: {
      hemisphereSky: '#38bdf8',
      hemisphereGround: '#030712',
      hemisphereIntensity: 0.35,
      ambientIntensity: 0.18,
      directionalColor: '#e0f2fe',
      directionalIntensity: 2.0,
      fillColor: '#22d3ee',
      fillIntensity: 0.48,
    },
    start: { color: '#22d3ee', roughness: 0.4, metalness: 0.1, emissive: '#0e7490', emissiveIntensity: 0.7 },
    goal: { color: '#f472b6', roughness: 0.3, metalness: 0.2, emissive: '#be185d', emissiveIntensity: 0.55 },
    player: { color: '#ffffff', roughness: 0.12, metalness: 0.7, emissive: '#38bdf8', emissiveIntensity: 0.85 },
    decor: { kind: 'crystal', color: '#22d3ee', roughness: 0.25, metalness: 0.1, emissive: '#0e7490', emissiveIntensity: 0.7 },
    decorDensity: 0.55,
  },
  {
    id: 'aurora',
    name: 'Aurora',
    description: 'Indigo-violet halls pulsing with pink neon trim and a fuchsia player glow.',
    preview: { stops: ['#0a0a23', '#473a8a', '#f472b6'] },
    background: '#0a0a23',
    fog: { color: '#0a0a23', near: 45, far: 130 },
    baseSlab: { color: '#07051a', roughness: 0.95, metalness: 0.05, emissive: '#000000', emissiveIntensity: 0 },
    floor: { color: '#120f2e', roughness: 0.6, metalness: 0.3, emissive: '#000000', emissiveIntensity: 0 },
    floorAlternate: '#241656',
    wall: { color: '#473a8a', roughness: 0.28, metalness: 0.35, emissive: '#000000', emissiveIntensity: 0 },
    wallTrim: '#f472b6',
    wallVariation: 0.02,
    lighting: {
      hemisphereSky: '#d8b4fe',
      hemisphereGround: '#07041d',
      hemisphereIntensity: 0.35,
      ambientIntensity: 0.18,
      directionalColor: '#fdf4ff',
      directionalIntensity: 2.2,
      fillColor: '#f472b6',
      fillIntensity: 0.48,
    },
    start: { color: '#d8b4fe', roughness: 0.4, metalness: 0.1, emissive: '#a855f7', emissiveIntensity: 0.6 },
    goal: { color: '#f472b6', roughness: 0.3, metalness: 0.2, emissive: '#be185d', emissiveIntensity: 0.55 },
    player: { color: '#ffffff', roughness: 0.12, metalness: 0.7, emissive: '#e879f9', emissiveIntensity: 0.85 },
    decor: { kind: 'crystal', color: '#f472b6', roughness: 0.25, metalness: 0.1, emissive: '#be185d', emissiveIntensity: 0.6 },
    decorDensity: 0.55,
  },
  {
    id: 'light',
    name: 'Light',
    description: 'Bright hologram maze — white floors, slate-blue walls, and sky-blue trim.',
    preview: { stops: ['#e2e8f0', '#8da5c4', '#0284c7'] },
    background: '#e2e8f0',
    fog: { color: '#e2e8f0', near: 45, far: 130 },
    baseSlab: { color: '#e2eaf4', roughness: 0.9, metalness: 0.05, emissive: '#000000', emissiveIntensity: 0 },
    floor: { color: '#f8fafc', roughness: 0.3, metalness: 0.1, emissive: '#000000', emissiveIntensity: 0 },
    floorAlternate: '#e9eff6',
    wall: { color: '#8da5c4', roughness: 0.25, metalness: 0.3, emissive: '#000000', emissiveIntensity: 0 },
    wallTrim: '#0284c7',
    wallVariation: 0.015,
    lighting: {
      hemisphereSky: '#f8fafc',
      hemisphereGround: '#94a3b8',
      hemisphereIntensity: 0.45,
      ambientIntensity: 0.3,
      directionalColor: '#ffffff',
      directionalIntensity: 1.8,
      fillColor: '#0284c7',
      fillIntensity: 0.35,
    },
    start: { color: '#0284c7', roughness: 0.4, metalness: 0.1, emissive: '#0369a1', emissiveIntensity: 0.5 },
    goal: { color: '#f472b6', roughness: 0.3, metalness: 0.2, emissive: '#be185d', emissiveIntensity: 0.5 },
    player: { color: '#38bdf8', roughness: 0.12, metalness: 0.7, emissive: '#0284c7', emissiveIntensity: 0.75 },
    decor: { kind: 'pillar', color: '#a9c2dc', roughness: 0.4, metalness: 0.2, emissive: '#0284c7', emissiveIntensity: 0.15 },
    decorDensity: 0.3,
  },
];

const THEME_BY_ID = new Map(THEMES.map((theme) => [theme.id, theme]));

/** Resolves a theme id to its definition, falling back to the default. */
export function getTheme(id: ThemeId): MazeTheme {
  return THEME_BY_ID.get(id) ?? (THEME_BY_ID.get(DEFAULT_THEME_ID) as MazeTheme);
}

export function isThemeId(value: unknown): value is ThemeId {
  return typeof value === 'string' && THEME_BY_ID.has(value as ThemeId);
}

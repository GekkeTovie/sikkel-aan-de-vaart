// Scene colours mirror the design tokens in src/styles.css (:root).
export type SceneMood = 'sunny' | 'works' | 'uneven' | 'backfires' | 'quiet';

export const SCENE = {
  socle: '#16464b',
  land: '#cfd7b4',
  landDeep: '#b9c6a0',
  landLine: '#9aaa8d',
  water: '#2e797b',
  waterLight: '#9cc4be',
  sparkle: '#f5dfae',
  wall: '#f8f0dd',
  wallWarm: '#edd59d',
  brick: '#c97755',
  roof: '#b95132',
  roofAlt: '#8d6b48',
  window: '#f2c14b',
  door: '#5b3a26',
  tree: '#7f9b70',
  treeDeep: '#5f7d58',
  trunk: '#6b4a35',
  cloud: '#fffaf0',
  mill: '#e9dcc2',
  sun: '#ffd978',
  ink: '#1f2a25',
} as const;

export const MOOD: Record<SceneMood, { water: string; sparkle: string; light: string; energy: number }> = {
  sunny: { water: SCENE.water, sparkle: SCENE.sparkle, light: '#fff1d0', energy: 0.9 },
  works: { water: SCENE.water, sparkle: '#f5dfae', light: '#fff1d0', energy: 1.2 },
  uneven: { water: '#337d7d', sparkle: '#e8b84a', light: '#ffe9bf', energy: 1.1 },
  backfires: { water: '#2a6d74', sparkle: '#f0b27a', light: '#ffe2bd', energy: 1.6 },
  quiet: { water: '#6f9a9a', sparkle: '#d5e4dc', light: '#f7f1e4', energy: 0.45 },
};

import type { CSSProperties } from 'react';
import type { Group } from './registry';

/** Face + bottom-lip pairs shared by the toddler home tiles and every activity screen. */
export type Tone = [face: string, lip: string];
export const TONES = {
  amber: ['#FFB547', '#D98A12'], sky: ['#4CC9F0', '#1E96C4'], pink: ['#FF6B8A', '#D63F63'], purple: ['#B77CFF', '#8A4FD6'],
  coral: ['#FF8A5B', '#D6602F'], green: ['#4ADE80', '#22A857'], yellow: ['#FFD93D', '#D9AB0A']
} as const satisfies Record<string, Tone>;

/** The home-tile colour of each toddler tile, by activity id. */
export const TILE: Record<string, Tone> = {
  'animal-sounds': TONES.amber, 'bubble-pop': TONES.sky, 'color-tap': TONES.pink, shapes: TONES.purple,
  'body-parts': TONES.coral, numbers: TONES.green, alphabet: TONES.yellow
};

const BY_GROUP: Record<Group, Tone> = { letters: TONES.yellow, numbers: TONES.green, bn: TONES.pink, ja: TONES.sky, ko: TONES.purple, art: TONES.pink, play: TONES.amber };
const OTHER: Record<string, Tone> = {
  coloring: TONES.pink, storybooks: TONES.purple, rhymes: TONES.amber, piano: TONES.sky, memory: TONES.green, jigsaw: TONES.coral,
  'basic-math': TONES.purple, 'times-tables': TONES.purple, 'number-match': TONES.green, 'color-echo': TONES.pink, 'whats-missing': TONES.sky
};
export const toneFor = (id: string, group: Group): Tone => TILE[id] ?? OTHER[id] ?? BY_GROUP[group];

const mix = (hex: string, t: number) => {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(v + (255 - v) * t));
  return `rgb(${c.join(',')})`;
};

/** CSS variables for an activity: --face/--lip for buttons and card edges, --bg1/--bg2 for the pale tinted page. */
export const themeVars = (id: string, group: Group): CSSProperties => {
  const [face, lip] = toneFor(id, group);
  return { '--face': face, '--lip': lip, '--bg1': mix(face, 0.7), '--bg2': mix(face, 0.9) } as CSSProperties;
};

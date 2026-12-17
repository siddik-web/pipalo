import type { ReactElement } from 'react';
import { ToddlerArt, hasToddlerArt } from '../ToddlerArt';
import { TOOL_ART as T, picFor, hasPic } from './pics';
import { GAME_ART as G } from './gameArt';
import type { Lang } from '../data/content';

const frame = (children: ReactElement, cls: string) => <svg className={cls} viewBox="0 0 120 120" aria-hidden="true" focusable="false">{children}</svg>;

/** Which drawing stands for each home tile; by room id or activity id. Text glyph tiles (あ, ক, 가 ...) are not listed and render as text. */
const BY_KEY: Record<string, string | (() => ReactElement)> = {
  // rooms
  letters: 'alphabet', numbers: 'numbers', draw: () => <T.Palette />, music: () => <T.PianoBig />, stories: '📖', games: () => <T.Puzzle />,
  // activities
  'listen-touch': '👂', 'find-letter': () => <T.Magnifier />, 'first-letter': '🍎', 'big-small': () => <T.AaText />, 'letter-sounds': () => <T.SpeakerBig />,
  tracing: () => <T.Pencil />, 'first-words': '📖', 'writing-board': () => <T.Pencil />, 'basic-math': () => <T.Plus />, 'times-tables': () => <T.Times />,
  'bn-tracing': () => <T.Pencil />, 'kana-sounds': () => <T.Headphones />, coloring: () => <T.Palette />, storybooks: '📖', rhymes: '🎶', piano: () => <T.PianoBig />,
  memory: () => <T.Cards />, 'number-match': 'numbers', 'letter-match': 'alphabet', 'math-match': () => <T.Plus />, 'color-echo': '🎶', 'whats-missing': () => <T.Magnifier />, jigsaw: () => <T.Puzzle />,
  world: '🌳', 'match-lines': () => <G.Lines />, 'bn-match': () => <G.Lines />, 'letter-train': '🚆', 'bn-train': '🚆', 'blend-words': '🐱', 'tap-count': '🍌', patterns: () => <G.Pattern />, clock: '🕒',
  'color-mix': () => <G.Bucket />, 'shadow-match': () => <G.Shadow />, baskets: () => <G.Basket />, 'hat-hide': '🎩', 'daily-life': 'brush-paste', nature: 'water-can', 'day-night': '🌤️'
};

/** Big outlined art for a home tile, or the plain text glyph when the tile is a letter. */
export function TileArt({ id, glyph, cls = 'kart' }: { id: string; glyph: string; cls?: string }) {
  const v = BY_KEY[id] ?? id;
  if (typeof v === 'function') return frame(v(), cls);
  if (hasToddlerArt(v)) return <ToddlerArt id={v} className={cls} />;
  if (hasPic(v)) { const A = picFor(v); return frame(<A />, cls); }
  return <span className="kglyph">{glyph}</span>;
}

export const MascotChick = () => frame(<T.Chick />, 'mascot-art');

/** Small flat flags for the language switchers. */
export function Flag({ l }: { l: Lang }) {
  const o = { stroke: '#27415A', strokeWidth: 4, strokeLinejoin: 'round' as const };
  return (
    <svg className="flag" viewBox="0 0 48 32" aria-hidden="true" focusable="false">
      {l === 'en' && <><rect x="2" y="2" width="44" height="28" rx="5" fill="#2B4A9B" {...o} /><path d="M2 2L46 30M46 2L2 30" stroke="#fff" strokeWidth={6} /><path d="M24 2V30M2 16H46" stroke="#fff" strokeWidth={10} /><path d="M24 2V30M2 16H46" stroke="#E5383B" strokeWidth={5} /><rect x="2" y="2" width="44" height="28" rx="5" fill="none" {...o} /></>}
      {l === 'bn' && <><rect x="2" y="2" width="44" height="28" rx="5" fill="#1FA65A" {...o} /><circle cx="21" cy="16" r="8" fill="#E5383B" /></>}
      {l === 'ja' && <><rect x="2" y="2" width="44" height="28" rx="5" fill="#fff" {...o} /><circle cx="24" cy="16" r="8" fill="#E5383B" /></>}
      {l === 'ko' && <><rect x="2" y="2" width="44" height="28" rx="5" fill="#fff" {...o} /><path d="M16 16a8 8 0 0 1 16 0z" fill="#E5383B" /><path d="M16 16a8 8 0 0 0 16 0z" fill="#2B4A9B" /><path d="M7 8l5 4M41 8l-5 4M7 24l5-4M41 24l-5-4" stroke="#27415A" strokeWidth={3} strokeLinecap="round" /></>}
    </svg>
  );
}

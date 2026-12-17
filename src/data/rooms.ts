import { ACTIVITIES, Activity, GROUP_LANG, isFree } from './registry';
import type { Age } from '../store';
import type { Lang } from './content';

export type RoomId = 'letters' | 'numbers' | 'draw' | 'music' | 'stories' | 'games' | 'world';
export interface Room { id: RoomId; emoji: string; name: string; color: string; ids: string[] }

export const ROOMS: Room[] = [
  { id: 'letters', emoji: '🔤', name: 'Letters', color: '#FF8A65', ids: ['alphabet', 'listen-touch', 'find-letter', 'first-letter', 'big-small', 'letter-sounds', 'tracing', 'first-words', 'match-lines', 'letter-train', 'blend-words',
    'bn-match', 'bn-train', 'bn-vowels', 'bn-consonants', 'bn-tracing', 'bn-signs', 'hiragana', 'katakana', 'kana-sounds', 'kanji', 'ko-vowels', 'ko-consonants', 'ko-syllables'] },
  { id: 'numbers', emoji: '🔢', name: 'Numbers', color: '#4FC3F7', ids: ['numbers', 'basic-math', 'times-tables', 'shapes', 'tap-count', 'patterns', 'clock', 'bn-numbers', 'ja-numbers', 'ko-numbers'] },
  { id: 'draw', emoji: '🎨', name: 'Draw', color: '#F48FB1', ids: ['coloring', 'writing-board', 'color-mix'] },
  { id: 'music', emoji: '🎵', name: 'Music', color: '#FFB74D', ids: ['rhymes', 'piano', 'color-echo', 'animal-sounds'] },
  { id: 'stories', emoji: '📚', name: 'Stories', color: '#BA68C8', ids: ['storybooks'] },
  { id: 'games', emoji: '🧩', name: 'Games', color: '#81C784', ids: ['memory', 'number-match', 'letter-match', 'math-match', 'whats-missing', 'jigsaw', 'body-parts', 'color-tap', 'bubble-pop', 'shadow-match', 'baskets', 'hat-hide'] },
  { id: 'world', emoji: '🌍', name: 'My World', color: '#4DB6AC', ids: ['daily-life', 'nature', 'day-night'] }
];

export interface ChildView { age: Age; langs: Lang[]; disabled: string[]; plus: boolean }

export const FLAGS: Record<Lang, string> = { en: '🇬🇧', bn: '🇧🇩', ja: '🇯🇵', ko: '🇰🇷' };

export const activityLang = (a: Activity): Lang => GROUP_LANG[a.group] ?? 'en';

const speaksIt = (a: Activity, langs: Lang[]) =>
  GROUP_LANG[a.group] ? langs.includes(activityLang(a)) : a.group !== 'letters' || a.id === 'writing-board' || langs.includes('en');

/** What this child may see, in room order. */
export const roomItems = (ids: string[], v: ChildView): Activity[] =>
  ids.map(id => ACTIVITIES.find(a => a.id === id)!)
    .filter(a => a.ages.includes(v.age) && !v.disabled.includes(a.id) && (v.plus || isFree(a.id)) && speaksIt(a, v.langs));

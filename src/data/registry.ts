import { Age } from '../store';

export type Group = 'letters' | 'numbers' | 'bn' | 'ja' | 'ko' | 'art' | 'play';
export interface Activity {
  id: string;
  group: Group;
  emoji: string;
  title: { en: string; bn: string; ja: string; ko?: string };
  ages: Age[];
  color: string;
}

const A: Age[] = ['2-3', '4-5', '6-8'];
const OLDER: Age[] = ['4-5', '6-8'];
const a = (id: string, group: Group, emoji: string, en: string, bn: string, ja: string, color: string, ages: Age[] = A): Activity =>
  ({ id, group, emoji, title: { en, bn, ja }, ages, color });

export const ACTIVITIES: Activity[] = [
  a('alphabet', 'letters', '🔤', 'Alphabet', 'বর্ণমালা', 'アルファベット', '#FF8A65'),
  a('listen-touch', 'letters', '👂', 'Listen & Touch', 'শুনে ছোঁও', 'きいてタップ', '#FFCC80'),
  a('find-letter', 'letters', '🔎', 'Find the Letter', 'অক্ষর খোঁজো', 'もじをさがそう', '#FFB74D', ['4-5', '6-8']),
  a('first-letter', 'letters', '🍎', 'First Letter', 'প্রথম অক্ষর', 'さいしょのもじ', '#FF8A65', ['4-5', '6-8']),
  a('big-small', 'letters', '🅰️', 'Big & Small', 'বড় ও ছোট', 'おおきい・ちいさい', '#FFD54F', ['4-5', '6-8']),
  a('letter-sounds', 'letters', '🔊', 'Letter Sounds', 'অক্ষরের ধ্বনি', 'もじのおと', '#FFB74D'),
  a('tracing', 'letters', '✏️', 'Tracing', 'লেখা অনুশীলন', 'なぞりがき', '#FFD54F', ['4-5', '6-8']),
  a('first-words', 'letters', '📖', 'First Words', 'প্রথম শব্দ', 'はじめてのことば', '#AED581'),
  a('writing-board', 'letters', '🖍️', 'Writing Board', 'লেখার বোর্ড', 'かきボード', '#4DB6AC'),
  a('match-lines', 'letters', '🖇️', 'Match Lines', 'দাগ টেনে মেলাও', 'せんでつなごう', '#F06292', OLDER),
  a('letter-train', 'letters', '🚂', 'Letter Train', 'অক্ষরের ট্রেন', 'もじでんしゃ', '#4FC3F7', OLDER),
  a('blend-words', 'letters', '🐱', 'Blend Words', 'শব্দ জুড়ি', 'おとをつなごう', '#BA68C8', OLDER),
  a('numbers', 'numbers', '🔢', 'Numbers', 'সংখ্যা', 'かず', '#4FC3F7'),
  a('basic-math', 'numbers', '➕', 'Basic Math', 'সহজ অঙ্ক', 'さんすう', '#7986CB', ['4-5', '6-8']),
  a('times-tables', 'numbers', '✖️', 'Times Tables', 'নামতা', 'かけざん', '#5C6BC0', ['6-8']),
  a('shapes', 'numbers', '🔺', 'Shapes', 'আকৃতি', 'かたち', '#BA68C8'),
  a('tap-count', 'numbers', '🍎', 'Tap & Count', 'ছুঁয়ে গুনি', 'タップでかぞえよう', '#FF8A65', OLDER),
  a('patterns', 'numbers', '🔶', 'Patterns', 'প্যাটার্ন', 'パターン', '#FFB74D', OLDER),
  a('clock', 'numbers', '🕒', 'Telling Time', 'সময় শিখি', 'とけい', '#4DB6AC', OLDER),
  a('bn-vowels', 'bn', 'অ', 'Bangla Vowels', 'স্বরবর্ণ', 'ベンガルぼいん', '#F06292'),
  a('bn-consonants', 'bn', 'ক', 'Bangla Consonants', 'ব্যঞ্জনবর্ণ', 'ベンガルしいん', '#E57373'),
  a('bn-numbers', 'bn', '১', 'Bangla Numbers', 'বাংলা সংখ্যা', 'ベンガルすうじ', '#FF8A65'),
  a('bn-tracing', 'bn', '✍️', 'Bangla Tracing', 'বাংলা লেখা', 'ベンガルなぞり', '#FFB74D', ['4-5', '6-8']),
  a('bn-signs', 'bn', 'া', 'Vowel Signs', 'কার চিহ্ন', 'ぼいんきごう', '#AED581', ['6-8']),
  a('bn-match', 'bn', '🖇️', 'Bangla Match Lines', 'দাগ টেনে মেলাও', 'ベンガルせんつなぎ', '#4FC3F7', OLDER),
  a('bn-train', 'bn', '🚂', 'Bangla Letter Train', 'অক্ষরের ট্রেন', 'ベンガルもじでんしゃ', '#81C784', OLDER),
  a('hiragana', 'ja', 'あ', 'Hiragana', 'হিরাগানা', 'ひらがな', '#81C784'),
  a('katakana', 'ja', 'ア', 'Katakana', 'কাতাকানা', 'カタカナ', '#4DB6AC'),
  a('kana-sounds', 'ja', '🎧', 'Kana Sounds', 'কানা ধ্বনি', 'かなのおと', '#4DD0E1'),
  a('ja-numbers', 'ja', '一', 'Japanese Numbers', 'জাপানি সংখ্যা', 'にほんごのかず', '#64B5F6'),
  a('kanji', 'ja', '山', 'First Kanji', 'প্রথম কাঞ্জি', 'かんじ', '#9575CD', ['6-8']),
  { id: 'ko-vowels', group: 'ko', emoji: 'ㅏ', title: { en: 'Korean Vowels', bn: 'কোরিয়ান স্বরবর্ণ', ja: 'かんこくごぼいん', ko: '모음' }, ages: A, color: '#F06292' },
  { id: 'ko-consonants', group: 'ko', emoji: 'ㄱ', title: { en: 'Korean Consonants', bn: 'কোরিয়ান ব্যঞ্জনবর্ণ', ja: 'かんこくごしいん', ko: '자음' }, ages: A, color: '#FF8A65' },
  { id: 'ko-syllables', group: 'ko', emoji: '가', title: { en: 'First Syllables', bn: 'প্রথম অক্ষর', ja: 'はじめてのおん', ko: '가나다' }, ages: A, color: '#FFB74D' },
  { id: 'ko-numbers', group: 'ko', emoji: '일', title: { en: 'Korean Numbers', bn: 'কোরিয়ান সংখ্যা', ja: 'かんこくごのかず', ko: '숫자' }, ages: A, color: '#4FC3F7' },
  a('coloring', 'art', '🎨', 'Coloring', 'রং করা', 'ぬりえ', '#F48FB1'),
  a('color-mix', 'art', '🪣', 'Color Mixing', 'রং মেশাই', 'いろをまぜよう', '#9575CD', OLDER),
  a('storybooks', 'art', '📚', 'Storybooks', 'গল্পের বই', 'えほん', '#CE93D8'),
  a('rhymes', 'art', '🎵', 'Rhymes & Songs', 'ছড়া ও গান', 'うた', '#FFCC80'),
  a('piano', 'art', '🎹', 'Piano', 'পিয়ানো', 'ピアノ', '#90CAF9'),
  a('memory', 'play', '🃏', 'Memory', 'স্মৃতি খেলা', 'メモリー', '#A5D6A7'),
  a('number-match', 'play', '🔢', 'Number Match', 'সংখ্যা মেলাও', 'かずマッチ', '#80CBC4'),
  a('letter-match', 'play', '🔡', 'Letter Match', 'অক্ষর মেলাও', 'もじマッチ', '#9FA8DA', ['4-5', '6-8']),
  a('math-match', 'play', '🧮', 'Math Match', 'অঙ্ক মেলাও', 'けいさんマッチ', '#F48FB1', ['6-8']),
  a('color-echo', 'play', '🎶', 'Color Echo', 'রং মনে রাখো', 'いろエコー', '#FFAB91'),
  a('whats-missing', 'play', '🕵️', "What's Missing?", 'কী নেই?', 'なにがない？', '#CE93D8'),
  a('jigsaw', 'play', '🧩', 'Jigsaw', 'ধাঁধা', 'パズル', '#FFE082'),
  a('body-parts', 'play', '🖐️', 'Body Parts', 'শরীরের অঙ্গ', 'からだ', '#FFAB91'),
  a('animal-sounds', 'play', '🐄', 'Animal Sounds', 'প্রাণীর ডাক', 'どうぶつのこえ', '#BCAAA4'),
  a('color-tap', 'play', '🌈', 'Color Tap', 'রং ছোঁয়া', 'いろタップ', '#EF9A9A'),
  a('bubble-pop', 'play', '🫧', 'Bubble Pop', 'বুদবুদ ফোটাও', 'シャボンだま', '#81D4FA'),
  a('shadow-match', 'play', '👤', 'Shadow Match', 'ছায়া চিনি', 'かげはどれ？', '#9575CD', OLDER),
  a('baskets', 'play', '🧺', 'Sorting Baskets', 'ঝুড়িতে সাজাই', 'かごにわけよう', '#FFB74D', OLDER),
  a('hat-hide', 'play', '🎩', 'Under the Hat', 'টুপির নিচে কে?', 'ぼうしのしたは？', '#7986CB', OLDER),
  a('daily-life', 'play', '🪥', 'Daily Life', 'দৈনন্দিন জীবন', 'まいにちのくらし', '#4DD0E1', OLDER),
  a('nature', 'play', '🌳', 'Explore Nature', 'প্রকৃতি চিনি', 'しぜんたんけん', '#81C784', OLDER),
  a('day-night', 'play', '🌤️', 'Day & Night', 'দিন ও রাত', 'ひるとよる', '#FFB74D', OLDER)
];

/** Quizzes that save a best 1 to 3 star result (see Quiz.tsx and useRounds.ts). */
export const QUIZ_IDS = ['listen-touch', 'find-letter', 'first-letter', 'big-small', 'match-lines', 'letter-train', 'blend-words', 'tap-count', 'patterns', 'clock', 'bn-match', 'bn-train',
  'shadow-match', 'baskets', 'hat-hide', 'daily-life', 'nature'];

/** Free forever. Everything else needs the one-time Pipalo Plus unlock. */
export const FREE_IDS = ['alphabet', 'listen-touch', 'find-letter', 'first-letter', 'big-small', 'numbers', 'shapes', 'first-words', 'coloring', 'memory', 'color-tap', 'bubble-pop', 'animal-sounds', 'body-parts', 'number-match', 'letter-match', 'color-echo', 'whats-missing',
  'match-lines', 'tap-count', 'color-mix', 'shadow-match', 'baskets', 'hat-hide', 'daily-life', 'nature', 'day-night'];
export const isFree = (id: string) => FREE_IDS.includes(id);

export const GROUP_LABEL: Record<Group, string> = {
  letters: 'Letters & Words', numbers: 'Numbers & Thinking', bn: 'বাংলা', ja: '日本語', ko: '한국어', art: 'Art, Stories & Music', play: 'Play & Memory'
};
export const GROUP_LANG: Partial<Record<Group, 'bn' | 'ja' | 'ko'>> = { bn: 'bn', ja: 'ja', ko: 'ko' };

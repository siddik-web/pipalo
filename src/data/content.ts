export type Lang = 'en' | 'bn' | 'ja' | 'ko';
export interface Glyph { g: string; say: string; hint?: string; emoji?: string }

export const LANG_TTS: Record<Lang, string> = { en: 'en-US', bn: 'bn-BD', ja: 'ja-JP', ko: 'ko-KR' };
export const LANG_NAME: Record<Lang, string> = { en: 'English', bn: 'বাংলা', ja: '日本語', ko: '한국어' };

const enWords = ['Apple','Ball','Cat','Dog','Egg','Fish','Goat','Hat','Ice cream','Jam','Kite','Lion','Moon','Nest','Orange','Pig','Queen','Rabbit','Sun','Tree','Umbrella','Van','Water','Fox','Yo-yo','Zebra'];
const enEmoji = ['🍎','⚽','🐱','🐶','🥚','🐟','🐐','🎩','🍦','🍯','🪁','🦁','🌙','🪺','🍊','🐷','👑','🐰','☀️','🌳','☂️','🚐','💧','🦊','🪀','🦓'];

export const enSounds = ['a','b','k','d','e','f','g','h','i','j','k','l','m','n','o','p','kw','r','s','t','u','v','w','ks','y','z'];

export const enUpper: Glyph[] = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((c, i) => ({
  g: c, say: `${c}. ${c} for ${enWords[i]}`, hint: enWords[i], emoji: enEmoji[i]
}));
export const enLower: Glyph[] = enUpper.map(x => ({ ...x, g: x.g.toLowerCase() }));

// Standard Bangla teaching words: "অ-তে অজগর". Letters that don't start their word use "X, যেমন word".
const bnWords: Record<string, [string, string, boolean?]> = {
  'অ': ['অজগর', '🐍'], 'আ': ['আম', '🥭'], 'ই': ['ইঁদুর', '🐭'], 'ঈ': ['ঈগল', '🦅'], 'উ': ['উট', '🐪'], 'ঊ': ['ঊষা', '🌅'],
  'ঋ': ['ঋষি', '🧘'], 'এ': ['একতারা', '🎸'], 'ঐ': ['ঐরাবত', '🐘'], 'ও': ['ওল', '🥔'], 'ঔ': ['ঔষধ', '💊'],
  'ক': ['কলা', '🍌'], 'খ': ['খরগোশ', '🐰'], 'গ': ['গরু', '🐄'], 'ঘ': ['ঘর', '🏠'], 'ঙ': ['ব্যাঙ', '🐸', true],
  'চ': ['চাঁদ', '🌙'], 'ছ': ['ছাতা', '☂️'], 'জ': ['জাহাজ', '🚢'], 'ঝ': ['ঝড়', '🌪️'], 'ঞ': ['মিঞা', '', true],
  'ট': ['টাকা', '💰'], 'ঠ': ['ঠোঙা', '🛍️'], 'ড': ['ডিম', '🥚'], 'ঢ': ['ঢাক', '🥁'], 'ণ': ['ঘণ্টা', '🔔', true],
  'ত': ['তাল', '🌴'], 'থ': ['থালা', '🍽️'], 'দ': ['দাঁত', '🦷'], 'ধ': ['ধান', '🌾'], 'ন': ['নৌকা', '⛵'],
  'প': ['পাখি', '🐦'], 'ফ': ['ফুল', '🌸'], 'ব': ['বই', '📖'], 'ভ': ['ভাত', '🍚'], 'ম': ['মাছ', '🐟'],
  'য': ['যমুনা', '🌊'], 'র': ['রং', '🎨'], 'ল': ['লাটিম', '🪀'], 'শ': ['শাপলা', '🪷'], 'ষ': ['ষাঁড়', '🐂'],
  'স': ['সাপ', '🐍'], 'হ': ['হাতি', '🐘'], 'ড়': ['বাড়ি', '🏡', true], 'ঢ়': ['আষাঢ়', '🌧️', true], 'য়': ['ময়ূর', '🦚', true],
  'ৎ': ['উৎসব', '🎉', true], 'ং': ['বাংলা', '🇧🇩', true], 'ঃ': ['দুঃখ', '😢', true], 'ঁ': ['চাঁদ', '🌙', true]
};
const bnPrefix: Record<string, string> = {
  'ই': 'হ্রস্ব ', 'ঈ': 'দীর্ঘ ', 'উ': 'হ্রস্ব ', 'ঊ': 'দীর্ঘ ',
  'ন': 'দন্ত্য ', 'ণ': 'মূর্ধন্য ', 'শ': 'তালব্য ', 'ষ': 'মূর্ধন্য ', 'স': 'দন্ত্য ', 'য': 'অন্তঃস্থ ',
  'ৎ': 'খণ্ড ', 'ং': 'অনুস্বার ', 'ঃ': 'বিসর্গ ', 'ঁ': 'চন্দ্রবিন্দু '
};
const bnGlyph = (g: string): Glyph => {
  const w = bnWords[g];
  if (!w) return { g, say: g };
  return { g, say: `${bnPrefix[g] ?? ''}${g}${w[2] ? `, যেমন ${w[0]}` : `-তে ${w[0]}`}`, hint: w[0], emoji: w[1] || undefined };
};
export const bnVowels: Glyph[] = 'অ আ ই ঈ উ ঊ ঋ এ ঐ ও ঔ'.split(' ').map(bnGlyph);
export const bnConsonants: Glyph[] = 'ক খ গ ঘ ঙ চ ছ জ ঝ ঞ ট ঠ ড ঢ ণ ত থ দ ধ ন প ফ ব ভ ম য র ল শ ষ স হ ড় ঢ় য় ৎ ং ঃ ঁ'.split(' ').map(bnGlyph);
export const bnSigns: Glyph[] = ['া','ি','ী','ু','ূ','ৃ','ে','ৈ','ো','ৌ'].map(s => ({ g: s, say: 'ক' + s, hint: 'ক' + s }));

const hira = 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん';
const kata = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン';
export const hiragana: Glyph[] = hira.split('').map(g => ({ g, say: g }));
export const katakana: Glyph[] = kata.split('').map(g => ({ g, say: g }));

const kanjiList: [string, string][] = [
  ['一','one'],['右','right'],['雨','rain'],['円','circle'],['王','king'],['音','sound'],['下','down'],['火','fire'],['花','flower'],['貝','shell'],
  ['学','study'],['気','spirit'],['九','nine'],['休','rest'],['玉','ball'],['金','gold'],['空','sky'],['月','moon'],['犬','dog'],['見','see'],
  ['五','five'],['口','mouth'],['校','school'],['左','left'],['三','three'],['山','mountain'],['子','child'],['四','four'],['糸','thread'],['字','letter'],
  ['耳','ear'],['七','seven'],['車','car'],['手','hand'],['十','ten'],['出','exit'],['女','woman'],['小','small'],['上','up'],['森','forest'],
  ['人','person'],['水','water'],['正','correct'],['生','life'],['青','blue'],['夕','evening'],['石','stone'],['赤','red'],['千','thousand'],['川','river'],
  ['先','ahead'],['早','early'],['草','grass'],['足','foot'],['村','village'],['大','big'],['男','man'],['竹','bamboo'],['中','middle'],['虫','insect'],
  ['町','town'],['天','heaven'],['田','rice field'],['土','earth'],['二','two'],['日','sun'],['入','enter'],['年','year'],['白','white'],['八','eight'],
  ['百','hundred'],['文','sentence'],['木','tree'],['本','book'],['名','name'],['目','eye'],['立','stand'],['力','power'],['林','woods'],['六','six']
];
export const kanji: Glyph[] = kanjiList.map(([g, h]) => ({ g, say: g, hint: h }));

// Korean: letter names (기역...) are what children learn, each with a teaching word.
const koVowelList = 'ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ'.split('');
const koVowelSay = ['아', '야', '어', '여', '오', '요', '우', '유', '으', '이'];
const koVowelWord: [string, string][] = [['아기', '👶'], ['야구', '⚾'], ['어머니', '👩'], ['여우', '🦊'], ['오리', '🦆'], ['요리', '🍳'], ['우유', '🥛'], ['유리', '🪟'], ['으뜸', '🥇'], ['이빨', '🦷']];
export const koVowels: Glyph[] = koVowelList.map((g, i) => ({ g, say: `${koVowelSay[i]}. ${koVowelWord[i][0]}`, hint: koVowelWord[i][0], emoji: koVowelWord[i][1] }));
const koCons: [string, string, string, string][] = [
  ['ㄱ', '기역', '가방', '🎒'], ['ㄴ', '니은', '나무', '🌳'], ['ㄷ', '디귿', '다리', '🌉'], ['ㄹ', '리을', '라디오', '📻'], ['ㅁ', '미음', '모자', '🧢'],
  ['ㅂ', '비읍', '바나나', '🍌'], ['ㅅ', '시옷', '사과', '🍎'], ['ㅇ', '이응', '오이', '🥒'], ['ㅈ', '지읒', '자동차', '🚗'], ['ㅊ', '치읓', '치즈', '🧀'],
  ['ㅋ', '키읔', '코끼리', '🐘'], ['ㅌ', '티읕', '토끼', '🐰'], ['ㅍ', '피읖', '포도', '🍇'], ['ㅎ', '히읗', '하마', '🦛'],
  ['ㄲ', '쌍기역', '까치', '🐦'], ['ㄸ', '쌍디귿', '땅콩', '🥜'], ['ㅃ', '쌍비읍', '뿔', '🦌'], ['ㅆ', '쌍시옷', '쌀', '🍚'], ['ㅉ', '쌍지읒', '짜장면', '🍜']
];
export const koConsonants: Glyph[] = koCons.map(([g, name, w, e]) => ({ g, say: `${name}. ${w}`, hint: w, emoji: e }));
const koSyl = '가나다라마바사아자차카타파하'.split('');
export const koSyllables: Glyph[] = koSyl.map(g => ({ g, say: g }));
const koDigits = ['영', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
export function toKo(n: number): string {
  if (n === 0) return '영';
  if (n === 1000) return '천';
  const h = Math.floor(n / 100), t = Math.floor((n % 100) / 10), o = n % 10;
  return (h ? (h > 1 ? koDigits[h] : '') + '백' : '') + (t ? (t > 1 ? koDigits[t] : '') + '십' : '') + (o ? koDigits[o] : '');
}

const bnDigits = '০১২৩৪৫৬৭৮৯';
export const toBn = (n: number) => String(n).replace(/\d/g, d => bnDigits[+d]);
const jaDigits = ['〇','一','二','三','四','五','六','七','八','九'];
export function toJa(n: number): string {
  if (n === 0) return '〇';
  if (n === 1000) return '千';
  const parts: string[] = [];
  const h = Math.floor(n / 100), t = Math.floor((n % 100) / 10), o = n % 10;
  if (h) parts.push((h > 1 ? jaDigits[h] : '') + '百');
  if (t) parts.push((t > 1 ? jaDigits[t] : '') + '十');
  if (o) parts.push(jaDigits[o]);
  return parts.join('');
}
export const numberText = (n: number, lang: Lang) => lang === 'bn' ? toBn(n) : lang === 'ja' ? toJa(n) : lang === 'ko' ? toKo(n) : String(n);

export const COLORS = [
  { name: 'Red', bn: 'লাল', ja: 'あか', hex: '#EF5350' },
  { name: 'Blue', bn: 'নীল', ja: 'あお', hex: '#42A5F5' },
  { name: 'Yellow', bn: 'হলুদ', ja: 'きいろ', hex: '#FDD835' },
  { name: 'Green', bn: 'সবুজ', ja: 'みどり', hex: '#66BB6A' },
  { name: 'Orange', bn: 'কমলা', ja: 'オレンジ', hex: '#FFA726' },
  { name: 'Purple', bn: 'বেগুনি', ja: 'むらさき', hex: '#AB47BC' },
  { name: 'Pink', bn: 'গোলাপি', ja: 'ピンク', hex: '#F48FB1' },
  { name: 'Brown', bn: 'বাদামি', ja: 'ちゃいろ', hex: '#8D6E63' }
];

export const SHAPES = [
  { name: 'Circle', sides: 0 }, { name: 'Square', sides: 4 }, { name: 'Triangle', sides: 3 },
  { name: 'Rectangle', sides: 4 }, { name: 'Star', sides: 5 }, { name: 'Heart', sides: -1 }
];

/** `file` = real recording in public/sounds; animals without one fall back to spoken text. */
export const ANIMALS: { name: string; emoji: string; sound: string; file?: string }[] = [
  { name: 'Cow', emoji: '🐮', sound: 'Moo', file: 'cow.mp3' }, { name: 'Dog', emoji: '🐶', sound: 'Woof', file: 'dog.mp3' },
  { name: 'Cat', emoji: '🐱', sound: 'Meow', file: 'cat.mp3' }, { name: 'Duck', emoji: '🦆', sound: 'Quack', file: 'duck.mp3' },
  { name: 'Sheep', emoji: '🐑', sound: 'Baa', file: 'sheep.mp3' }, { name: 'Lion', emoji: '🦁', sound: 'Roar', file: 'lion.mp3' },
  { name: 'Pig', emoji: '🐷', sound: 'Oink' }, { name: 'Frog', emoji: '🐸', sound: 'Ribbit' },
  { name: 'Horse', emoji: '🐴', sound: 'Neigh' }, { name: 'Rooster', emoji: '🐓', sound: 'Cock-a-doodle-doo' },
  { name: 'Donkey', emoji: '🫏', sound: 'Hee-haw' }, { name: 'Owl', emoji: '🦉', sound: 'Hoot' },
  { name: 'Snake', emoji: '🐍', sound: 'Hiss' }, { name: 'Bee', emoji: '🐝', sound: 'Buzz' },
  { name: 'Mouse', emoji: '🐭', sound: 'Squeak' }, { name: 'Elephant', emoji: '🐘', sound: 'Toot' },
  { name: 'Monkey', emoji: '🐵', sound: 'Ooh ooh ah ah' }, { name: 'Wolf', emoji: '🐺', sound: 'Howl' },
  { name: 'Turkey', emoji: '🦃', sound: 'Gobble' }, { name: 'Bird', emoji: '🐦', sound: 'Tweet' }
];

type BodyText = { name: string; fact: string };
export const BODY_PARTS: { emoji: string; en: BodyText; bn: BodyText; ja: BodyText }[] = [
  { emoji: '👀', en: { name: 'Eyes', fact: 'We see with our eyes' }, bn: { name: 'চোখ', fact: 'আমরা চোখ দিয়ে দেখি' }, ja: { name: 'め', fact: 'めでみるよ' } },
  { emoji: '👂', en: { name: 'Ear', fact: 'We hear with our ears' }, bn: { name: 'কান', fact: 'আমরা কান দিয়ে শুনি' }, ja: { name: 'みみ', fact: 'みみできくよ' } },
  { emoji: '👃', en: { name: 'Nose', fact: 'We smell with our nose' }, bn: { name: 'নাক', fact: 'আমরা নাক দিয়ে গন্ধ নিই' }, ja: { name: 'はな', fact: 'はなでにおいをかぐよ' } },
  { emoji: '👄', en: { name: 'Mouth', fact: 'We eat and talk with our mouth' }, bn: { name: 'মুখ', fact: 'আমরা মুখ দিয়ে খাই আর কথা বলি' }, ja: { name: 'くち', fact: 'くちでたべて、おはなしするよ' } },
  { emoji: '👅', en: { name: 'Tongue', fact: 'We taste with our tongue' }, bn: { name: 'জিভ', fact: 'আমরা জিভ দিয়ে স্বাদ নিই' }, ja: { name: 'した', fact: 'したであじをかんじるよ' } },
  { emoji: '🦷', en: { name: 'Tooth', fact: 'We chew with our teeth' }, bn: { name: 'দাঁত', fact: 'আমরা দাঁত দিয়ে চিবাই' }, ja: { name: 'は', fact: 'はでかむよ' } },
  { emoji: '✋', en: { name: 'Hand', fact: 'We wave with our hands' }, bn: { name: 'হাত', fact: 'আমরা হাত নাড়াই' }, ja: { name: 'て', fact: 'てをふるよ' } },
  { emoji: '💪', en: { name: 'Arm', fact: 'Our arms are strong' }, bn: { name: 'বাহু', fact: 'আমাদের বাহু শক্তিশালী' }, ja: { name: 'うで', fact: 'うではつよいよ' } },
  { emoji: '🦵', en: { name: 'Leg', fact: 'We run with our legs' }, bn: { name: 'পা', fact: 'আমরা পা দিয়ে দৌড়াই' }, ja: { name: 'あし', fact: 'あしではしるよ' } },
  { emoji: '🦶', en: { name: 'Foot', fact: 'We stand on our feet' }, bn: { name: 'পায়ের পাতা', fact: 'আমরা পায়ের পাতার ওপর দাঁড়াই' }, ja: { name: 'あしのうら', fact: 'あしのうらでたつよ' } },
  { emoji: '🧠', en: { name: 'Brain', fact: 'We think with our brain' }, bn: { name: 'মস্তিষ্ক', fact: 'আমরা মস্তিষ্ক দিয়ে ভাবি' }, ja: { name: 'のう', fact: 'のうでかんがえるよ' } },
  { emoji: '🫀', en: { name: 'Heart', fact: 'Our heart goes thump-thump' }, bn: { name: 'হৃদয়', fact: 'হৃদয় ধুকপুক করে' }, ja: { name: 'しんぞう', fact: 'しんぞうはドキドキするよ' } },
  { emoji: '🫁', en: { name: 'Lungs', fact: 'We breathe with our lungs' }, bn: { name: 'ফুসফুস', fact: 'আমরা ফুসফুস দিয়ে শ্বাস নিই' }, ja: { name: 'はい', fact: 'はいでいきをするよ' } },
  { emoji: '🦴', en: { name: 'Bone', fact: 'Bones keep us strong' }, bn: { name: 'হাড়', fact: 'হাড় আমাদের শক্ত রাখে' }, ja: { name: 'ほね', fact: 'ほねはからだをささえるよ' } }
];

export const FIRST_WORDS: Record<string, { w: string; e: string }[]> = {
  Animals: [{ w: 'cat', e: '🐱' }, { w: 'dog', e: '🐶' }, { w: 'fish', e: '🐟' }, { w: 'bird', e: '🐦' }, { w: 'cow', e: '🐮' }],
  Food: [{ w: 'apple', e: '🍎' }, { w: 'milk', e: '🥛' }, { w: 'egg', e: '🥚' }, { w: 'bread', e: '🍞' }, { w: 'rice', e: '🍚' }],
  Body: [{ w: 'eye', e: '👁️' }, { w: 'ear', e: '👂' }, { w: 'nose', e: '👃' }, { w: 'hand', e: '✋' }, { w: 'foot', e: '🦶' }],
  Home: [{ w: 'bed', e: '🛏️' }, { w: 'door', e: '🚪' }, { w: 'cup', e: '☕' }, { w: 'lamp', e: '💡' }, { w: 'clock', e: '🕒' }],
  Nature: [{ w: 'sun', e: '☀️' }, { w: 'moon', e: '🌙' }, { w: 'tree', e: '🌳' }, { w: 'star', e: '⭐' }, { w: 'rain', e: '🌧️' }],
  Vehicles: [{ w: 'car', e: '🚗' }, { w: 'bus', e: '🚌' }, { w: 'boat', e: '⛵' }, { w: 'train', e: '🚆' }, { w: 'plane', e: '✈️' }],
  Clothes: [{ w: 'hat', e: '🎩' }, { w: 'shoe', e: '👟' }, { w: 'sock', e: '🧦' }, { w: 'shirt', e: '👕' }, { w: 'coat', e: '🧥' }],
  Toys: [{ w: 'ball', e: '⚽' }, { w: 'kite', e: '🪁' }, { w: 'drum', e: '🥁' }, { w: 'doll', e: '🪆' }, { w: 'block', e: '🧱' }],
  Colors: [{ w: 'red', e: '🔴' }, { w: 'blue', e: '🔵' }, { w: 'green', e: '🟢' }, { w: 'yellow', e: '🟡' }, { w: 'purple', e: '🟣' }],
  School: [{ w: 'book', e: '📖' }, { w: 'pen', e: '🖊️' }, { w: 'bag', e: '🎒' }, { w: 'desk', e: '🪑' }, { w: 'paint', e: '🎨' }]
};

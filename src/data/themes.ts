/** Seasonal and festival themes for the home screens. Fixed-date only: moving feasts (Eid, Chuseok by lunar date) are left out on purpose. */
export type Shape = 'star' | 'snow' | 'flower' | 'sun' | 'drop' | 'moon' | 'leaf' | 'kite';
export interface HomeTheme { id: string; name: string; shape: Shape; motion: 'fall' | 'twinkle' | 'float'; sky: [string, string, string]; ink: string }

const T = (id: string, name: string, shape: Shape, motion: HomeTheme['motion'], sky: HomeTheme['sky'], ink: string): HomeTheme => ({ id, name, shape, motion, sky, ink });

const NEW_YEAR = T('new-year', 'New Year Sparkle', 'star', 'twinkle', ['#FFF3C4', '#FFE9A8', '#FFD9C0'], '#F2B01E');
const SNOW = T('snow', 'Snowy Days', 'snow', 'fall', ['#DDF1FF', '#EEF8FF', '#D5E7FA'], '#8CC3EE');
const KITE = T('kite', 'Kite Week', 'kite', 'float', ['#CFEFFF', '#EAF6FF', '#FFE3C9'], '#FF7A5C');
const BLOSSOM = T('blossom', 'Blossom Time', 'flower', 'fall', ['#FFE3EE', '#FFF1F6', '#E3F5DA'], '#F78FB3');
const FAIR = T('fair', 'New Year Fair', 'sun', 'float', ['#FFE2C7', '#FFF2D6', '#FFD1D1'], '#F26B38');
const SUNNY = T('sunny', 'Sunny Days', 'sun', 'float', ['#CBEAFF', '#FFF6CF', '#D8F2C4'], '#FFB820');
const RAIN = T('rain', 'Rainy Days', 'drop', 'fall', ['#C9DDF0', '#DCE9F5', '#C8E3D4'], '#4E9DD8');
const MOON = T('moon', 'Harvest Moon', 'moon', 'twinkle', ['#D9D4F5', '#EDE7FA', '#FCE3C6'], '#F2B01E');
const LEAVES = T('leaves', 'Autumn Leaves', 'leaf', 'fall', ['#FFE0C2', '#FFF0DB', '#F3D9B5'], '#E4742B');
const COSY = T('cosy', 'Cosy Winter', 'snow', 'fall', ['#D4E8FA', '#EAF3FC', '#E7DDF6'], '#7FB5E6');
const NIGHTS = T('nights', 'Starry Nights', 'star', 'twinkle', ['#CFD6F5', '#E4E3FA', '#F6E2F0'], '#F2B01E');

/** Start month*100+day, ascending. A theme runs until the next entry starts. */
const CALENDAR: [number, HomeTheme][] = [
  [101, NEW_YEAR], [108, SNOW], [114, KITE], [121, SNOW], [214, BLOSSOM], [413, FAIR], [420, SUNNY], [615, RAIN],
  [915, MOON], [1101, LEAVES], [1201, COSY], [1225, NIGHTS]
];

export const themeFor = (d = new Date()): HomeTheme => {
  const k = (d.getMonth() + 1) * 100 + d.getDate();
  return [...CALENDAR].reverse().find(([start]) => k >= start)![1];
};

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Lang } from './data/content';

export type Age = '2-3' | '4-5' | '6-8';
/** Seconds played per child, per day, per activity. Feeds the weekly report. */
export type PlayLog = Record<string, Record<string, Record<string, number>>>;
export type Voice = 'jessica' | 'laura';
export interface Profile { id: string; name: string }
/** Calendar day in the device's own timezone, so the daily limit resets at local midnight. */
export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
/** Seconds played today. Usage saved on an earlier day counts as zero. */
export const playedToday = (u: { date: string; sec: number }) => (u.date === today() ? u.sec : 0);

interface S {
  age: Age;
  langs: Lang[];
  disabled: string[];
  pin: string;
  salt: string;
  limitMin: number;
  profiles: Profile[];
  activeProfile: string;
  childLock: boolean;
  leftHand: boolean;
  voice: Voice;
  plus: boolean;
  /** Language spoken in the games that are not tied to one alphabet. */
  playLang: 'en' | 'bn';
  log: PlayLog;
  usage: { date: string; sec: number };
  progress: Record<string, Record<string, number>>;
  stars: Record<string, number>;
  best: Record<string, Record<string, number>>;
  jigsaw: Record<string, number>;
  pianoLevel: Record<string, number>;
  set: (p: Partial<S>) => void;
  toggleLang: (l: Lang) => void;
  toggleActivity: (id: string) => void;
  addProfile: (name: string) => void;
  tick: (activity?: string) => void;
  resetUsage: () => void;
  bump: (activity: string) => void;
  addStar: () => void;
  setBest: (activity: string, n: number) => void;
  unlockJigsaw: (level: number) => void;
  unlockPiano: (level: number) => void;
  restore: (json: string) => boolean;
}

const KEEP_DAYS = 14;

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const recordOf = (v: unknown, valid: (x: unknown) => boolean) => isObj(v) && Object.values(v).every(valid);
const counts = (v: unknown) => recordOf(v, n => typeof n === 'number' && n >= 0);

/** What a backup file may hold. A wrong shape would be saved and could crash the app on every launch. */
const BACKUP: Record<string, (v: unknown) => boolean> = {
  progress: v => recordOf(v, counts),
  profiles: v => Array.isArray(v) && v.length > 0 && v.every(p => isObj(p) && typeof p.id === 'string' && typeof p.name === 'string'),
  stars: counts,
  best: v => recordOf(v, m => recordOf(m, n => [0, 1, 2, 3].includes(n as number))),
  jigsaw: counts,
  pianoLevel: counts,
  log: v => recordOf(v, d => recordOf(d, counts))
};

export const useStore = create<S>()(
  persist(
    (set, get) => ({
      age: '4-5',
      langs: ['en', 'bn', 'ja', 'ko'],
      disabled: [],
      pin: '',
      salt: '',
      limitMin: 60,
      profiles: [{ id: 'p1', name: '' }],
      activeProfile: 'p1',
      childLock: true,
      leftHand: false,
      voice: 'jessica',
      plus: false,
      playLang: 'en',
      log: {},
      usage: { date: today(), sec: 0 },
      progress: {},
      stars: {},
      best: {},
      jigsaw: {},
      pianoLevel: {},
      set: p => set(p),
      toggleLang: l => {
        const cur = get().langs;
        const next = cur.includes(l) ? cur.filter(x => x !== l) : [...cur, l];
        if (next.length) set({ langs: next });
      },
      toggleActivity: id => {
        const d = get().disabled;
        set({ disabled: d.includes(id) ? d.filter(x => x !== id) : [...d, id] });
      },
      addProfile: name => {
        const ps = get().profiles;
        if (ps.length >= (get().plus ? 4 : 1)) return;
        const id = 'p' + Date.now();
        set({ profiles: [...ps, { id, name }], activeProfile: id });
      },
      tick: activity => {
        const { usage, limitMin, log, activeProfile } = get();
        const sec = playedToday(usage);
        if (sec < limitMin * 60) {
          const day = today();
          const next: Partial<S> = { usage: { date: day, sec: sec + 1 } };
          if (activity) {
            const mine = log[activeProfile] ?? {};
            const days = { ...mine, [day]: { ...mine[day], [activity]: (mine[day]?.[activity] ?? 0) + 1 } };
            for (const old of Object.keys(days).sort().slice(0, -KEEP_DAYS)) delete days[old];
            next.log = { ...log, [activeProfile]: days };
          }
          set(next);
        }
      },
      resetUsage: () => set({ usage: { date: today(), sec: 0 } }),
      bump: activity => {
        const { progress, activeProfile } = get();
        const mine = { ...(progress[activeProfile] ?? {}) };
        mine[activity] = (mine[activity] ?? 0) + 1;
        set({ progress: { ...progress, [activeProfile]: mine } });
      },
      addStar: () => {
        const { stars, activeProfile } = get();
        set({ stars: { ...stars, [activeProfile]: (stars[activeProfile] ?? 0) + 1 } });
      },
      setBest: (activity, n) => {
        const { best, activeProfile } = get();
        const mine = best[activeProfile] ?? {};
        if ((mine[activity] ?? 0) >= n) return;
        set({ best: { ...best, [activeProfile]: { ...mine, [activity]: n } } });
      },
      unlockJigsaw: level => {
        const { jigsaw, activeProfile } = get();
        if ((jigsaw[activeProfile] ?? 1) >= level) return;
        set({ jigsaw: { ...jigsaw, [activeProfile]: level } });
      },
      unlockPiano: level => {
        const { pianoLevel, activeProfile } = get();
        if ((pianoLevel[activeProfile] ?? 1) >= level) return;
        set({ pianoLevel: { ...pianoLevel, [activeProfile]: level } });
      },
      restore: json => {
        try {
          const d = JSON.parse(json);
          if (!isObj(d) || !d.progress) return false;
          const found: Partial<S> = {};
          for (const [key, valid] of Object.entries(BACKUP)) {
            if (d[key] === undefined) continue;
            if (!valid(d[key])) return false;
            Object.assign(found, { [key]: d[key] });
          }
          const profiles = found.profiles ?? get().profiles;
          const active = get().activeProfile;
          set({ ...found, activeProfile: profiles.some(p => p.id === active) ? active : profiles[0].id });
          return true;
        } catch { return false; }
      }
    }),
    {
      name: 'pipalo-v1',
      version: 2,
      migrate: (old: any, v) => {
        // Existing installs saved langs before Korean existed: switch it on once.
        if (v < 1 && Array.isArray(old?.langs) && !old.langs.includes('ko')) old = { ...old, langs: [...old.langs, 'ko'] };
        // Family-testing builds saved plus: true for everyone. Clear it once; real purchases are granted again by the store at launch.
        if (v < 2) old = { ...old, plus: false };
        return old;
      }
    }
  )
);

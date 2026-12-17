import { useEffect, useRef, useState } from 'react';
import { speak, wobbleSound } from '../lib/speech';
import { cheerThen, isAdvancing } from '../lib/fx';
import { useStore } from '../store';

/** Says the line in the language the parent picked for games. */
export function useSay() {
  const lang = useStore(s => s.playLang);
  return { lang, say: (en: string, bn: string, then?: () => void) => speak(lang === 'bn' ? bn : en, lang, 0.9, then) };
}

/**
 * Round keeping shared by the mini games: new question per round, one slip counted per round, best of 1 to 3 stars saved.
 * A wrong answer only wobbles; the child can always try again.
 */
export function useRounds<T>(id: string, make: (round: number) => T, total = 5) {
  const setBest = useStore(s => s.setBest);
  const { say } = useSay();
  const [round, setRound] = useState(0);
  const [q, setQ] = useState(() => make(0));
  const [slips, setSlips] = useState(0);
  const [missed, setMissed] = useState(false);
  const [wob, setWob] = useState('');
  const [stars, setStars] = useState(0);
  const timer = useRef<number>();
  useEffect(() => () => clearTimeout(timer.current), []);

  const go = (n: number) => { setRound(n); setQ(make(n)); setMissed(false); setWob(''); };
  const win = (ms = 1500) => {
    if (round + 1 < total) { cheerThen(() => go(round + 1), ms); return; }
    const n = slips <= 1 ? 3 : slips <= 3 ? 2 : 1;
    setBest(id, n);
    cheerThen(() => setStars(n), ms);
  };
  const slip = (key = '') => {
    if (isAdvancing()) return;
    wobbleSound(); setWob(key);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setWob(''), 400);
    if (!missed) { setMissed(true); setSlips(s => s + 1); }
    say('Try again', 'আবার চেষ্টা করো');
  };
  const again = () => { setSlips(0); setStars(0); go(0); };
  return { q, round, total, wob, stars, win, slip, again };
}
export type Rounds = Pick<ReturnType<typeof useRounds>, 'round' | 'total' | 'stars' | 'again'>;

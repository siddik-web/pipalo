import { useEffect, useState } from 'react';
import { Props } from './Frame';
import { Lang, numberText } from '../data/content';
import { speak, preloadSpeech } from '../lib/speech';
import { Reel } from './Reel';
import { useStore } from '../store';
import { Pic } from '../ui/Pic';

const RANGE = 100; // numbers per reel; use the pills to move between 1-100, 101-200 ... 901-1000
export function NumberBoard(p: Props) {
  const toddler = useStore(s => s.age === '2-3');
  const RANGE_N = toddler ? 10 : RANGE; // ponytail: toddlers get 1-10 only, no range pills
  const lang: Lang = p.activity.id === 'bn-numbers' ? 'bn' : p.activity.id === 'ja-numbers' ? 'ja' : p.activity.id === 'ko-numbers' ? 'ko' : 'en';
  const [range, setRange] = useState(0);
  const ranges = toddler ? 1 : Math.ceil(1000 / RANGE_N);
  const n = (i: number) => range * RANGE_N + i + 1;
  useEffect(() => { preloadSpeech(Array.from({ length: 12 }, (_, i) => numberText(n(i), lang))); }, [range, lang]);
  const say = (i: number) => speak(numberText(n(i), lang), lang);
  return (
    <Reel {...p} count={RANGE_N} resetKey={range}
      onActive={i => { say(i); preloadSpeech(Array.from({ length: 6 }, (_, k) => numberText(n(i + 1 + k), lang))); }} onTap={say}
      chips={<>
        <button className="pill" aria-label="Previous numbers" disabled={range === 0} onClick={() => setRange(range - 1)}>◀</button>
        <span className="pill on">{n(0)}–{n(RANGE_N - 1)}</span>
        <button className="pill" aria-label="Next numbers" disabled={range >= ranges - 1} onClick={() => setRange(range + 1)}>▶</button>
      </>}
      render={i => <>
        <div className="g">{numberText(n(i), lang)}</div>
        {toddler && n(i) <= 10 && <div className="count" aria-hidden="true" style={{ '--s': n(i) <= 2 ? 'min(38vw,20dvh)' : n(i) <= 4 ? 'min(27vw,15dvh)' : n(i) <= 6 ? 'min(21vw,12dvh)' : 'min(17vw,10dvh)' } as React.CSSProperties}>{Array.from({ length: n(i) }, (_, k) => <Pic key={k} e="🍎" />)}</div>}
        {lang !== 'en' && <div className="h">{n(i)}</div>}
      </>} />
  );
}

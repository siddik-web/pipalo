import { useEffect, useState } from 'react';
import { Props } from './Frame';
import { Lang, numberText } from '../data/content';
import { speak, preloadSpeech } from '../lib/speech';
import { Reel } from './Reel';

const RANGE = 100; // numbers per reel; use the pills to move between 1-100, 101-200 ... 901-1000
export function NumberBoard(p: Props) {
  const lang: Lang = p.activity.id === 'bn-numbers' ? 'bn' : p.activity.id === 'ja-numbers' ? 'ja' : p.activity.id === 'ko-numbers' ? 'ko' : 'en';
  const [range, setRange] = useState(0);
  const ranges = Math.ceil(1000 / RANGE);
  const n = (i: number) => range * RANGE + i + 1;
  useEffect(() => { preloadSpeech(Array.from({ length: 12 }, (_, i) => numberText(n(i), lang))); }, [range, lang]);
  const say = (i: number) => speak(numberText(n(i), lang), lang);
  return (
    <Reel {...p} count={RANGE} resetKey={range}
      onActive={i => { say(i); preloadSpeech(Array.from({ length: 6 }, (_, k) => numberText(n(i + 1 + k), lang))); }} onTap={say}
      counter={i => String(n(i))}
      chips={<>
        <button className="pill" aria-label="Previous numbers" disabled={range === 0} onClick={() => setRange(range - 1)}>◀</button>
        <span className="pill on">{n(0)}–{n(RANGE - 1)}</span>
        <button className="pill" aria-label="Next numbers" disabled={range >= ranges - 1} onClick={() => setRange(range + 1)}>▶</button>
      </>}
      render={i => <>
        <div className="g">{numberText(n(i), lang)}</div>
        {lang !== 'en' && <div className="h">{n(i)}</div>}
      </>} />
  );
}

import { useEffect, useState } from 'react';
import { Frame, Props } from './Frame';
import { Lang, numberText } from '../data/content';
import { speak, preloadSpeech } from '../lib/speech';

const PAGE = 20;
export function NumberBoard(p: Props) {
  const lang: Lang = p.activity.id === 'bn-numbers' ? 'bn' : p.activity.id === 'ja-numbers' ? 'ja' : 'en';
  const [page, setPage] = useState(0);
  const [cur, setCur] = useState(1);
  const pages = Math.ceil(1000 / PAGE);
  const nums = Array.from({ length: PAGE }, (_, i) => page * PAGE + i + 1).filter(n => n <= 1000);
  useEffect(() => { preloadSpeech(nums.map(n => numberText(n, lang))); }, [page, lang]);
  const say = (n: number) => { setCur(n); speak(numberText(n, lang), lang); };
  return (
    <Frame {...p}>
      <div className="big pop" key={cur}>
        <div className="g" style={{ color: p.activity.color }}>{numberText(cur, lang)}</div>
        {lang !== 'en' && <div className="h">{cur}</div>}
        <button className="pill" aria-label="Listen" onClick={() => say(cur)}>🔊</button>
      </div>
      <div className="row">
        <button className="pill" aria-label="Previous" disabled={page === 0} onClick={() => setPage(page - 1)}>◀</button>
        <span className="pill">{nums[0]}–{nums[nums.length - 1]}</span>
        <button className="pill" aria-label="Next" disabled={page >= pages - 1} onClick={() => setPage(page + 1)}>▶</button>
      </div>
      <div className="glyphs">
        {nums.map(n => <button key={n} className={'glyph' + (n === cur ? ' sel' : '')} style={{ fontSize: '1.3rem' }} onClick={() => say(n)}>{numberText(n, lang)}</button>)}
      </div>
    </Frame>
  );
}

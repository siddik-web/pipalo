import { useEffect, useState } from 'react';
import { Frame, Props, rand, shuffle } from './Frame';
import { speak, wobbleSound } from '../lib/speech';
import { cheerThen, isAdvancing } from '../lib/fx';

const NUMS = Array.from({ length: 10 }, (_, i) => i + 1);
type Pick = number | 'mix';

export function TimesTables(p: Props) {
  const [table, setTable] = useState<Pick>(2);
  const [mode, setMode] = useState<'learn' | 'practice'>('learn');
  const mk = () => {
    const a = table === 'mix' ? rand(NUMS) : table, b = rand(NUMS), ans = a * b;
    const near = new Set<number>();
    while (near.size < 3) { const d = rand([-2, -1, 1, 2, a, -a, b, -b]); const v = ans + d; if (v > 0 && v !== ans) near.add(v); }
    return { a, b, ans, opts: shuffle([ans, ...near]) };
  };
  const [q, setQ] = useState(mk);
  const [wob, setWob] = useState(-1);
  const [streak, setStreak] = useState(0);
  const [score, setScore] = useState({ ok: 0, total: 0 });
  useEffect(() => { setQ(mk()); setStreak(0); }, [table]);
  const say = (a: number, b: number) => speak(`${a} times ${b} is ${a * b}`);
  const answer = (o: number) => {
    if (isAdvancing()) return;
    if (o === q.ans) {
      setStreak(s => s + 1); setScore(s => ({ ok: s.ok + 1, total: s.total + 1 }));
      say(q.a, q.b); cheerThen(() => setQ(mk()), 2200);
    } else { wobbleSound(); setStreak(0); setScore(s => ({ ...s, total: s.total + 1 })); setWob(o); setTimeout(() => setWob(-1), 400); }
  };
  return (
    <Frame {...p}>
      <div className="row">
        {NUMS.map(n => <button key={n} className={'pill' + (table === n ? ' on' : '')} aria-label={`Table of ${n}`} onClick={() => setTable(n)}>{n}</button>)}
        <button className={'pill' + (table === 'mix' ? ' on' : '')} onClick={() => setTable('mix')}>🎲 Mix</button>
      </div>
      <div className="row">
        <button className={'pill' + (mode === 'learn' ? ' on' : '')} onClick={() => setMode('learn')}>📖 Learn</button>
        <button className={'pill' + (mode === 'practice' ? ' on' : '')} onClick={() => setMode('practice')}>🎯 Practice</button>
      </div>
      {mode === 'learn' ? (
        <div className="big" style={{ textAlign: 'left' }}>
          {(table === 'mix' ? [2, 3, 4, 5] : [table]).map(a => (
            <div key={a} style={{ marginBottom: 8 }}>
              {NUMS.map(b => (
                <button key={b} onClick={() => say(a, b)} style={{ display: 'block', width: '100%', textAlign: 'left', fontSize: '1.6rem', fontWeight: 800, padding: '4px 8px', borderRadius: 10 }}>
                  {a} × {b} = <b>{a * b}</b> 🔊
                </button>
              ))}
            </div>
          ))}
        </div>
      ) : (
        <>
          <div className="big">
            <div className="g" style={{ fontSize: '4rem' }} onClick={() => speak(`${q.a} times ${q.b}`)}>{q.a} × {q.b} = ?</div>
            <div className="h">🔥 {streak} &nbsp; ✅ {score.ok}/{score.total}</div>
          </div>
          <div className="row">
            {q.opts.map(o => <button key={o} className={'opt' + (wob === o ? ' wobble' : '')} onClick={() => answer(o)}>{o}</button>)}
          </div>
        </>
      )}
    </Frame>
  );
}

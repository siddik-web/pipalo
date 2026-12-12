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
  const [done, setDone] = useState(-1);
  const [streak, setStreak] = useState(0);
  const [score, setScore] = useState({ ok: 0, total: 0 });
  useEffect(() => { setQ(mk()); setStreak(0); setDone(-1); }, [table]);
  const say = (a: number, b: number) => speak(`${a} times ${b} is ${a * b}`);
  const answer = (o: number) => {
    if (isAdvancing()) return;
    if (o === q.ans) {
      setStreak(s => s + 1); setScore(s => ({ ok: s.ok + 1, total: s.total + 1 }));
      say(q.a, q.b); setDone(o); cheerThen(() => { setDone(-1); setQ(mk()); }, 2200);
    } else { wobbleSound(); setStreak(0); setScore(s => ({ ...s, total: s.total + 1 })); setWob(o); setTimeout(() => setWob(-1), 400); }
  };
  const [hit, setHit] = useState<string>('');
  const goal = 10, pct = Math.min(100, (score.ok / goal) * 100);
  const play = (a: number, b: number) => { setHit(`${a}x${b}`); say(a, b); setTimeout(() => setHit(''), 900); };
  const tint = (a: number) => `hsl(${(a * 36) % 360} 85% 94%)`;
  return (
    <Frame {...p}>
      <div className="tt-seg" role="tablist" aria-label="Mode">
        <button role="tab" aria-selected={mode === 'learn'} className={mode === 'learn' ? 'on' : ''} onClick={() => setMode('learn')}>📖 Learn</button>
        <button role="tab" aria-selected={mode === 'practice'} className={mode === 'practice' ? 'on' : ''} onClick={() => setMode('practice')}>🎯 Practice</button>
      </div>
      <div className="tt-picker" role="group" aria-label="Choose a table">
        {NUMS.map(n => <button key={n} className={'pill' + (table === n ? ' on' : '')} aria-pressed={table === n} aria-label={`Table of ${n}`} onClick={() => setTable(n)}>{n}</button>)}
        <button className={'pill tt-mix' + (table === 'mix' ? ' on' : '')} aria-pressed={table === 'mix'} onClick={() => setTable('mix')}>🎲 Mix</button>
      </div>
      {mode === 'learn' ? (
        <div className="tt-learn">
          <p className="tt-hint">Tap a row to hear it 🔊</p>
          {(table === 'mix' ? [2, 3, 4, 5] : [table]).map(a => (
            <section key={a} style={{ ['--tint' as string]: tint(a) }}>
              <h3>× {a} table</h3>
              <div className="tt-grid">
                {NUMS.map(b => (
                  <button key={b} className={'tt-row' + (hit === `${a}x${b}` ? ' hit' : '')} onClick={() => play(a, b)} aria-label={`${a} times ${b} equals ${a * b}`}>
                    <span>{a} × {b}</span><b>{a * b}</b>
                  </button>
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <>
          <div className="big">
            <div className="tt-progress" role="progressbar" aria-valuemin={0} aria-valuemax={goal} aria-valuenow={Math.min(score.ok, goal)}>
              <i style={{ width: pct + '%' }} />
              <span>{score.ok >= goal ? '🌟 Goal reached!' : `${score.ok}/${goal} correct`}</span>
            </div>
            <div className="g" style={{ fontSize: '4rem' }} onClick={() => speak(`${q.a} times ${q.b}`)}>{q.a} × {q.b} = {done >= 0 ? q.ans : '?'}</div>
            <div className="h">🔥 {streak} &nbsp; ✅ {score.ok}/{score.total}</div>
          </div>
          <div className="tt-opts">
            {q.opts.map(o => <button key={o} className={'opt' + (wob === o ? ' wobble bad' : '') + (done === o ? ' good' : '')} onClick={() => { if (done >= 0) return; answer(o); }}>{o}</button>)}
          </div>
        </>
      )}
    </Frame>
  );
}

import { useEffect, useRef, useState } from 'react';
import { Done, Frame, Props, nPairs, shuffle } from './Frame';
import { COLORS } from '../data/content';
import { speak, pop, wobbleSound, tone } from '../lib/speech';
import { cheer, cheerThen, isAdvancing } from '../lib/fx';
import { useStore } from '../store';
import { Pic } from '../ui/Pic';
import { Star } from '../ui/Icons';

const EMO = ['🐶', '🐱', '🐸', '🦁', '🐼', '🐵', '🐰', '🦊', '🐯', '🐷', '🐮', '🐙', '🍎', '🍌', '🚗', '⭐'];

/** Generic flip-and-match board. Each pair is two different faces that share a key. */
interface Face { key: string; label: string; say?: string }
function PairBoard({ p, faces, cols }: { p: Props; faces: (Face & { id: number })[]; cols: number }) {
  const [cards, setCards] = useState(faces);
  const [open, setOpen] = useState<number[]>([]);
  const [done, setDone] = useState<string[]>([]);
  const pairs = new Set(faces.map(f => f.key)).size;
  const flip = (i: number) => {
    const c = cards[i];
    if (open.length === 2 || open.includes(i) || done.includes(c.key)) return;
    const o = [...open, i]; setOpen(o); pop();
    if (c.say) speak(c.say);
    if (o.length === 2) {
      if (cards[o[0]].key === cards[o[1]].key) setTimeout(() => { cheer(done.length + 1 === pairs); setDone(d => [...d, c.key]); setOpen([]); }, 600);
      else setTimeout(() => { wobbleSound(); setOpen([]); }, 1000);
    }
  };
  const again = () => { setCards(shuffle(faces)); setDone([]); setOpen([]); };
  if (done.length === pairs) return <Frame {...p}><Done onAgain={again} onNext={p.onBack} /></Frame>;
  return (
    <Frame {...p} say={() => speak('Find the pairs')}>
      <div className="glyphs" style={{ gridTemplateColumns: `repeat(${cols},minmax(0,1fr))` }}>
        {cards.map((c, i) => {
          const up = open.includes(i) || done.includes(c.key);
          return <button key={c.id} className={'card' + (up ? '' : ' down')} style={{ fontWeight: 900 }} aria-label={up ? c.label : 'Hidden card'} onClick={() => flip(i)}>{up && c.label.includes('●')
            ? <span className="dots">{Array.from(c.label.replace(/ /g, ''), (_, k) => <i key={k} />)}</span>
            : <span className={c.label.length > 3 ? 'long' : undefined}>{up ? c.label : '?'}</span>}</button>;
        })}
      </div>
    </Frame>
  );
}
const pairsOf = (items: [string, string, string?][]) =>
  shuffle(items.flatMap(([key, a, b], i) => [{ id: i * 2, key, label: a, say: key }, { id: i * 2 + 1, key, label: b ?? a, say: key }]));

/** Match a number to the right amount of dots. */
export function NumberMatch(p: Props) {
  const age = useStore(s => s.age);
  const [faces] = useState(() => {
    const n = nPairs(age), max = age === '2-3' ? 5 : 10;
    const nums = shuffle(Array.from({ length: max }, (_, i) => i + 1)).slice(0, n);
    return pairsOf(nums.map(x => [String(x), String(x), '●'.repeat(x).replace(/(●{5})(?=●)/g, '$1 ')]));
  });
  return <PairBoard p={p} faces={faces} cols={4} />;
}

/** Match big letters to small letters. */
export function LetterMatch(p: Props) {
  const age = useStore(s => s.age);
  const [faces] = useState(() => {
    const ls = shuffle('ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')).slice(0, nPairs(age));
    return pairsOf(ls.map(l => [l, l, l.toLowerCase()]));
  });
  return <PairBoard p={p} faces={faces} cols={4} />;
}

/** Match a sum (or times fact) to its answer — good for 6-8. */
export function MathMatch(p: Props) {
  const [faces] = useState(() => {
    const used = new Set<number>(); const items: [string, string, string][] = [];
    while (items.length < 8) {
      const a = 2 + Math.floor(Math.random() * 9), b = 2 + Math.floor(Math.random() * 9);
      if (used.has(a * b)) continue; used.add(a * b);
      items.push([String(a * b), `${a}×${b}`, String(a * b)]);
    }
    return pairsOf(items);
  });
  return <PairBoard p={p} faces={faces} cols={4} />;
}

/** Simon-style colour sequence. */
export function ColorEcho(p: Props) {
  const age = useStore(s => s.age);
  const pads = COLORS.slice(0, age === '2-3' ? 3 : 4);
  const [seq, setSeq] = useState<number[]>([]);
  const [step, setStep] = useState(0);
  const [lit, setLit] = useState(-1);
  const [showing, setShowing] = useState(false);
  const [best, setBest] = useState(0);
  const timers = useRef<number[]>([]);
  const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const light = (i: number) => { setLit(i); tone(300 + i * 120, 0.25, 'triangle', 0.2); timers.current.push(window.setTimeout(() => setLit(-1), 420)); };
  const play = (s: number[]) => {
    clear(); setShowing(true); setStep(0);
    s.forEach((v, k) => timers.current.push(window.setTimeout(() => light(v), 700 + k * 700)));
    timers.current.push(window.setTimeout(() => setShowing(false), 700 + s.length * 700));
  };
  const add = (s: number[]) => { const n = [...s, Math.floor(Math.random() * pads.length)]; setSeq(n); play(n); };
  useEffect(() => { add([]); return clear; }, []);
  const tap = (i: number) => {
    if (showing || !seq.length) return;
    light(i);
    if (i !== seq[step]) { wobbleSound(); speak('Try again'); setSeq([]); timers.current.push(window.setTimeout(() => add([]), 900)); return; }
    if (step + 1 === seq.length) { cheer(); setBest(b => Math.max(b, seq.length)); timers.current.push(window.setTimeout(() => add(seq), 900)); }
    else setStep(step + 1);
  };
  return (
    <Frame {...p} say={() => speak('Watch, then tap the colors')}>
      <div className="row"><span className="pill" aria-live="polite"><span className="ico">{showing ? <Pic e="👀" /> : <Pic e="✋" />}</span></span><span className="pill score"><Star size={26} /> {best}</span></div>
      <div className="row">
        {pads.map((c, i) => (
          <button key={c.hex} className="swatch pad" aria-label={c.name} onClick={() => tap(i)}
            style={{ background: c.hex, width: 'min(38vw,160px)', height: 'min(38vw,160px)', opacity: lit === i ? 1 : 0.55, transform: lit === i ? 'scale(1.08)' : 'none', transition: 'all .15s' }} />
        ))}
      </div>
    </Frame>
  );
}

/** Look, hide, find the missing picture. */
export function WhatsMissing(p: Props) {
  const age = useStore(s => s.age);
  const n = age === '2-3' ? 3 : age === '4-5' ? 4 : 6;
  const mk = () => { const items = shuffle(EMO).slice(0, n + 3); const gone = Math.floor(Math.random() * n); return { shown: items.slice(0, n), gone, opts: shuffle([items[gone], ...items.slice(n, n + 2)]) }; };
  const [q, setQ] = useState(mk);
  const [phase, setPhase] = useState<'look' | 'ask'>('look');
  const [wob, setWob] = useState('');
  useEffect(() => { setPhase('look'); const t = setTimeout(() => setPhase('ask'), 2000 + n * 700); return () => clearTimeout(t); }, [q]);
  const target = q.shown[q.gone];
  const options = phase === 'ask' ? q.opts : [];
  return (
    <Frame {...p} say={() => speak('What is missing?')}>
      <div className="big">
        <div className="h ico lookico">{phase === 'look' ? <Pic e="👀" /> : '?'}</div>
        <div className="missrow">
          {q.shown.map((e, i) => phase === 'ask' && i === q.gone ? <span key={i} className="gap">?</span> : <Pic key={i} e={e} />)}
        </div>
      </div>
      {phase === 'ask' && (
        <div className="row">
          {options.map(o => (
            <button key={o} className={'opt' + (wob === o ? ' wobble' : '')}
              onClick={() => { if (isAdvancing()) return; if (o === target) { cheerThen(() => setQ(mk())); } else { wobbleSound(); setWob(o); setTimeout(() => setWob(''), 400); } }}>{<Pic e={o} />}</button>
          ))}
        </div>
      )}
    </Frame>
  );
}

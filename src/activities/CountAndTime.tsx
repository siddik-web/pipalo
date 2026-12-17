import { useEffect, useRef, useState } from 'react';
import { Frame, Props, rand, shuffle } from './Frame';
import { GameFrame } from './GameFrame';
import { useRounds, useSay } from './useRounds';
import { numberText, toBn } from '../data/content';
import { speak, pop } from '../lib/speech';
import { cheer, isAdvancing } from '../lib/fx';
import { useStore } from '../store';
import { Pic } from '../ui/Pic';

const COUNT = ['🍎', '🍌', '🐟', '🦆', '⭐', '🐞', '🍊', '🦋', '🦁', '🎈'];
/** Touch every picture once to count it, then pick the number. */
export function TapCount(p: Props) {
  const { lang, say } = useSay();
  const max = useStore(s => s.age) === '6-8' ? 15 : 9;
  const r = useRounds(p.activity.id, () => {
    const n = 3 + Math.floor(Math.random() * (max - 2));
    const near = shuffle([n - 2, n - 1, n + 1, n + 2].filter(x => x > 0)).slice(0, 2);
    return { n, e: rand(COUNT), opts: shuffle([n, ...near]) };
  });
  const [order, setOrder] = useState<number[]>([]);
  const ready = order.length === r.q.n;
  const ask = () => ready ? say('How many are there?', 'মোট কয়টা?') : say('Tap each picture to count', 'প্রতিটি ছবিতে চাপ দিয়ে গোনো');
  useEffect(() => setOrder([]), [r.q]);
  useEffect(() => { ask(); }, []);
  const cols = r.q.n <= 4 ? 2 : r.q.n <= 9 ? 3 : 4;
  return (
    <GameFrame {...p} r={r} say={ask}>
      <div className="big tc" style={{ '--cols': cols, '--rows': Math.ceil(r.q.n / cols) } as React.CSSProperties}>
        {Array.from({ length: r.q.n }, (_, i) => {
          const k = order.indexOf(i);
          return (
            <button key={i} className={'tc-item' + (k >= 0 ? ' on' : '')} aria-label={k >= 0 ? `Counted ${k + 1}` : 'Count this one'} disabled={k >= 0}
              onClick={() => { const next = [...order, i]; setOrder(next); speak(numberText(next.length, lang), lang, 1); }}>
              <Pic e={r.q.e} />{k >= 0 && <b>{numberText(k + 1, lang)}</b>}
            </button>
          );
        })}
      </div>
      <div className="row" style={{ visibility: ready ? 'visible' : 'hidden' }}>
        {r.q.opts.map(o => (
          <button key={o} className={'opt lt-opt' + (r.wob === String(o) ? ' wobble' : '')}
            onClick={() => { if (isAdvancing()) return; if (o === r.q.n) { speak(numberText(o, lang), lang); r.win(); } else r.slip(String(o)); }}>{numberText(o, lang)}</button>
        ))}
      </div>
    </GameFrame>
  );
}

const PAT = ['🔴', '🔵', '🟢', '🟡', '🟣', '⭐', '🍎', '🐟', '🌼', '🍌'];
const KINDS = { easy: ['AB', 'AB', 'AAB', 'ABB'], hard: ['AAB', 'ABB', 'ABC', 'ABC', 'ABBC'] };
/** What comes next? */
export function Patterns(p: Props) {
  const { say } = useSay();
  const older = useStore(s => s.age) === '6-8';
  const r = useRounds(p.activity.id, n => {
    const kind = (older ? KINDS.hard : KINDS.easy)[n % (older ? 5 : 4)];
    const pics = shuffle(PAT), at = (i: number) => pics['ABC'.indexOf(kind[i % kind.length])];
    const len = kind.length * 2 + Math.floor(Math.random() * kind.length);
    return { row: Array.from({ length: len }, (_, i) => at(i)), answer: at(len), opts: shuffle(pics.slice(0, 3)) };
  });
  const [full, setFull] = useState(false);
  useEffect(() => setFull(false), [r.q]);
  const ask = () => say('What comes next?', 'এরপর কোনটি আসবে?');
  useEffect(() => { ask(); }, []);
  return (
    <GameFrame {...p} r={r} say={ask}>
      <div className="big patrow">{r.q.row.map((e, i) => <Pic key={i} e={e} />)}{full ? <Pic e={r.q.answer} className="pop" /> : <span className="gap">?</span>}</div>
      <div className="row">
        {r.q.opts.map(o => (
          <button key={o} className={'opt lt-opt' + (r.wob === o ? ' wobble' : '')} aria-label={o}
            onClick={() => { if (isAdvancing()) return; if (o === r.q.answer) { setFull(true); r.win(); } else r.slip(o); }}><Pic e={o} /></button>
        ))}
      </div>
    </GameFrame>
  );
}

const BN_HOUR = ['', 'একটা', 'দুইটা', 'তিনটা', 'চারটা', 'পাঁচটা', 'ছয়টা', 'সাতটা', 'আটটা', 'নয়টা', 'দশটা', 'এগারোটা', 'বারোটা'];
const BN_NUM = ['', 'এক', 'দুই', 'তিন', 'চার', 'পাঁচ', 'ছয়', 'সাত', 'আট', 'নয়', 'দশ', 'এগারো', 'বারো'];
const EN_NUM = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
/** Half hours counted from 12:00, so 0 is 12:00 and 7 is 3:30. */
const hourOf = (t: number) => Math.floor(t / 2) || 12;
const enTime = (t: number) => t % 2 ? `half past ${EN_NUM[hourOf(t)]}` : `${EN_NUM[hourOf(t)]} o'clock`;
const bnTime = (t: number) => t === 1 ? 'সাড়ে বারোটা' : t === 3 ? 'দেড়টা' : t === 5 ? 'আড়াইটা' : t % 2 ? `সাড়ে ${BN_NUM[hourOf(t)]}টা` : BN_HOUR[hourOf(t)];
/** Turn the short hand to the time shown. Ages 4-5 use whole hours, 6-8 also half hours. */
export function ClockGame(p: Props) {
  const { lang, say } = useSay();
  const step = useStore(s => s.age) === '6-8' ? 1 : 2;
  const prev = useRef(-1);
  const r = useRounds(p.activity.id, () => {
    let t = prev.current;
    while (t === prev.current || t === 0) t = Math.floor(Math.random() * (24 / step)) * step;
    prev.current = t;
    return t;
  });
  const [t, setT] = useState(0);
  const now = useRef(0);
  const drag = useRef(false);
  const num = (n: number | string) => lang === 'bn' ? toBn(n as number) : String(n);
  const ask = () => say(`Turn the short hand to ${enTime(r.q)}`, `ছোট কাঁটা ঘুরিয়ে ${bnTime(r.q)} বাজাও`);
  useEffect(() => { set(0, true); ask(); }, [r.q]);
  const set = (v: number, quiet = false) => { if (v !== now.current && !quiet) pop(); now.current = v; setT(v); };
  const aim = (e: React.PointerEvent<SVGSVGElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    const deg = (Math.atan2(e.clientX - b.left - b.width / 2, b.top + b.height / 2 - e.clientY) * 180) / Math.PI;
    set((Math.round(((deg + 360) % 360) / (15 * step)) * step) % 24);
  };
  const check = () => { if (isAdvancing()) return; if (now.current === r.q) { say(enTime(r.q), bnTime(r.q)); r.win(1900); } else r.slip('clock'); };
  const turn = (d: number) => { if (!isAdvancing()) set((now.current + d + 24) % 24); };
  return (
    <GameFrame {...p} r={r} say={ask}>
      <div className="big clocktime"><div className="g">{num(hourOf(r.q))}:{num(r.q % 2 ? '30' : '00')}</div></div>
      <svg className={'clock' + (r.wob ? ' wobble' : '')} viewBox="0 0 240 240" role="slider" tabIndex={0} aria-label="Short hand" aria-valuemin={0} aria-valuemax={23} aria-valuenow={t} aria-valuetext={enTime(t)}
        onKeyDown={e => { if (e.key === 'ArrowRight' || e.key === 'ArrowUp') turn(step); else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') turn(-step); else if (e.key === 'Enter' || e.key === ' ') check(); else return; e.preventDefault(); }}
        onPointerDown={e => { if (isAdvancing()) return; e.currentTarget.setPointerCapture(e.pointerId); drag.current = true; aim(e); }}
        onPointerMove={e => { if (drag.current) aim(e); }}
        onPointerUp={() => { if (drag.current) { drag.current = false; check(); } }}
        onPointerCancel={() => { drag.current = false; }}>
        <circle cx="120" cy="124" r="110" fill="var(--lip)" /><circle cx="120" cy="118" r="110" fill="var(--face)" /><circle cx="120" cy="118" r="94" fill="#fff" />
        {Array.from({ length: 12 }, (_, i) => { const a = ((i + 1) * Math.PI) / 6; return <text key={i} x={120 + 76 * Math.sin(a)} y={118 - 76 * Math.cos(a)} textAnchor="middle" dominantBaseline="central" fontSize="23" fontWeight="900" fill="#27415A">{num(i + 1)}</text>; })}
        <circle cx="96" cy="142" r="5" fill="#27415A" /><circle cx="144" cy="142" r="5" fill="#27415A" /><path d="M108 156q12 12 24 0" fill="none" stroke="#27415A" strokeWidth="5" strokeLinecap="round" />
        <g strokeLinecap="round">
          <line x1="120" y1="118" x2="120" y2="62" stroke="#2B8FD6" strokeWidth="7" transform={`rotate(${(t % 2) * 180} 120 118)`} />
          <line x1="120" y1="118" x2="120" y2="76" stroke="#E0486B" strokeWidth="13" transform={`rotate(${t * 15} 120 118)`} />
        </g>
        <circle cx="120" cy="118" r="9" fill="#27415A" />
      </svg>
    </GameFrame>
  );
}

const PARTS = [
  { en: 'Morning. The sun comes up.', bn: 'সকাল। সূর্য উঠছে।', sky: ['#FFCF8A', '#AEE3FF'], x: 18, y: 56, ico: '🐓' },
  { en: 'Noon. The sun is high.', bn: 'দুপুর। সূর্য মাথার ওপরে।', sky: ['#4CC9F0', '#D6F3FF'], x: 50, y: 16, ico: '☀️' },
  { en: 'Evening. The sun goes down.', bn: 'সন্ধ্যা। সূর্য ডুবে যাচ্ছে।', sky: ['#7B5BB5', '#FF9E7A'], x: 82, y: 58, ico: '🐦' },
  { en: 'Night. The moon and stars are out.', bn: 'রাত। আকাশে চাঁদ আর তারা।', sky: ['#1B2358', '#5A4FA3'], x: 50, y: 18, ico: '🌙' }
];
/** Tap the sky, or a button, to move through the day. Seeing all four earns a star. */
export function DayNight(p: Props) {
  const { say } = useSay();
  const [i, setI] = useState(0);
  const seen = useRef(new Set([0]));
  const timer = useRef<number>();
  const show = (n: number) => {
    setI(n);
    seen.current.add(n);
    const all = seen.current.size === 4;
    say(PARTS[n].en, PARTS[n].bn);
    if (all) { seen.current = new Set([n]); timer.current = window.setTimeout(() => cheer(), 2600); }
  };
  useEffect(() => { show(0); return () => clearTimeout(timer.current); }, []);
  const d = PARTS[i], night = i === 3;
  return (
    <Frame {...p} say={() => say(d.en, d.bn)}>
      <button className="big sky" aria-label={d.en} style={{ background: `linear-gradient(${d.sky[0]}, ${d.sky[1]})` }} onClick={() => show((i + 1) % 4)}>
        {night && [[12, 14], [28, 34], [72, 12], [88, 30], [80, 48], [16, 52]].map(([x, y]) => <span key={x} className="sky-star" style={{ left: `${x}%`, top: `${y}%` }}><Pic e="⭐" /></span>)}
        <span className="sky-sun" style={{ left: `${d.x}%`, top: `${d.y}%` }}><Pic e={night ? '🌙' : '☀️'} /></span>
        <svg viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30Q50 4 100 26T200 18V60H0Z" fill={night ? '#1F5A4A' : '#5CCB7A'} /></svg>
        <span className="sky-tree"><Pic e="🌳" /></span>
      </button>
      <div className="row">
        {PARTS.map((x, n) => <button key={n} className={'opt sky-opt' + (n === i ? ' lit' : '')} aria-label={x.en} aria-pressed={n === i} onClick={() => show(n)}><Pic e={x.ico} /></button>)}
      </div>
    </Frame>
  );
}

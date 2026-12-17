import { useEffect, useRef, useState } from 'react';
import { Done, Frame, Props, rand, shuffle } from './Frame';
import { GameFrame } from './GameFrame';
import { useRounds, useSay } from './useRounds';
import { ANIMALS, FIRST_WORDS } from '../data/content';
import { pop } from '../lib/speech';
import { cheer, cheerThen, isAdvancing } from '../lib/fx';
import { useStore } from '../store';
import { Pic, hasPic } from '../ui/Pic';
import { Star } from '../ui/Icons';
import { GAME_ART as G } from '../ui/gameArt';

const SHAPED = ['🐱', '🐰', '🐘', '🐟', '🦋', '🍎', '🍌', '🍇', '🌳', '☂️', '🚗', '⛵', '✈️', '👑', '🎩', '☕', '👟', '🪁', '🐙', '🦓', '🐍'];
export function ShadowMatch(p: Props) {
  const { say } = useSay();
  const r = useRounds(p.activity.id, () => { const opts = shuffle(SHAPED).slice(0, 3); return { opts, t: rand(opts) }; });
  const [lit, setLit] = useState(false);
  useEffect(() => setLit(false), [r.q]);
  const ask = () => say('Whose shadow is this?', 'এটা কীসের ছায়া?');
  useEffect(() => { ask(); }, []);
  return (
    <GameFrame {...p} r={r} say={ask}>
      <div className="big"><div className={'art shadow' + (lit ? ' lit' : '')}><Pic e={r.q.t} /></div></div>
      <div className="row">
        {r.q.opts.map(o => (
          <button key={o} className={'opt lt-opt' + (r.wob === o ? ' wobble' : '')} aria-label={o}
            onClick={() => { if (isAdvancing()) return; if (o === r.q.t) { setLit(true); r.win(); } else r.slip(o); }}><Pic e={o} /></button>
        ))}
      </div>
    </GameFrame>
  );
}

interface Bin { en: string; bn: string; sign: string; color: string; items: string[] }
const words = (k: string, skip: string[] = []) => FIRST_WORDS[k].map(w => w.e).filter(e => hasPic(e) && !skip.includes(e));
const KIND_BINS: Bin[] = [
  { en: 'animals', bn: 'প্রাণী', sign: '🐶', color: '#FFB547', items: ['🐱', '🐟', '🐮', '🐘', '🐰', '🦁'] },
  { en: 'food', bn: 'খাবার', sign: '🍎', color: '#FF8FA8', items: ['🍌', '🍞', '🍚', '🥛', '🥭', '🍇'] },
  { en: 'things that go', bn: 'গাড়ি ও যানবাহন', sign: '🚌', color: '#7CC4FF', items: words('Vehicles', ['🚌']) },
  { en: 'clothes', bn: 'জামাকাপড়', sign: '👕', color: '#B9A0FF', items: words('Clothes', ['👕']) }
];
const COLOR_BINS: Bin[] = [
  { en: 'red', bn: 'লাল', sign: '🔴', color: '#FF7A7E', items: ['🍎', '🐞', '🎈'] },
  { en: 'green', bn: 'সবুজ', sign: '🟢', color: '#5CCB7A', items: ['🐸', '🌳', '🌱'] },
  { en: 'yellow', bn: 'হলুদ', sign: '🟡', color: '#FFE14D', items: ['🍌', '⭐', '🐤'] }
];
/** Drag each picture into its basket, or tap the picture and then the basket. Rounds alternate between kinds and colors. */
export function Baskets(p: Props) {
  const { lang, say } = useSay();
  const r = useRounds(p.activity.id, n => {
    const bins = shuffle(n % 2 ? COLOR_BINS : KIND_BINS).slice(0, 2);
    return { bins, items: shuffle(bins.flatMap((b, i) => shuffle(b.items).slice(0, 2).map(e => ({ e, bin: i })))) };
  }, 4);
  const [put, setPut] = useState<Record<string, number>>({});
  const [sel, setSel] = useState('');
  const [drag, setDrag] = useState<{ e: string; x: number; y: number; dx: number; dy: number } | null>(null);
  const ask = () => { const [a, b] = r.q.bins; say(`Put ${a.en} in one basket and ${b.en} in the other`, `এক ঝুড়িতে ${a.bn}, আরেক ঝুড়িতে ${b.bn} রাখো`); };
  useEffect(() => { setPut({}); setSel(''); setDrag(null); ask(); }, [r.q, lang]);
  const drop = (e: string, bin: number) => {
    if (isAdvancing() || e in put) return;
    setSel('');
    if (r.q.items.find(x => x.e === e)!.bin !== bin) { r.slip(e); return; }
    pop();
    const next = { ...put, [e]: bin };
    setPut(next);
    if (Object.keys(next).length === r.q.items.length) r.win();
  };
  return (
    <GameFrame {...p} r={r} say={ask}>
      <div className="bk-items">
        {r.q.items.map(({ e }) => {
          const d = drag?.e === e ? drag : null;
          return (
            <button key={e} className={'opt bk-item' + (e in put ? ' gone' : '') + (sel === e ? ' sel' : '') + (r.wob === e ? ' wobble' : '') + (d ? ' drag' : '')} aria-label={e} aria-pressed={sel === e} disabled={e in put}
              style={d ? { transform: `translate(${d.dx}px,${d.dy}px) scale(1.1)` } : undefined}
              onClick={() => setSel(e)}
              onPointerDown={ev => { if (isAdvancing()) return; ev.currentTarget.setPointerCapture(ev.pointerId); setDrag({ e, x: ev.clientX, y: ev.clientY, dx: 0, dy: 0 }); }}
              onPointerMove={ev => { if (d) setDrag({ ...d, dx: ev.clientX - d.x, dy: ev.clientY - d.y }); }}
              onPointerCancel={() => setDrag(null)}
              onPointerUp={ev => {
                if (!d) return;
                setDrag(null);
                if (Math.hypot(d.dx, d.dy) < 12) return;
                const hit = document.elementsFromPoint(ev.clientX, ev.clientY).map(x => x.closest<HTMLElement>('[data-bin]')).find(Boolean);
                if (hit) drop(e, +hit.dataset.bin!);
              }}><Pic e={e} /></button>
          );
        })}
      </div>
      <div className="bk-bins">
        {r.q.bins.map((b, i) => (
          <button key={b.en} data-bin={i} className="bk-bin" aria-label={`Basket for ${b.en}`} onClick={() => sel ? drop(sel, i) : say(b.en, b.bn)}>
            <span className="bk-in">{r.q.items.filter(x => put[x.e] === i).map(x => <Pic key={x.e} e={x.e} />)}</span>
            <svg viewBox="0 0 120 120" aria-hidden="true"><G.Basket color={b.color} /></svg>
            <span className="bk-sign"><Pic e={b.sign} /></span>
          </button>
        ))}
      </div>
    </GameFrame>
  );
}

const PAINT = { r: { en: 'Red', bn: 'লাল', hex: '#FF5A5F' }, y: { en: 'Yellow', bn: 'হলুদ', hex: '#FFD93D' }, b: { en: 'Blue', bn: 'নীল', hex: '#3A86FF' }, w: { en: 'White', bn: 'সাদা', hex: '#FFFFFF' } } as const;
type Paint = keyof typeof PAINT;
const MIX: Record<string, { en: string; bn: string; hex: string }> = {
  ry: { en: 'Orange', bn: 'কমলা', hex: '#FF9A3C' }, by: { en: 'Green', bn: 'সবুজ', hex: '#3DBB6C' }, br: { en: 'Purple', bn: 'বেগুনি', hex: '#9B5DE5' },
  rw: { en: 'Pink', bn: 'গোলাপি', hex: '#FFA6B8' }, bw: { en: 'Light blue', bn: 'আকাশি', hex: '#A5D3FF' }
};
/** Pour two paints into the bucket and see what they make. Finding all five mixes finishes the game. */
export function ColorMix(p: Props) {
  const { say } = useSay();
  const [pour, setPour] = useState<Paint[]>([]);
  const [found, setFound] = useState<string[]>([]);
  const [done, setDone] = useState(false);
  const timer = useRef<number>();
  const ask = () => say('Tap two colors to mix them', 'দুটি রঙে চাপ দাও, দেখো কী রং হয়');
  useEffect(() => { ask(); return () => clearTimeout(timer.current); }, []);
  const key = [...pour].sort().join('');
  const made = pour.length === 2 ? MIX[key] : null;
  const add = (c: Paint) => {
    if (isAdvancing()) return;
    clearTimeout(timer.current);
    pop();
    if (pour.length !== 1) { setPour([c]); say(PAINT[c].en, PAINT[c].bn); return; }
    if (pour[0] === c) { say(PAINT[c].en, PAINT[c].bn); return; }
    const two: Paint[] = [pour[0], c], k = [...two].sort().join(''), m = MIX[k];
    if (!m) { setPour([c]); say(PAINT[c].en, PAINT[c].bn); return; } // yellow and white look the same as yellow
    setPour(two);
    const a = PAINT[two[0]], b = PAINT[c];
    say(`${a.en} and ${b.en} make ${m.en}`, `${a.bn} আর ${b.bn} মিলে ${m.bn}`);
    if (found.includes(k)) return;
    const all = [...found, k];
    setFound(all);
    timer.current = window.setTimeout(() => { if (all.length === 5) cheerThen(() => setDone(true)); else cheer(); }, 2400);
  };
  if (done) return <Frame {...p} bump={false}><Done onAgain={() => { setDone(false); setFound([]); setPour([]); }} onNext={p.onBack} /></Frame>;
  const paint = made?.hex ?? (pour[0] ? PAINT[pour[0]].hex : '#EEF3F8');
  return (
    <Frame {...p} say={ask}>
      <div className="row cm-found" aria-label={`${found.length} of 5 mixes found`}>
        {Object.entries(MIX).map(([k, m]) => <span key={k} style={found.includes(k) ? { background: m.hex, borderStyle: 'solid' } : undefined}>{!found.includes(k) && '?'}</span>)}
      </div>
      <div className="big"><div className="art cm-bucket" key={key}><svg className="pic" viewBox="0 0 120 120" aria-hidden="true"><G.Bucket paint={paint} /></svg></div></div>
      <div className="row">
        {(Object.keys(PAINT) as Paint[]).map(c => <button key={c} className={'swatch cm-paint' + (pour.includes(c) ? ' sel' : '')} aria-label={PAINT[c].en} style={{ background: PAINT[c].hex }} onClick={() => add(c)} />)}
      </div>
    </Frame>
  );
}

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const HIDERS = ANIMALS.map(a => a.emoji).filter(hasPic);
/** Watch which hat the animal goes under, follow the hats, then tap the right one. */
export function HatHide(p: Props) {
  const { say } = useSay();
  const older = useStore(s => s.age) === '6-8';
  const r = useRounds(p.activity.id, () => ({ e: rand(HIDERS), hat: Math.floor(Math.random() * 3) }));
  const [slot, setSlot] = useState([0, 1, 2]); // slot[hat] = place on the table
  const [phase, setPhase] = useState<'show' | 'mix' | 'ask' | 'found'>('show');
  const timers = useRef<number[]>([]);
  // With reduced motion the hats jump instead of sliding, so each gets its own color to follow.
  const tint = useRef(still() ? ['#B77CFF', '#4CC9F0', '#FF8A5B'] : ['#8A6BFF', '#8A6BFF', '#8A6BFF']).current;
  const ask = () => say('Where is the animal hiding?', 'প্রাণীটি কোন টুপির নিচে?');
  useEffect(() => {
    if (r.stars) return;
    const at = (ms: number, f: () => void) => timers.current.push(window.setTimeout(f, ms));
    setPhase('show'); setSlot([0, 1, 2]);
    say('Watch the hats', 'টুপিগুলো ভালো করে দেখো');
    const swaps = (older ? 4 : 2) + r.round, gap = older ? 520 : 750;
    at(1900, () => setPhase('mix'));
    for (let k = 0; k < swaps; k++) at(2600 + k * gap, () => setSlot(s => { const [a, b] = shuffle([0, 1, 2]); const n = [...s]; [n[a], n[b]] = [n[b], n[a]]; return n; }));
    at(2600 + swaps * gap + 200, () => { setPhase('ask'); ask(); });
    return () => { timers.current.forEach(clearTimeout); timers.current = []; };
  }, [r.q, r.stars]);
  const pick = (h: number) => {
    if (phase !== 'ask' || isAdvancing()) return;
    if (h === r.q.hat) { setPhase('found'); r.win(1800); } else r.slip('h' + h);
  };
  return (
    <GameFrame {...p} r={r} say={() => { if (phase === 'ask') ask(); }}>
      <div className="big hats" data-phase={phase}>
        {[0, 1, 2].map(h => {
          const up = h === r.q.hat && (phase === 'show' || phase === 'found');
          return (
            <button key={h} className={'hat' + (up ? ' up' : '') + (r.wob === 'h' + h ? ' wob' : '')} aria-label={`Hat ${slot[h] + 1}`} disabled={phase !== 'ask'} style={{ left: `${slot[h] * 33.333}%` }} onClick={() => pick(h)}>
              {up && <span className="hat-in"><Pic e={r.q.e} /></span>}
              <svg viewBox="0 0 120 110" aria-hidden="true"><G.TopHat color={tint[h]} /></svg>
            </button>
          );
        })}
      </div>
      <div className="row"><span className="pill ico" aria-hidden="true">{phase === 'ask' ? <Pic e="✋" /> : phase === 'found' ? <Star size={30} /> : <Pic e="👀" />}</span></div>
    </GameFrame>
  );
}

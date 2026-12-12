import { useEffect, useRef, useState } from 'react';
import { Frame, Props, rand, shuffle } from './Frame';
import { COLORS, ANIMALS, BODY_PARTS, LANG_NAME, Lang, SHAPES, FIRST_WORDS, enUpper, numberText } from '../data/content';
import { speak, wobbleSound, pop, preloadSpeech, playSound, preloadSounds } from '../lib/speech';
import { Reel } from './Reel';
import { cheer, cheerThen, isAdvancing } from '../lib/fx';
import { useStore } from '../store';

export function ColorTap(p: Props) {
  const mk = () => { const t = rand(COLORS); return { t, opts: shuffle([t, ...shuffle(COLORS.filter(c => c !== t)).slice(0, 3)]) }; };
  const [q, setQ] = useState(mk);
  const [wob, setWob] = useState('');
  useEffect(() => { speak(q.t.name); }, [q]);
  return (
    <Frame {...p}>
      <div className="big"><div className="g" style={{ fontSize: '3rem' }}>{q.t.name}</div>
        <button className="pill" aria-label="Listen" onClick={() => speak(q.t.name)}>🔊</button></div>
      <div className="row">
        {q.opts.map(o => (
          <button key={o.hex} className={'swatch' + (wob === o.hex ? ' wobble' : '')} style={{ background: o.hex, width: 'min(40vw,170px)', height: 'min(40vw,170px)' }}
            onClick={() => { if (isAdvancing()) return; if (o === q.t) { cheerThen(() => setQ(mk())); } else { wobbleSound(); setWob(o.hex); setTimeout(() => setWob(''), 400); } }} />
        ))}
      </div>
    </Frame>
  );
}

interface B { id: number; x: number; size: number; dur: number; label: string; c: string }
export function BubblePop(p: Props) {
  const toddler = useStore(s => s.age === '2-3');
  const [bs, setBs] = useState<B[]>([]);
  const [score, setScore] = useState(0);
  const id = useRef(0);
  const timers = useRef<number[]>([]);
  useEffect(() => {
    const t = setInterval(() => {
      const n = ++id.current;
      const label = Math.random() < 0.5 ? rand(enUpper).g : String(1 + Math.floor(Math.random() * 10));
      const b: B = { id: n, x: 5 + Math.random() * 80, size: toddler ? 120 + Math.random() * 50 : 70 + Math.random() * 50, dur: toddler ? 10 + Math.random() * 4 : 6 + Math.random() * 4, label, c: rand(COLORS).hex };
      setBs(x => [...x.slice(-12), b]);
      timers.current.push(window.setTimeout(() => setBs(x => x.filter(y => y.id !== n)), b.dur * 1000));
    }, toddler ? 1400 : 900);
    return () => { clearInterval(t); timers.current.forEach(clearTimeout); };
  }, [toddler]);
  const popIt = (b: B) => {
    pop(); speak(b.label, 'en', 1);
    setBs(x => x.filter(y => y.id !== b.id));
    setScore(s => { const n = s + 1; if (n % 5 === 0) cheer(); return n; });
  };
  return (
    <Frame {...p}>
      <div className="row"><span className="pill" aria-live="polite">🫧 {score}</span></div>
      <div className="stage">
        {bs.map(b => (
          <button key={b.id} className="bubble" aria-label={b.label} style={{ left: b.x + '%', width: b.size, height: b.size, animationDuration: b.dur + 's', ['--c' as any]: b.c }}
            onPointerDown={() => popIt(b)}>{b.label}</button>
        ))}
      </div>
    </Frame>
  );
}

const EMO = ['🐶', '🐱', '🐸', '🦁', '🐼', '🐵', '🐰', '🦊', '🐯', '🐷', '🐮', '🐙'];
export function Memory(p: Props) {
  const age = useStore(s => s.age);
  const pairs = age === '2-3' ? 3 : age === '4-5' ? 6 : 8;
  const deal = () => shuffle(shuffle(EMO).slice(0, pairs).flatMap((e, i) => [{ id: i * 2, e }, { id: i * 2 + 1, e }]));
  const [cards, setCards] = useState(deal);
  const [open, setOpen] = useState<number[]>([]);
  const [done, setDone] = useState<string[]>([]);
  const flip = (i: number) => {
    if (open.length === 2 || open.includes(i) || done.includes(cards[i].e)) return;
    const o = [...open, i]; setOpen(o); pop();
    if (o.length === 2) {
      if (cards[o[0]].e === cards[o[1]].e) { setTimeout(() => { cheer(); setDone(d => [...d, cards[o[0]].e]); setOpen([]); }, 500); }
      else setTimeout(() => { wobbleSound(); setOpen([]); }, 900);
    }
  };
  const won = done.length === pairs;
  return (
    <Frame {...p}>
      <div className="glyphs" style={{ gridTemplateColumns: 'repeat(4,1fr)' }}>
        {cards.map((c, i) => {
          const up = open.includes(i) || done.includes(c.e);
          return <button key={c.id} className={'card' + (up ? '' : ' down')} onClick={() => flip(i)}>{up ? c.e : '?'}</button>;
        })}
      </div>
      {won && <div className="row"><button className="pill on" onClick={() => { setCards(deal()); setDone([]); setOpen([]); }}>🎉 Again</button></div>}
    </Frame>
  );
}

export function AnimalSounds(p: Props) {
  const timer = useRef<number>();
  const url = (f: string) => `${import.meta.env.BASE_URL}sounds/${f}`;
  useEffect(() => { preloadSpeech(ANIMALS.map(a => a.name)); preloadSounds(ANIMALS.filter(a => a.file).map(a => url(a.file!))); }, []);
  useEffect(() => () => clearTimeout(timer.current), []);
  const say = (i: number) => {
    const a = ANIMALS[i];
    clearTimeout(timer.current);
    if (!a.file) { speak(`${a.name}. ${a.sound}!`, 'en', 0.9); return; }
    speak(a.name, 'en', 0.9);
    // Call plays right after the name; a newer swipe/tap clears this timer and cancels the sound.
    timer.current = window.setTimeout(() => playSound(url(a.file!), () => speak(`${a.sound}!`, 'en', 0.9)), 700);
  };
  return (
    <Reel {...p} count={ANIMALS.length} onActive={say} onTap={say}
      render={i => <><div className="em">{ANIMALS[i].emoji}</div><div className="h">{ANIMALS[i].name}</div><div className="h">{ANIMALS[i].sound}!</div></>} />
  );
}

function ShapeSvg({ name, fill, size = 96 }: { name: string; fill: string; size?: number }) {
  const s = 100;
  const star = Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 22 : 48, a = (Math.PI / 5) * i - Math.PI / 2; return `${50 + r * Math.cos(a)},${52 + r * Math.sin(a)}`; }).join(' ');
  return (
    <svg viewBox={`0 0 ${s} ${s}`} width={size} height={size}>
      {name === 'Circle' && <circle cx="50" cy="50" r="42" fill={fill} />}
      {name === 'Square' && <rect x="10" y="10" width="80" height="80" rx="6" fill={fill} />}
      {name === 'Triangle' && <polygon points="50,8 94,90 6,90" fill={fill} />}
      {name === 'Rectangle' && <rect x="4" y="25" width="92" height="50" rx="6" fill={fill} />}
      {name === 'Star' && <polygon points={star} fill={fill} />}
      {name === 'Heart' && <path d="M50 88 C10 56 6 28 28 18 C40 13 48 20 50 28 C52 20 60 13 72 18 C94 28 90 56 50 88Z" fill={fill} />}
    </svg>
  );
}
export function Shapes(p: Props) {
  const size = Math.round(Math.min(window.innerWidth * 0.6, window.innerHeight * 0.34));
  const say = (i: number) => speak(SHAPES[i].name);
  return (
    <Reel {...p} count={SHAPES.length} onActive={say} onTap={say}
      render={i => <><ShapeSvg name={SHAPES[i].name} fill="#fff" size={size} /><div className="h">{SHAPES[i].name}</div></>} />
  );
}

export function BasicMath(p: Props) {
  const age = useStore(s => s.age);
  const mk = () => {
    const small = age !== '6-8';
    const ops = small ? ['+', '-'] : ['+', '-', '×', '÷'];
    const op = rand(ops);
    let a = 1 + Math.floor(Math.random() * (small ? 5 : 10)), b = 1 + Math.floor(Math.random() * (small ? 4 : 9));
    if (op === '-' && b > a) [a, b] = [b, a];
    if (op === '÷') { a = a * b; }
    const ans = op === '+' ? a + b : op === '-' ? a - b : op === '×' ? a * b : a / b;
    const opts = shuffle([ans, ...shuffle([ans + 1, ans - 1, ans + 2, ans + 3].filter(x => x >= 0)).slice(0, 3)]);
    return { a, b, op, ans, opts };
  };
  const [q, setQ] = useState(mk);
  const [wob, setWob] = useState(-1);
  const dots = (n: number) => '🍎'.repeat(Math.min(n, 12));
  return (
    <Frame {...p}>
      <div className="big">
        <div className="g" style={{ fontSize: '4rem' }}>{q.a} {q.op} {q.b} = ?</div>
        {(q.op === '+' || q.op === '-') && <div style={{ fontSize: '1.8rem' }}>{dots(q.a)} {q.op} {dots(q.b)}</div>}
      </div>
      <div className="row">
        {q.opts.map(o => (
          <button key={o} className={'opt' + (wob === o ? ' wobble' : '')}
            onClick={() => { if (isAdvancing()) return; if (o === q.ans) { speak(numberText(o, 'en')); cheerThen(() => setQ(mk())); } else { wobbleSound(); setWob(o); setTimeout(() => setWob(-1), 400); } }}>{o}</button>
        ))}
      </div>
    </Frame>
  );
}

const ROUNDS = 8;
const starsFor = (mistakes: number) => (mistakes <= 1 ? 3 : mistakes <= 3 ? 2 : 1);
const ALL_WORDS = Object.values(FIRST_WORDS).flat();
const mkRound = () => {
  const t = rand(ALL_WORDS);
  return { t, opts: shuffle([t, ...shuffle(ALL_WORDS.filter(w => w.w !== t.w)).slice(0, 2)]) };
};

/** Hear a word, touch its picture. Eight rounds, then 1 to 3 stars: three for at most one slip. */
export function ListenTouch(p: Props) {
  const setBest = useStore(s => s.setBest);
  const [round, setRound] = useState(mkRound);
  const [i, setI] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [missed, setMissed] = useState(false);
  const [wob, setWob] = useState('');
  const [done, setDone] = useState(0);
  useEffect(() => { preloadSpeech(ALL_WORDS.map(w => w.w)); }, []);
  useEffect(() => { if (!done) speak(round.t.w); }, [round, done]);
  const again = () => { setI(0); setMistakes(0); setMissed(false); setDone(0); setRound(mkRound()); };
  const pick = (w: { w: string }) => {
    if (isAdvancing()) return;
    if (w.w === round.t.w) {
      if (i + 1 >= ROUNDS) {
        const n = starsFor(mistakes);
        setBest(p.activity.id, n);
        cheerThen(() => setDone(n));
      } else cheerThen(() => { setI(i + 1); setMissed(false); setRound(mkRound()); }, 1100);
    } else {
      wobbleSound(); setWob(w.w); setTimeout(() => setWob(''), 400);
      if (!missed) { setMissed(true); setMistakes(m => m + 1); }
      speak('Try again');
    }
  };
  if (done) return (
    <Frame {...p} bump={false}>
      <div className="big">
        <div className="g" style={{ fontSize: '4rem' }} role="img" aria-label={`${done} of 3 stars`}>{'⭐'.repeat(done)}</div>
        <div className="h">Great job!</div>
        <button className="pill" onClick={again}>Play again</button>
      </div>
    </Frame>
  );
  return (
    <Frame {...p}>
      <div className="lt-prog" aria-label={`Round ${i + 1} of ${ROUNDS}`}><i style={{ width: `${(i / ROUNDS) * 100}%` }} /></div>
      <div className="big"><div className="h">Listen and touch the picture</div>
        <button className="pill" aria-label="Listen" onClick={() => speak(round.t.w)}>🔊</button></div>
      <div className="row">
        {round.opts.map(o => (
          <button key={o.w} className={'opt lt-opt' + (wob === o.w ? ' wobble' : '')} aria-label={o.w} onClick={() => pick(o)}>{o.e}</button>
        ))}
      </div>
    </Frame>
  );
}

export function FirstWords(p: Props) {
  const groups = Object.keys(FIRST_WORDS);
  const [g, setG] = useState(groups[0]);
  const words = FIRST_WORDS[g];
  useEffect(() => { preloadSpeech(words.map(w => w.w)); }, [g]);
  const say = (i: number) => speak(words[i].w);
  return (
    <Reel {...p} count={words.length} resetKey={g} onActive={say} onTap={say}
      chips={groups.map(x => <button key={x} className={'pill' + (x === g ? ' on' : '')} onClick={() => setG(x)}>{x}</button>)}
      render={i => <><div className="em">{words[i].e}</div><div className="h" style={{ fontSize: '2.6rem' }}>{words[i].w}</div></>} />
  );
}

type BL = 'en' | 'bn' | 'ja';
const BODY_LANGS: BL[] = ['en', 'bn', 'ja'];
const bodyAsk = (n: string, l: BL) => l === 'bn' ? `${n} কোথায়?` : l === 'ja' ? `${n}はどこ？` : `Where is the ${n}?`;

function BodyBLChips({ lang, setBL }: { lang: BL; setBL: (l: BL) => void }) {
  const langs = useStore(s => s.langs).filter((l): l is BL => (BODY_LANGS as Lang[]).includes(l));
  if (langs.length < 2) return null;
  return <>{langs.map(l => <button key={l} className={'pill' + (l === lang ? ' on' : '')} onClick={() => setBL(l)}>{LANG_NAME[l]}</button>)}</>;
}

function useBodyBL(): [BL, (l: BL) => void] {
  const langs = useStore(s => s.langs).filter((l): l is BL => (BODY_LANGS as Lang[]).includes(l));
  const [l, setL] = useState<BL>('en');
  return [langs.includes(l) ? l : langs[0] ?? 'en', setL];
}

export function BodyParts(p: Props) {
  const [mode, setMode] = useState<'learn' | 'find'>('learn');
  const [lang, setBL] = useBodyBL();
  useEffect(() => { preloadSpeech(BODY_PARTS.flatMap(b => [b.en.name, b.en.fact])); }, []);
  if (mode === 'find') return <FindBodyPart {...p} lang={lang} setBL={setBL} onMode={() => setMode('learn')} />;
  const say = (i: number) => { const t = BODY_PARTS[i][lang]; speak(`${t.name}. ${t.fact}`, lang, 0.9); };
  return (
    <Reel {...p} count={BODY_PARTS.length} resetKey={lang} onActive={say} onTap={say}
      chips={<><button className="pill on">📖 Learn</button><button className="pill" onClick={() => setMode('find')}>🎯 Find it</button><BodyBLChips lang={lang} setBL={setBL} /></>}
      render={i => <><div className="em">{BODY_PARTS[i].emoji}</div><div className="h">{BODY_PARTS[i][lang].name}</div><div className="h" style={{ fontSize: '1.2rem' }}>{BODY_PARTS[i][lang].fact}</div></>} />
  );
}

function FindBodyPart({ onMode, lang, setBL, ...p }: Props & { onMode: () => void; lang: BL; setBL: (l: BL) => void }) {
  const mk = () => { const t = rand(BODY_PARTS); return { t, opts: shuffle([t, ...shuffle(BODY_PARTS.filter(b => b !== t)).slice(0, 3)]) }; };
  const [q, setQ] = useState(mk);
  const [wob, setWob] = useState('');
  const name = q.t[lang].name;
  useEffect(() => { speak(bodyAsk(name, lang), lang); }, [q, lang]);
  return (
    <Frame {...p}>
      <div className="row"><button className="pill" onClick={onMode}>📖 Learn</button><button className="pill on">🎯 Find it</button><BodyBLChips lang={lang} setBL={setBL} /></div>
      <div className="big"><div className="g" style={{ fontSize: '2.4rem' }}>{name}</div>
        <button className="pill" aria-label="Listen" onClick={() => speak(bodyAsk(name, lang), lang)}>🔊</button></div>
      <div className="row">
        {q.opts.map(o => (
          <button key={o.emoji} className={'opt' + (wob === o.emoji ? ' wobble' : '')} aria-label={o[lang].name} style={{ fontSize: '3.5rem' }}
            onClick={() => { if (isAdvancing()) return; if (o === q.t) { speak(o[lang].name, lang); cheerThen(() => setQ(mk())); } else { wobbleSound(); setWob(o.emoji); setTimeout(() => setWob(''), 400); } }}>{o.emoji}</button>
        ))}
      </div>
    </Frame>
  );
}

import { useEffect, useRef, useState } from 'react';
import { Done, Frame, Props, nChoices, nPairs, rand, shuffle } from './Frame';
import { COLORS, ANIMALS, BODY_PARTS, LANG_NAME, Lang, SHAPES, FIRST_WORDS, enUpper, numberText } from '../data/content';
import { speak, wobbleSound, pop, preloadSpeech, playSound, preloadSounds } from '../lib/speech';
import { Reel } from './Reel';
import { cheer, cheerThen, isAdvancing } from '../lib/fx';
import { useStore } from '../store';
import { Flag } from '../ui/TileArt';
import { Pic } from '../ui/Pic';
import { BookIcon, Bubble, TargetIcon } from '../ui/Icons';


export function ColorTap(p: Props) {
  const nOpts = nChoices(useStore(s => s.age));
  const mk = () => { const t = rand(COLORS); return { t, opts: shuffle([t, ...shuffle(COLORS.filter(c => c !== t)).slice(0, nOpts - 1)]) }; };
  const [q, setQ] = useState(mk);
  const [wob, setWob] = useState('');
  useEffect(() => { speak(q.t.name); }, [q]);
  return (
    <Frame {...p} say={() => speak(q.t.name)}>
      <div className="big"><div className="g" style={{ fontSize: '3rem' }}>{q.t.name}</div></div>
      <div className="row">
        {q.opts.map(o => (
          <button key={o.hex} className={'swatch' + (wob === o.hex ? ' wobble' : '')} style={{ background: o.hex, width: 'min(40vw,170px,50dvh - 175px)', height: 'min(40vw,170px,50dvh - 175px)' }}
            onClick={() => { if (isAdvancing()) return; if (o === q.t) cheerThen(() => setQ(mk())); else { wobbleSound(); setWob(o.hex); setTimeout(() => setWob(''), 650); } }} />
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
      <div className="row"><span className="pill score" aria-live="polite"><span className="ico"><Bubble /></span> {score}</span></div>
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
  const pairs = nPairs(age);
  const deal = () => shuffle(shuffle(EMO).slice(0, pairs).flatMap((e, i) => [{ id: i * 2, e }, { id: i * 2 + 1, e }]));
  const [cards, setCards] = useState(deal);
  const [open, setOpen] = useState<number[]>([]);
  const [done, setDone] = useState<string[]>([]);
  const flip = (i: number) => {
    if (open.length === 2 || open.includes(i) || done.includes(cards[i].e)) return;
    const o = [...open, i]; setOpen(o); pop();
    if (o.length === 2) {
      if (cards[o[0]].e === cards[o[1]].e) { setTimeout(() => { cheer(done.length + 1 === pairs); setDone(d => [...d, cards[o[0]].e]); setOpen([]); }, 500); }
      else setTimeout(() => { wobbleSound(); setOpen([]); }, 900);
    }
  };
  const again = () => { setCards(deal()); setDone([]); setOpen([]); };
  if (done.length === pairs) return <Frame {...p}><Done onAgain={again} onNext={p.onBack} /></Frame>;
  return (
    <Frame {...p} say={() => speak('Find the pairs')}>
      <div className="glyphs" style={{ gridTemplateColumns: 'repeat(4,1fr)' }}>
        {cards.map((c, i) => {
          const up = open.includes(i) || done.includes(c.e);
          return <button key={c.id} className={'card' + (up ? '' : ' down')} onClick={() => flip(i)}>{up ? <Pic e={c.e} /> : '?'}</button>;
        })}
      </div>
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
      render={i => <><div className="art"><Pic e={ANIMALS[i].emoji} /></div><div className="h">{ANIMALS[i].name}</div><div className="h snd">{ANIMALS[i].sound}!</div></>} />
  );
}

const SHAPE_FILL: Record<string, string> = { Circle: '#FF5A5F', Square: '#FFE14D', Triangle: '#3DDC84', Rectangle: '#3AA0FF', Star: '#FFB020', Heart: '#FF6B8A' };
function ShapeSvg({ name }: { name: string }) {
  const fill = SHAPE_FILL[name];
  const star = Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 22 : 50, a = (Math.PI / 5) * i - Math.PI / 2; return `${60 + r * Math.cos(a)},${62 + r * Math.sin(a)}`; }).join(' ');
  const o = { stroke: '#27415A', strokeWidth: 5, strokeLinejoin: 'round' as const, fill };
  return (
    <svg className="pic" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      {name === 'Circle' && <circle cx="60" cy="60" r="46" {...o} />}
      {name === 'Square' && <rect x="16" y="16" width="88" height="88" rx="12" {...o} />}
      {name === 'Triangle' && <path d="M60 12L108 100H12Z" {...o} />}
      {name === 'Rectangle' && <rect x="8" y="30" width="104" height="60" rx="12" {...o} />}
      {name === 'Star' && <polygon points={star} {...o} />}
      {name === 'Heart' && <path d="M60 106C14 72 10 34 34 24C48 19 58 27 60 36C62 27 72 19 86 24C110 34 106 72 60 106Z" {...o} />}
      <path d="M30 44q2-12 12-16" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity=".85" />
    </svg>
  );
}
export function Shapes(p: Props) {
  const say = (i: number) => speak(SHAPES[i].name);
  return (
    <Reel {...p} count={SHAPES.length} onActive={say} onTap={say}
      render={i => <><div className="art"><ShapeSvg name={SHAPES[i].name} /></div><div className="h">{SHAPES[i].name}</div></>} />
  );
}

export function BasicMath(p: Props) {
  const age = useStore(s => s.age);
  const nOpts = nChoices(age);
  const mk = () => {
    const small = age !== '6-8';
    const ops = small ? ['+', '-'] : ['+', '-', '×', '÷'];
    const op = rand(ops);
    let a = 1 + Math.floor(Math.random() * (small ? 5 : 10)), b = 1 + Math.floor(Math.random() * (small ? 4 : 9));
    if (op === '-' && b > a) [a, b] = [b, a];
    if (op === '÷') { a = a * b; }
    const ans = op === '+' ? a + b : op === '-' ? a - b : op === '×' ? a * b : a / b;
    const opts = shuffle([ans, ...shuffle([ans + 1, ans - 1, ans + 2, ans + 3].filter(x => x >= 0)).slice(0, nOpts - 1)]);
    return { a, b, op, ans, opts };
  };
  const [q, setQ] = useState(mk);
  const [wob, setWob] = useState(-1);
  const dots = (n: number) => Array.from({ length: Math.min(n, 12) }, (_, k) => <Pic key={k} e="🍎" className="xs" />);
  return (
    <Frame {...p} say={() => speak(`${q.a} ${q.op === '-' ? 'minus' : q.op === '×' ? 'times' : q.op === '÷' ? 'divided by' : 'plus'} ${q.b}`)}>
      <div className="big">
        <div className="g sum" style={{ fontSize: '4rem' }}>{q.a} {q.op} {q.b} = ?</div>
        {(q.op === '+' || q.op === '-') && <div className="applerow">{dots(q.a)} <b>{q.op}</b> {dots(q.b)}</div>}
      </div>
      <div className="row">
        {q.opts.map(o => (
          <button key={o} className={'opt' + (wob === o ? ' wobble' : '')}
            onClick={() => { if (isAdvancing()) return; if (o === q.ans) { speak(numberText(o, 'en')); cheerThen(() => setQ(mk())); } else { wobbleSound(); setWob(o); setTimeout(() => setWob(-1), 650); } }}>{o}</button>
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
      chips={groups.map(x => <button key={x} className={'pill' + (x === g ? ' on' : '')} aria-label={x} onClick={() => setG(x)}>{FIRST_WORDS[x][0].e}</button>)}
      render={i => <><div className="art"><Pic e={words[i].e} /></div><div className="h">{words[i].w}</div></>} />
  );
}

type BL = 'en' | 'bn' | 'ja';
const BODY_LANGS: BL[] = ['en', 'bn', 'ja'];
const bodyAsk = (n: string, l: BL) => l === 'bn' ? `${n} কোথায়?` : l === 'ja' ? `${n}はどこ？` : `Where ${n.endsWith('s') ? 'are' : 'is'} the ${n}?`; // Eyes and Lungs are plural

function BodyBLChips({ lang, setBL }: { lang: BL; setBL: (l: BL) => void }) {
  const langs = useStore(s => s.langs).filter((l): l is BL => (BODY_LANGS as Lang[]).includes(l));
  if (langs.length < 2) return null;
  return <>{langs.map(l => <button key={l} className={'pill' + (l === lang ? ' on' : '')} aria-label={LANG_NAME[l]} onClick={() => setBL(l)}><Flag l={l} /></button>)}</>;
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
      chips={<><button className="pill on ico" aria-label="Learn"><BookIcon /></button><button className="pill ico" aria-label="Find it" onClick={() => setMode('find')}><TargetIcon /></button><BodyBLChips lang={lang} setBL={setBL} /></>}
      render={i => <><div className="art"><Pic e={BODY_PARTS[i].emoji} /></div><div className="h">{BODY_PARTS[i][lang].name}</div></>} />
  );
}

function FindBodyPart({ onMode, lang, setBL, ...p }: Props & { onMode: () => void; lang: BL; setBL: (l: BL) => void }) {
  const nOpts = nChoices(useStore(s => s.age));
  const mk = () => { const t = rand(BODY_PARTS); return { t, opts: shuffle([t, ...shuffle(BODY_PARTS.filter(b => b !== t)).slice(0, nOpts - 1)]) }; };
  const [q, setQ] = useState(mk);
  const [wob, setWob] = useState('');
  const name = q.t[lang].name;
  useEffect(() => { speak(bodyAsk(name, lang), lang); }, [q, lang]);
  return (
    <Frame {...p} say={() => speak(bodyAsk(name, lang), lang)}>
      <div className="row"><button className="pill ico" aria-label="Learn" onClick={onMode}><BookIcon /></button><button className="pill on ico" aria-label="Find it"><TargetIcon /></button><BodyBLChips lang={lang} setBL={setBL} /></div>
      <div className="big"><div className="g" style={{ fontSize: '2.4rem' }}>{name}</div></div>
      <div className="row">
        {q.opts.map(o => (
          <button key={o.emoji} className={'opt picopt' + (wob === o.emoji ? ' wobble' : '')} aria-label={o[lang].name} 
            onClick={() => { if (isAdvancing()) return; if (o === q.t) { speak(o[lang].name, lang); cheerThen(() => setQ(mk())); } else { wobbleSound(); setWob(o.emoji); setTimeout(() => setWob(''), 650); } }}><Pic e={o.emoji} /></button>
        ))}
      </div>
    </Frame>
  );
}

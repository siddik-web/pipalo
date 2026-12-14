import { useEffect, useRef, useState } from 'react';
import { Scene, SceneName } from './Scene';
import { Pic } from '../ui/Pic';
import { ArrowLeft, ArrowRight, BookIcon, LockIcon, PianoIcon, Speaker } from '../ui/Icons';
import { Frame, Props } from './Frame';
import { COLORS } from '../data/content';
import { speak, pianoNote, preloadPiano, yay } from '../lib/speech';
import { useStore } from '../store';
import { cheer } from '../lib/fx';
import { saveFile, canvasBlob } from '../lib/files';

type Brush = 'round' | 'thick' | 'thin' | 'marker' | 'spray' | 'eraser';
const BRUSHES: { id: Brush; label: string }[] = [
  { id: 'round', label: '🖌️' }, { id: 'thick', label: '🖍️' }, { id: 'thin', label: '✒️' }, { id: 'marker', label: '🖊️' }, { id: 'spray', label: '💨' }, { id: 'eraser', label: '🧽' }
];

export function Coloring(p: Props) {
  const cv = useRef<HTMLCanvasElement>(null);
  const [color, setColor] = useState(COLORS[0].hex);
  const [brush, setBrush] = useState<Brush>('round');
  const down = useRef(false);

  const outline = () => {
    const c = cv.current!, x = c.getContext('2d')!;
    x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
    x.strokeStyle = '#27415A'; x.lineWidth = 8; x.lineJoin = 'round';
    const w = c.width, h = c.height;
    x.strokeRect(w * .25, h * .45, w * .5, h * .35);
    x.beginPath(); x.moveTo(w * .2, h * .45); x.lineTo(w * .5, h * .18); x.lineTo(w * .8, h * .45); x.closePath(); x.stroke();
    x.strokeRect(w * .45, h * .6, w * .1, h * .2);
    x.beginPath(); x.arc(w * .85, h * .15, w * .06, 0, Math.PI * 2); x.stroke();
  };
  useEffect(() => {
    const c = cv.current!, w = Math.min(c.parentElement!.clientWidth, 640);
    c.width = w * 2; c.height = w * 1.4; c.style.height = w * 0.7 + 'px'; c.height = w * 1.4;
    outline();
  }, []);

  const pt = (e: React.PointerEvent) => {
    const c = cv.current!, r = c.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (c.width / r.width), y: (e.clientY - r.top) * (c.height / r.height) };
  };
  const stroke = (x1: number, y1: number, x2: number, y2: number) => {
    const ctx = cv.current!.getContext('2d')!;
    ctx.globalAlpha = 1; ctx.lineCap = 'round'; ctx.strokeStyle = brush === 'eraser' ? '#fff' : color; ctx.fillStyle = ctx.strokeStyle;
    if (brush === 'spray') { for (let i = 0; i < 14; i++) { ctx.fillRect(x2 + (Math.random() - .5) * 50, y2 + (Math.random() - .5) * 50, 3, 3); } return; }
    ctx.lineWidth = { round: 28, thick: 50, thin: 8, marker: 20, eraser: 50, spray: 0 }[brush];
    if (brush === 'marker') { ctx.lineCap = 'square'; ctx.globalAlpha = .6; }
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  };
  const last = useRef({ x: 0, y: 0 });
  const save = async () => { try { await saveFile('my-art.png', await canvasBlob(cv.current!)); yay(); } catch { /* cancelled */ } };

  return (
    <Frame {...p} say={() => speak('Color the picture')}>
      <canvas ref={cv} className="board"
        onPointerDown={e => { down.current = true; cv.current!.setPointerCapture(e.pointerId); last.current = pt(e); stroke(last.current.x, last.current.y, last.current.x + .1, last.current.y); }}
        onPointerMove={e => { if (!down.current) return; const n = pt(e); stroke(last.current.x, last.current.y, n.x, n.y); last.current = n; }}
        onPointerUp={() => { down.current = false; }} onPointerCancel={() => { down.current = false; }} />
      <div className="row">{COLORS.map(c => <button key={c.hex} className={'swatch' + (color === c.hex ? ' sel' : '')} style={{ background: c.hex }} onClick={() => { setColor(c.hex); if (brush === 'eraser') setBrush('round'); }} />)}</div>
      <div className="row">
        {BRUSHES.map(b => <button key={b.id} className={'pill' + (brush === b.id ? ' on' : '')} onClick={() => setBrush(b.id)}>{b.label}</button>)}
        <button className="pill" onClick={outline}>🗑️</button>
        <button className="pill" onClick={save}>💾</button>
      </div>
    </Frame>
  );
}

const STORIES = [
  { title: 'The Little Cloud', pages: [
    { e: '☁️', t: 'A little cloud floated over a sleepy hill.' },
    { e: '🌱', t: 'Below, a tiny seed was thirsty.' },
    { e: '🌧️', t: 'The cloud gave one soft drop of rain.' },
    { e: '🌻', t: 'Soon a big yellow flower smiled up at the sky.' }] },
  { title: 'Bobo Finds a Friend', pages: [
    { e: '🐻', t: 'Bobo the bear was looking for someone to play with.' },
    { e: '🐰', t: 'He saw a rabbit sitting by a log.' },
    { e: '🤝', t: 'Bobo said hello, and the rabbit said hello back.' },
    { e: '🎈', t: 'They played all afternoon and were best friends.' }] },
  { title: 'Moon and the Boat', pages: [
    { e: '🌙', t: 'The moon shone on a quiet pond.' },
    { e: '⛵', t: 'A small boat rocked gently on the water.' },
    { e: '🐟', t: 'A little fish jumped to say goodnight.' },
    { e: '😴', t: 'Everyone closed their eyes and slept.' }] }
];
const STORY_SCENES: SceneName[] = ['sky', 'meadow', 'night'];
const RHYME_SCENES: SceneName[] = ['night', 'meadow', 'sunny', 'sea'];
const STORY_COLORS = ['#29B6F6', '#43A047', '#5C6BC0'];
const RHYME_COLORS = ['#5C6BC0', '#43A047', '#FB8C00', '#00ACC1'];
export function Storybooks(p: Props) {
  const [b, setB] = useState<number | null>(null);
  const [pg, setPg] = useState(0);
  if (b === null) return (
    <Frame {...p}><Scene theme="candy" /><div className="grid">{STORIES.map((s, i) => <button key={s.title} aria-label={s.title} className="tile" style={{ background: STORY_COLORS[i] }} onClick={() => { setB(i); setPg(0); speak(STORIES[i].pages[0].t); }}><span className="art tileart"><Pic e={s.pages[0].e} /></span></button>)}</div></Frame>
  );
  const s = STORIES[b], page = s.pages[pg];
  return (
    <Frame {...p}>
      <Scene theme={STORY_SCENES[b]} />
      <div className="big pop" key={pg}><div className="art storyart"><Pic e={page.e} /></div><div className="story">{page.t}</div></div>
      <div className="row">
        <button className="pill" aria-label="Back to books" onClick={() => setB(null)}><BookIcon /></button>
        <button className="pill" aria-label="Previous" disabled={pg === 0} onClick={() => { setPg(pg - 1); speak(s.pages[pg - 1].t); }}><ArrowLeft /></button>
        <button className="pill" aria-label="Listen" onClick={() => speak(page.t)}><Speaker /></button>
        <button className="pill on" aria-label="Next" disabled={pg === s.pages.length - 1} onClick={() => { setPg(pg + 1); speak(s.pages[pg + 1].t); if (pg + 1 === s.pages.length - 1) yay(); }}><ArrowRight /></button>
      </div>
    </Frame>
  );
}

const RHYMES = [
  { title: 'Twinkle, Twinkle, Little Star', e: '⭐', lines: ['Twinkle, twinkle, little star,', 'How I wonder what you are!', 'Up above the world so high,', 'Like a diamond in the sky.'] },
  { title: 'Baa, Baa, Black Sheep', e: '🐑', lines: ['Baa, baa, black sheep, have you any wool?', 'Yes sir, yes sir, three bags full.', 'One for the master, and one for the dame,', 'And one for the little boy who lives down the lane.'] },
  { title: 'Humpty Dumpty', e: '🥚', lines: ['Humpty Dumpty sat on a wall,', 'Humpty Dumpty had a great fall.', 'All the king\'s horses and all the king\'s men', 'Couldn\'t put Humpty together again.'] },
  { title: 'Row, Row, Row Your Boat', e: '🚣', lines: ['Row, row, row your boat,', 'Gently down the stream.', 'Merrily, merrily, merrily, merrily,', 'Life is but a dream.'] }
];
export function Rhymes(p: Props) {
  const [r, setR] = useState<number | null>(null);
  if (r === null) return <Frame {...p}><Scene theme="candy" /><div className="grid">{RHYMES.map((x, i) => <button key={x.title} aria-label={x.title} className="tile" style={{ background: RHYME_COLORS[i] }} onClick={() => { setR(i); speak(x.lines.join(' '), 'en', 0.8, yay); }}><span className="art tileart"><Pic e={x.e} /></span></button>)}</div></Frame>;
  const x = RHYMES[r];
  return (
    <Frame {...p}>
      <Scene theme={RHYME_SCENES[r]} />
      <div className="big">{x.lines.map(l => <div key={l} className="story">{l}</div>)}</div>
      <div className="row"><button className="pill" aria-label="Back to songs" onClick={() => setR(null)}><Pic e="🎵" /></button><button className="pill on" aria-label="Listen" onClick={() => speak(x.lines.join(' '), 'en', 0.8, yay)}><Speaker /></button></div>
    </Frame>
  );
}

const NOTES = [261.63, 293.66, 329.63, 349.23, 392, 440, 493.88, 523.25, 587.33, 659.25];
const NAMES = ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'C', 'D', 'E'];
// Black keys sit on the seam after white key `after`.
const BLACKS = [{ after: 0, f: 277.18 }, { after: 1, f: 311.13 }, { after: 3, f: 369.99 }, { after: 4, f: 415.3 }, { after: 5, f: 466.16 }, { after: 7, f: 554.37 }, { after: 8, f: 622.25 }];
const SONGS: { title: string; seq: number[] }[] = [
  { title: 'Twinkle', seq: [0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0] },
  { title: 'Mary', seq: [2, 1, 0, 1, 2, 2, 2, 1, 1, 1, 2, 4, 4] },
  { title: 'Ode to Joy', seq: [2, 2, 3, 4, 4, 3, 2, 1, 0, 0, 1, 2, 2, 1, 1] },
  { title: 'Hot Cross Buns', seq: [2, 1, 0, 2, 1, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 1, 0] },
  { title: 'Jingle Bells', seq: [2, 2, 2, 2, 2, 2, 2, 4, 0, 1, 2] },
  { title: 'Row Your Boat', seq: [0, 0, 0, 1, 2, 2, 1, 2, 3, 4] },
  { title: 'Happy Birthday', seq: [4, 4, 5, 4, 7, 6, 4, 4, 5, 4, 8, 7] },
  { title: 'Old MacDonald', seq: [0, 0, 0, 4, 5, 5, 4, 2, 2, 1, 1, 0] },
  { title: 'London Bridge', seq: [4, 5, 4, 3, 2, 3, 4, 1, 2, 3, 2, 3, 4] },
  { title: 'Itsy Bitsy Spider', seq: [4, 0, 0, 0, 1, 2, 2, 2, 1, 0, 1, 2, 0] },
  { title: 'Frère Jacques', seq: [0, 1, 2, 0, 0, 1, 2, 0, 2, 3, 4, 2, 3, 4] },
  { title: 'Rain, Rain', seq: [4, 2, 4, 4, 2, 4, 4, 2, 4, 4, 2] },
  { title: 'Do Re Mi', seq: [0, 1, 2, 3, 4, 5, 6, 7, 6, 5, 4, 3, 2, 1, 0] }
];
const BASE_SONGS = SONGS.slice().sort((x, y) => x.seq.length - y.seq.length);
const DRILLS = [[0, 1], [0, 1, 2], [2, 1, 0], [0, 2, 4], [4, 2, 0], [0, 1, 2, 3], [0, 1, 2, 3, 4]];
/** Deterministic melodies so every child sees the same level. */
function walk(seed: number, len: number, top: number): number[] {
  let r = seed * 9301 + 49297; const next = () => (r = (r * 9301 + 49297) % 233280) / 233280;
  const out = [Math.floor(next() * 3)];
  while (out.length < len) {
    const d = (next() < 0.5 ? -1 : 1) * (next() < 0.7 ? 1 : 2);
    const n = out[out.length - 1] + d;
    out.push(n < 0 || n > top ? out[out.length - 1] - d : n);
  }
  return out;
}
/** 50 piano levels: note drills, then the songs shortest-first, then longer and wider melodies. */
export const PIANO_LEVELS: { title: string; seq: number[] }[] = [
  ...DRILLS.map(seq => ({ title: 'Notes', seq })),
  ...BASE_SONGS,
  ...Array.from({ length: 30 }, (_, i) => {
    const top = Math.min(9, 4 + Math.floor(i / 4));
    if (i % 5 === 4) {
      const up = Array.from({ length: top + 1 }, (_, k) => k);
      return { title: 'Scale', seq: [...up, ...up.slice(0, -1).reverse()] };
    }
    return { title: 'Melody', seq: walk(i + 1, 10 + Math.floor(i * 0.5), top) };
  })
];
export function Piano(p: Props) {
  const [song, setSong] = useState<number | null>(null);
  const [menu, setMenu] = useState(false);
  const unlocked = useStore(st => st.pianoLevel[st.activeProfile] ?? 1);
  const [step, setStep] = useState(0);
  const [act, setAct] = useState(-1);
  const [actB, setActB] = useState(-1);
  const timers = useRef<number[]>([]);
  const stopDemo = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  useEffect(() => { preloadPiano(); return stopDemo; }, []);
  const target = song !== null ? PIANO_LEVELS[song].seq[step] : -1;
  const flash = (i: number) => { setAct(i); setTimeout(() => setAct(-1), 200); };
  const hit = (i: number) => {
    stopDemo();
    pianoNote(NOTES[i]); flash(i);
    if (song !== null && i === target) { if (step + 1 >= PIANO_LEVELS[song].seq.length) { cheer(); useStore.getState().unlockPiano(Math.min(song + 2, PIANO_LEVELS.length)); setStep(0); } else setStep(step + 1); }
  };
  const hitBlack = (i: number) => { stopDemo(); pianoNote(BLACKS[i].f); setActB(i); setTimeout(() => setActB(-1), 200); };
  const pick = (i: number | null) => { stopDemo(); setSong(i); setStep(0); };
  const listen = () => {
    if (song === null) return;
    stopDemo(); setStep(0);
    PIANO_LEVELS[song].seq.forEach((n, k) => timers.current.push(window.setTimeout(() => { pianoNote(NOTES[n]); flash(n); }, k * 500)));
  };
  return (
    <Frame {...p}>
      <div className="row">
        <button className={'pill' + (song === null && !menu ? ' on' : '')} aria-label="Free play" onClick={() => { pick(null); setMenu(false); }}><span className="ico"><PianoIcon /></span></button>
        <button className={'pill' + (menu ? ' on' : '')} aria-label="Levels" onClick={() => setMenu(!menu)}><span className="ico"><Pic e="🎵" /></span>{song !== null ? ` ${song + 1}` : ''}</button>
      </div>
      {menu && <div className="row" style={{ maxWidth: 480, margin: '0 auto' }}>
        {PIANO_LEVELS.map((l, i) => (
          <button key={i} className={'pill' + (song === i ? ' on' : '')} disabled={i + 1 > unlocked} aria-label={`Level ${i + 1}`}
            style={{ minWidth: 56, opacity: i + 1 > unlocked ? 0.45 : 1 }} onClick={() => { pick(i); setMenu(false); }}>{i + 1 > unlocked ? <span className="ico"><LockIcon /></span> : i + 1}</button>
        ))}
      </div>}
      {song !== null && step === 0 && song + 1 < unlocked && song + 1 < PIANO_LEVELS.length && <div className="row"><button className="pill" aria-label="Next level" onClick={() => pick(song + 1)}>➜</button></div>}
      {song !== null && <div className="row"><button className="pill" aria-label="Listen to the song" onClick={listen}><Speaker /></button></div>}
      <div className="piano">
        <div className="felt" />
        <div className="keys">
          {NOTES.map((_, i) => <button key={i} aria-label={NAMES[i]} className={'key' + (act === i ? ' act' : '') + (target === i ? ' hint' : '')} onPointerDown={() => hit(i)}>{NAMES[i]}</button>)}
          {BLACKS.map((k, i) => <button key={'b' + i} aria-label="Sharp" className={'bkey' + (actB === i ? ' act' : '')} style={{ ['--at' as string]: `${(k.after + 1) * 10}%` }} onPointerDown={() => hitBlack(i)} />)}
        </div>
      </div>
    </Frame>
  );
}

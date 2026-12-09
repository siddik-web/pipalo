import { useEffect, useRef, useState } from 'react';
import { Frame, Props } from './Frame';
import { enUpper, enLower, bnVowels, bnConsonants, Lang } from '../data/content';
import { useStore } from '../store';
import { speak } from '../lib/speech';
import { cheer } from '../lib/fx';
import { saveFile, canvasBlob } from '../lib/files';

const DIGITS = '0123456789'.split('');
const SETS: Record<string, { label: string; items: string[] }[]> = {
  tracing: [
    { label: 'ABC', items: enUpper.map(g => g.g) },
    { label: 'abc', items: enLower.map(g => g.g) },
    { label: '0-9', items: DIGITS }
  ],
  'bn-tracing': [
    { label: 'স্বর', items: bnVowels.map(g => g.g) },
    { label: 'ব্যঞ্জন', items: bnConsonants.map(g => g.g) }
  ]
};
const PEN = ['#EF5350', '#42A5F5', '#66BB6A', '#AB47BC', '#27415A'];

export function Tracing(p: Props) {
  const free = p.activity.id === 'writing-board';
  const lang: Lang = p.activity.id === 'bn-tracing' ? 'bn' : 'en';
  const sets = SETS[p.activity.id] ?? [];
  const leftHand = useStore(s => s.leftHand);
  const [si, setSi] = useState(0);
  const [idx, setIdx] = useState(0);
  const [pen, setPen] = useState(PEN[1]);
  const cv = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const glyph = free ? '' : sets[si].items[idx];

  const clear = () => {
    const c = cv.current!;
    const ctx = c.getContext('2d')!;
    ctx.clearRect(0, 0, c.width, c.height);
    if (glyph) {
      ctx.fillStyle = '#DCE6F0';
      ctx.font = `800 ${c.height * 0.8}px 'Nunito', sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(glyph, c.width / 2, c.height * 0.54);
    }
  };

  useEffect(() => {
    const c = cv.current!;
    const w = Math.min(c.parentElement!.clientWidth, 640);
    c.width = w * 2; c.height = (free ? w * 0.9 : w) * 2;
    c.style.height = c.height / 2 + 'px';
    clear();
    if (glyph) speak(glyph, lang);
  }, [glyph]);

  const pos = (e: React.PointerEvent) => {
    const r = cv.current!.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (cv.current!.width / r.width), y: (e.clientY - r.top) * (cv.current!.height / r.height) };
  };
  const down = (e: React.PointerEvent) => {
    drawing.current = true;
    cv.current!.setPointerCapture(e.pointerId);
    const ctx = cv.current!.getContext('2d')!;
    const { x, y } = pos(e);
    ctx.strokeStyle = pen; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 0.1, y); ctx.stroke();
  };
  const move = (e: React.PointerEvent) => {
    if (!drawing.current) return;
    const ctx = cv.current!.getContext('2d')!;
    const { x, y } = pos(e);
    ctx.lineTo(x, y); ctx.stroke();
  };
  const up = () => { drawing.current = false; };

  const print = async () => {
    const items = sets[si].items, cols = 5, cell = 220, rows = Math.ceil(items.length / cols);
    const c = document.createElement('canvas');
    c.width = cols * cell + 40; c.height = rows * cell + 40;
    const x = c.getContext('2d')!;
    x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
    x.textAlign = 'center'; x.textBaseline = 'middle';
    items.forEach((g, i) => {
      const cx = 20 + (i % cols) * cell, cy = 20 + Math.floor(i / cols) * cell;
      x.strokeStyle = '#BBB'; x.setLineDash([8, 8]); x.strokeRect(cx, cy, cell, cell);
      x.fillStyle = '#CCC'; x.font = `800 ${cell * 0.7}px sans-serif`; x.fillText(g, cx + cell / 2, cy + cell * 0.52);
    });
    try { await saveFile('tracing-sheet.png', await canvasBlob(c)); } catch { /* cancelled */ }
  };

  return (
    <Frame {...p}>
      {!free && (
        <div className="row">
          {sets.map((s, i) => <button key={s.label} className={'pill' + (i === si ? ' on' : '')} onClick={() => { setSi(i); setIdx(0); }}>{s.label}</button>)}
        </div>
      )}
      <canvas ref={cv} className="board" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
      <div className="row" style={{ flexDirection: leftHand ? 'row-reverse' : 'row' }}>
        {PEN.map(c => <button key={c} className={'swatch' + (pen === c ? ' sel' : '')} style={{ background: c }} onClick={() => setPen(c)} aria-label="pen colour" />)}
        <button className="pill" onClick={clear}>🧽</button>
        {!free && <>
          <button className="pill" disabled={idx === 0} onClick={() => setIdx(idx - 1)}>◀</button>
          <button className="pill on" onClick={() => { cheer(); setIdx((idx + 1) % sets[si].items.length); }}>▶</button>
          <button className="pill" onClick={print}>🖨️</button>
        </>}
      </div>
    </Frame>
  );
}

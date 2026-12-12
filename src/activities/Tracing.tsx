import { useEffect, useRef, useState } from 'react';
import { Frame, Props } from './Frame';
import { enUpper, enLower, bnVowels, bnConsonants, Lang } from '../data/content';
import { STROKES, STROKE_BOX, STROKE_VIEWBOX } from '../data/strokes';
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

const GREY = '#DCE6F0', DOTS = '#8FA8C0', ARROW = '#FF7043', BODY = 16;
const reducedMotion = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

const SK = 320; // offscreen raster size used to derive a centre line for letters that have no hand-made stroke data

function glyphRaster(glyph: string) {
  const c = document.createElement('canvas');
  c.width = c.height = SK;
  const x = c.getContext('2d', { willReadFrequently: true })!;
  x.fillStyle = '#DCE6F0';
  x.font = `800 ${SK * 0.8}px 'Nunito', sans-serif`;
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(glyph, SK / 2, SK * 0.54);
  return { c, x };
}

/** Zhang-Suen thinning of the glyph's pixels, then walks the 1px skeleton into ordered strokes (left to right, top to bottom). */
function skeletonStrokes(x: CanvasRenderingContext2D, matra = false): string[] {
  const d = x.getImageData(0, 0, SK, SK).data;
  const g = new Uint8Array(SK * SK);
  for (let i = 0; i < g.length; i++) g[i] = d[i * 4 + 3] > 110 ? 1 : 0;
  const at = (i: number, dx: number, dy: number) => g[i + dy * SK + dx];
  const N = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]];
  for (let changed = true, guard = 0; changed && guard < 80; guard++) {
    changed = false;
    for (let pass = 0; pass < 2; pass++) {
      const kill: number[] = [];
      for (let y = 1; y < SK - 1; y++) for (let xx = 1; xx < SK - 1; xx++) {
        const i = y * SK + xx;
        if (!g[i]) continue;
        const p = N.map(([dx, dy]) => at(i, dx, dy));
        const B = p.reduce((a, b) => a + b, 0);
        if (B < 2 || B > 6) continue;
        let A = 0;
        for (let k = 0; k < 8; k++) if (!p[k] && p[(k + 1) % 8]) A++;
        if (A !== 1) continue;
        if (pass === 0 ? (p[0] && p[2] && p[4]) || (p[2] && p[4] && p[6]) : (p[0] && p[2] && p[6]) || (p[0] && p[4] && p[6])) continue;
        kill.push(i);
      }
      if (kill.length) changed = true;
      kill.forEach(i => { g[i] = 0; });
    }
  }
  // Bangla headline (matra): lift the long horizontal bar out of the skeleton so it is drawn last, left to right.
  let bar: number[] | null = null;
  if (matra) {
    let top = SK, bot = 0, left = SK, right = 0;
    for (let i = 0; i < g.length; i++) if (g[i]) { const y = Math.floor(i / SK), c = i % SK; top = Math.min(top, y); bot = Math.max(bot, y); left = Math.min(left, c); right = Math.max(right, c); }
    let run = { len: 0, y: 0, x0: 0 };
    for (let y = top; y <= top + (bot - top) * 0.45; y++) {
      for (let c = left, st = -1; c <= right + 1; c++) {
        if (c <= right && g[y * SK + c]) { if (st < 0) st = c; }
        else if (st >= 0) { if (c - st > run.len) run = { len: c - st, y, x0: st }; st = -1; }
      }
    }
    if (run.len >= (right - left) * 0.5) {
      bar = [];
      for (let c = run.x0; c < run.x0 + run.len; c++) bar.push(run.y * SK + c);
      for (let y = run.y - 2; y <= run.y + 2; y++) for (let c = run.x0; c < run.x0 + run.len; c++) g[y * SK + c] = 0;
    }
  }
  const seen = new Uint8Array(SK * SK);
  const free = (i: number) => N.map(([dx, dy]) => i + dy * SK + dx).filter(j => j >= 0 && j < g.length && g[j] && !seen[j]);
  const pix: number[] = [];
  for (let i = 0; i < g.length; i++) if (g[i]) pix.push(i);
  const raw: number[][] = [];
  for (;;) {
    let start = -1, best = Infinity, any = -1, anyScore = Infinity;
    for (const i of pix) {
      if (seen[i]) continue;
      const sc = (i % SK) + 0.6 * Math.floor(i / SK);
      if (sc < anyScore) { anyScore = sc; any = i; }
      if (free(i).length <= 1 && sc < best) { best = sc; start = i; }
    }
    if (start < 0) start = any;
    if (start < 0) break;
    const path = [start]; seen[start] = 1;
    let cur = start, dir = [0, 0];
    for (;;) {
      const nx = free(cur);
      if (!nx.length) break;
      const score = (j: number) => { const dx = (j % SK) - (cur % SK), dy = Math.floor(j / SK) - Math.floor(cur / SK); return dx * dir[0] + dy * dir[1] - (dx && dy ? 0.3 : 0); };
      const j = nx.reduce((a, b) => (score(b) > score(a) ? b : a));
      dir = [(j % SK) - (cur % SK), Math.floor(j / SK) - Math.floor(cur / SK)];
      seen[j] = 1; path.push(j); cur = j;
    }
    raw.push(path);
  }
  const k = STROKE_BOX.size / SK;
  const body = raw.filter(p => p.length >= 14).slice(0, bar ? 7 : 8);
  if (bar) body.push(bar);
  return body.map(p => {
    const pts = p.filter((_, i) => i % 4 === 0 || i === p.length - 1);
    return pts.map((i, n) => `${n ? 'L' : 'M'}${((i % SK) * k + STROKE_BOX.x).toFixed(1)} ${(Math.floor(i / SK) * k + STROKE_BOX.y).toFixed(1)}`).join(' ');
  });
}

/** For letters without hand-made strokes (Bangla...): the grey glyph as an image plus a derived centre-line stroke list. */
function useGlyphGuide(glyph: string, enabled: boolean, matra = false) {
  const [guide, setGuide] = useState<{ glyph: string; image: string; strokes: string[] } | null>(null);
  useEffect(() => {
    if (!enabled) { setGuide(null); return; }
    let live = true;
    (document.fonts?.ready ?? Promise.resolve()).then(() => {
      if (!live) return;
      const { c, x } = glyphRaster(glyph);
      const strokes = skeletonStrokes(x, matra);
      if (live) setGuide({ glyph, image: c.toDataURL(), strokes });
    });
    return () => { live = false; };
  }, [glyph, enabled, matra]);
  return guide && guide.glyph === glyph ? guide : null;
}

/**
 * Solid grey letter drawn from stroke paths, a dotted centre line down each stroke, numbered start dots,
 * and an arrow that travels each stroke in order (1, 2, 3...) so children see where to start and which way to go.
 * Sits behind the transparent drawing canvas.
 */
function StrokeGuide({ strokes, image }: { strokes: string[]; image?: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const [starts, setStarts] = useState<{ x: number; y: number }[]>([]);

  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const centre = [...el.querySelectorAll<SVGPathElement>('path.centre')];
    const trail = [...el.querySelectorAll<SVGPathElement>('path.trail')];
    const arrow = el.querySelector<SVGGElement>('.arrow')!;
    const lens = centre.map(p => p.getTotalLength());
    // Strokes that begin at the same point (A, K, V, Y...) get their number badges spread apart so none is hidden.
    const pts = centre.map(p => { const pt = p.getPointAtLength(0); return { x: pt.x, y: pt.y }; });
    setStarts(pts.map((pt, i) => {
      const group = pts.map((q, j) => (Math.hypot(q.x - pt.x, q.y - pt.y) < 9 ? j : -1)).filter(j => j >= 0);
      return { x: pt.x + (group.indexOf(i) - (group.length - 1) / 2) * 15, y: pt.y };
    }));
    trail.forEach((t, i) => { t.style.strokeDasharray = `${lens[i]}`; t.style.strokeDashoffset = `${lens[i]}`; });
    if (reducedMotion()) { trail.forEach(t => { t.style.strokeDashoffset = '0'; }); arrow.style.display = 'none'; return; }

    const dur = lens.map(l => Math.max(900, l / 0.06)); // about 60 units per second
    const gap = 350, hold = 1100;
    const total = dur.reduce((a, d) => a + d + gap, 0) + hold;
    const ease = (t: number) => t * t * (3 - 2 * t);
    let raf = 0; const t0 = performance.now();
    const tick = (now: number) => {
      let t = (now - t0) % total, active = -1, prog = 0, done = lens.length;
      for (let i = 0; i < lens.length; i++) {
        if (t < dur[i]) { active = i; prog = ease(t / dur[i]); done = i; break; }
        t -= dur[i];
        if (t < gap) { done = i + 1; break; }
        t -= gap;
      }
      trail.forEach((tr, i) => {
        tr.style.strokeDashoffset = `${i < done ? 0 : i === active ? lens[i] * (1 - prog) : lens[i]}`;
      });
      if (active >= 0) {
        const L = lens[active] * prog, pt = centre[active].getPointAtLength(L), nx = centre[active].getPointAtLength(Math.min(lens[active], L + 1.5));
        const ang = Math.atan2(nx.y - pt.y, nx.x - pt.x) * 180 / Math.PI;
        arrow.setAttribute('transform', `translate(${pt.x} ${pt.y}) rotate(${ang})`);
        arrow.style.display = '';
      } else arrow.style.display = 'none';
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [strokes]);

  return (
    <svg ref={svg} className="strokeguide" viewBox={STROKE_VIEWBOX} aria-hidden="true">
      {image && <image href={image} x={STROKE_BOX.x} y={STROKE_BOX.y} width={STROKE_BOX.size} height={STROKE_BOX.size} />}
      {!image && strokes.map((d, i) => <path key={'g' + i} d={d} fill="none" stroke={GREY} strokeWidth={BODY} strokeLinecap="round" strokeLinejoin="round" />)}
      {strokes.map((d, i) => <path key={'c' + i} className="centre" d={d} fill="none" stroke={DOTS} strokeWidth={2.8} strokeLinecap="round" strokeDasharray="0.1 6" />)}
      {strokes.map((d, i) => <path key={'t' + i} className="trail" d={d} fill="none" stroke={ARROW} strokeOpacity={0.55} strokeWidth={4} strokeLinecap="round" />)}
      {starts.map((p, i) => (
        <g key={'s' + i}>
          <circle cx={p.x} cy={p.y} r={7} fill={ARROW} stroke="#fff" strokeWidth={1.5} />
          <text x={p.x} y={p.y + 3.2} textAnchor="middle" fontSize={9} fontWeight={800} fill="#fff" fontFamily="system-ui, sans-serif">{i + 1}</text>
        </g>
      ))}
      <g className="arrow" style={{ display: 'none' }}>
        <polygon points="-7,-8 9,0 -7,8" fill={ARROW} stroke="#fff" strokeWidth={1.8} strokeLinejoin="round" />
      </g>
    </svg>
  );
}

/** Same guide for the printable sheet: grey strokes, dotted centre line and numbered start dots. */
function drawStrokeCell(x: CanvasRenderingContext2D, cx: number, cy: number, cell: number, strokes: string[]) {
  const k = cell / STROKE_BOX.size;
  x.save();
  x.translate(cx - STROKE_BOX.x * k, cy - STROKE_BOX.y * k);
  x.scale(k, k);
  x.lineCap = 'round'; x.lineJoin = 'round';
  const paths = strokes.map(d => new Path2D(d));
  x.strokeStyle = '#E3EAF1'; x.lineWidth = BODY; x.setLineDash([]);
  paths.forEach(pa => x.stroke(pa));
  x.strokeStyle = '#8FA8C0'; x.lineWidth = 2.8; x.setLineDash([0.1, 6]);
  paths.forEach(pa => x.stroke(pa));
  x.setLineDash([]);
  strokes.forEach((d, i) => {
    const m = /M\s*(-?[\d.]+)[ ,](-?[\d.]+)/.exec(d)!;
    x.fillStyle = ARROW; x.beginPath(); x.arc(+m[1], +m[2], 7, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#fff'; x.font = '800 9px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(i + 1), +m[1], +m[2] + 0.5);
  });
  x.restore();
}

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
  const strokes = glyph ? STROKES[glyph] : undefined;
  const derived = useGlyphGuide(glyph, !!glyph && !strokes, lang === 'bn'); // Bangla etc.: same arrow animation from a derived centre line

  const clear = () => {
    const c = cv.current!;
    const ctx = c.getContext('2d')!;
    ctx.clearRect(0, 0, c.width, c.height);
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
    items.forEach((g, i) => {
      const cx = 20 + (i % cols) * cell, cy = 20 + Math.floor(i / cols) * cell;
      x.save(); x.strokeStyle = '#BBB'; x.setLineDash([8, 8]); x.strokeRect(cx, cy, cell, cell); x.restore();
      if (STROKES[g]) drawStrokeCell(x, cx, cy, cell, STROKES[g]);
      else { x.fillStyle = '#CCC'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 ${cell * 0.7}px sans-serif`; x.fillText(g, cx + cell / 2, cy + cell * 0.52); }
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
      <div className="boardwrap">
        {strokes && <StrokeGuide key={glyph} strokes={strokes} />}
        {derived && <StrokeGuide key={'d' + glyph} strokes={derived.strokes} image={derived.image} />}
        <canvas ref={cv} className="board" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
      </div>
      <div className="row" style={{ flexDirection: leftHand ? 'row-reverse' : 'row' }}>
        {PEN.map(c => <button key={c} className={'swatch' + (pen === c ? ' sel' : '')} style={{ background: c }} onClick={() => setPen(c)} aria-label="pen colour" />)}
        <button className="pill" onClick={clear}>🧽</button>
        {!free && <>
          <button className="pill" aria-label="Previous" disabled={idx === 0} onClick={() => setIdx(idx - 1)}>◀</button>
          <button className="pill on" aria-label="Next" onClick={() => { cheer(); setIdx((idx + 1) % sets[si].items.length); }}>▶</button>
          <button className="pill" onClick={print}>🖨️</button>
        </>}
      </div>
    </Frame>
  );
}

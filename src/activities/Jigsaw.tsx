import { useMemo, useState } from 'react';
import { Frame, Props, shuffle } from './Frame';
import { pop, speak } from '../lib/speech';
import { cheer } from '../lib/fx';
import { useStore } from '../store';

/** 50 pictures, one per level. */
const PICS: [string, string, string][] = [
  ['🐶', '#FFE0B2', '#FFB74D'], ['🐱', '#F8BBD0', '#F06292'], ['🐰', '#E1BEE7', '#BA68C8'], ['🐻', '#D7CCC8', '#A1887F'], ['🦊', '#FFCCBC', '#FF8A65'],
  ['🐼', '#E0E0E0', '#9E9E9E'], ['🐸', '#C8E6C9', '#66BB6A'], ['🐵', '#FFF9C4', '#FFD54F'], ['🦁', '#FFECB3', '#FFA726'], ['🐯', '#FFE082', '#FB8C00'],
  ['🐘', '#CFD8DC', '#78909C'], ['🦒', '#FFF3E0', '#FFB74D'], ['🐷', '#FCE4EC', '#F48FB1'], ['🐮', '#F5F5F5', '#BDBDBD'], ['🐴', '#EFEBE9', '#8D6E63'],
  ['🐑', '#ECEFF1', '#B0BEC5'], ['🐔', '#FFF8E1', '#FFCA28'], ['🦆', '#E1F5FE', '#4FC3F7'], ['🐢', '#DCEDC8', '#9CCC65'], ['🐙', '#F3E5F5', '#AB47BC'],
  ['🐠', '#B3E5FC', '#29B6F6'], ['🐬', '#B2EBF2', '#26C6DA'], ['🐳', '#BBDEFB', '#42A5F5'], ['🦀', '#FFCDD2', '#EF5350'], ['🦋', '#E8EAF6', '#7986CB'],
  ['🐞', '#FFEBEE', '#E57373'], ['🐝', '#FFF9C4', '#FDD835'], ['🦉', '#EFEBE9', '#A1887F'], ['🦄', '#F3E5F5', '#CE93D8'], ['🐲', '#C8E6C9', '#43A047'],
  ['🍎', '#FFCDD2', '#E53935'], ['🍌', '#FFF9C4', '#FFEE58'], ['🍇', '#E1BEE7', '#8E24AA'], ['🍓', '#FFCDD2', '#EC407A'], ['🍊', '#FFE0B2', '#FB8C00'],
  ['🍉', '#C8E6C9', '#EF5350'], ['🥕', '#FFE0B2', '#FF7043'], ['🌽', '#FFF9C4', '#FBC02D'], ['🍕', '#FFECB3', '#FF8A65'], ['🍦', '#FCE4EC', '#F8BBD0'],
  ['🚗', '#BBDEFB', '#1E88E5'], ['🚌', '#FFF9C4', '#FBC02D'], ['🚂', '#D7CCC8', '#6D4C41'], ['✈️', '#E1F5FE', '#039BE5'], ['🚀', '#D1C4E9', '#5E35B1'],
  ['⛵', '#B3E5FC', '#0288D1'], ['🏠', '#DCEDC8', '#7CB342'], ['🌈', '#E3F2FD', '#64B5F6'], ['🌻', '#FFF9C4', '#FFC107'], ['🌙', '#C5CAE9', '#3F51B5']
];

export const JIGSAW_LEVELS = PICS.length;

/** Grid [cols, rows] grows with the level: 2x2 up to 5x5. */
export function gridFor(level: number): [number, number] {
  if (level <= 5) return [2, 2];
  if (level <= 10) return [3, 2];
  if (level <= 20) return [3, 3];
  if (level <= 30) return [4, 3];
  if (level <= 40) return [4, 4];
  if (level <= 45) return [5, 4];
  return [5, 5];
}

const scene = (level: number, cols: number, rows: number) => {
  const [em, bg, fg] = PICS[level - 1];
  const w = cols * 100, h = rows * 100, s = Math.min(w, h) * 0.62;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}'><rect width='${w}' height='${h}' fill='${bg}'/>` +
    `<circle cx='${w * 0.15}' cy='${h * 0.18}' r='${Math.min(w, h) * 0.14}' fill='${fg}' opacity='.35'/>` +
    `<circle cx='${w * 0.88}' cy='${h * 0.85}' r='${Math.min(w, h) * 0.2}' fill='${fg}' opacity='.35'/>` +
    `<rect y='${h * 0.82}' width='${w}' height='${h * 0.18}' fill='${fg}' opacity='.45'/>` +
    `<text x='${w / 2}' y='${h / 2}' font-size='${s}' text-anchor='middle' dominant-baseline='central'>${em}</text></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
};

const solved = (t: number[]) => t.every((v, i) => v === i);
const mix = (n: number) => { let a: number[]; do { a = shuffle(Array.from({ length: n }, (_, i) => i)); } while (solved(a)); return a; };

export function Jigsaw(p: Props) {
  const unlocked = useStore(s => s.jigsaw[s.activeProfile] ?? 1);
  const unlock = useStore(s => s.unlockJigsaw);
  const [level, setLevel] = useState<number | null>(null);
  if (level === null) {
    return (
      <Frame {...p}>
        <div className="row" style={{ maxWidth: 480, margin: '0 auto' }}>
          {PICS.map(([em], i) => {
            const n = i + 1, open = n <= unlocked;
            return (
              <button key={n} className="pill" disabled={!open} aria-label={`Level ${n}`} onClick={() => setLevel(n)}
                style={{ width: 70, minWidth: 70, flexDirection: 'column', gap: 0, opacity: open ? 1 : 0.45, background: n === unlocked ? '#FFE082' : '#fff' }}>
                <span style={{ fontSize: '1.5rem' }}>{open ? em : '🔒'}</span><span style={{ fontSize: '.8rem' }}>{n}</span>
              </button>
            );
          })}
        </div>
      </Frame>
    );
  }
  return <Board key={level} {...p} level={level} onLevel={l => { if (l > JIGSAW_LEVELS) setLevel(null); else { unlock(l); setLevel(l); } }} onMenu={() => setLevel(null)} />;
}

function Board({ level, onLevel, onMenu, ...p }: Props & { level: number; onLevel: (l: number) => void; onMenu: () => void }) {
  const [cols, rows] = gridFor(level);
  const [tiles, setTiles] = useState(() => mix(cols * rows));
  const [sel, setSel] = useState<number | null>(null);
  const [peek, setPeek] = useState(false);
  const [moves, setMoves] = useState(0);
  const won = solved(tiles);
  const size = Math.min(window.innerWidth - 40, 480);
  const cell = size / cols;
  const bg = useMemo(() => scene(level, cols, rows), [level, cols, rows]);
  const tap = (i: number) => {
    pop();
    if (sel === null) return setSel(i);
    if (sel === i) return setSel(null);
    const t = [...tiles]; [t[sel], t[i]] = [t[i], t[sel]]; setTiles(t); setSel(null); setMoves(m => m + 1);
    if (solved(t)) { cheer(); useStore.getState().unlockJigsaw(Math.min(level + 1, JIGSAW_LEVELS)); }
  };
  return (
    <Frame {...p} say={() => speak('Swap the pieces to make the picture')}>
      <div className="row"><button className="pill" onClick={onMenu}>🧩 {level}/{JIGSAW_LEVELS}</button>
        <button className="pill" aria-label="Peek" onPointerDown={() => setPeek(true)} onPointerUp={() => setPeek(false)} onPointerLeave={() => setPeek(false)}>👀</button></div>
      <div style={{ width: size, margin: '0 auto', display: 'grid', gridTemplateColumns: `repeat(${cols},1fr)`, gap: 3, position: 'relative' }}>
        {tiles.map((v, i) => (
          <button key={i} aria-label={`Piece ${i + 1}`} onClick={() => !won && tap(i)} style={{
            height: cell, borderRadius: 10, backgroundImage: bg, backgroundSize: `${size}px ${rows * cell}px`,
            backgroundPosition: `${-(v % cols) * cell}px ${-Math.floor(v / cols) * cell}px`,
            outline: sel === i ? '4px solid #27415A' : v === i && !won ? '3px solid #81C784' : 'none'
          }} />
        ))}
        {peek && <div style={{ position: 'absolute', inset: 0, borderRadius: 10, backgroundImage: bg, backgroundSize: '100% 100%' }} />}
      </div>
      {won && <section className="game-complete jigsaw-complete" aria-live="polite" ref={el => el?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })}>
        <div className="game-complete-mascot">🧩</div>
        <p className="game-complete-eyebrow">PUZZLE COMPLETE</p>
        <h2>{level === JIGSAW_LEVELS ? 'You finished every level!' : 'Beautifully solved!'}</h2>
        <p className="game-complete-copy">You put all {cols * rows} pieces in the right place. Keep puzzling!</p>
        <div className="game-complete-stat"><strong>{cols * rows}</strong><span>pieces placed</span><strong>{moves}</strong><span>moves made</span></div>
        <div className="game-complete-actions"><button className="pill" onClick={() => onLevel(level)}>🔁 Try again</button><button className="pill on" onClick={() => onLevel(level + 1)}>{level >= JIGSAW_LEVELS ? '🏆 All levels' : `Next level →`}</button><button className="pill" onClick={onMenu}>Level list</button></div>
      </section>}
    </Frame>
  );
}

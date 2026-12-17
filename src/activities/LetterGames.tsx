import { useEffect, useRef, useState } from 'react';
import { Props, rand, shuffle } from './Frame';
import { GameFrame } from './GameFrame';
import { useRounds, useSay } from './useRounds';
import { Glyph, bnConsonants, bnVowels, enUpper } from '../data/content';
import { speak, pop, preloadSpeech } from '../lib/speech';
import { isAdvancing } from '../lib/fx';
import { Pic, hasPic } from '../ui/Pic';
import { GAME_ART as G } from '../ui/gameArt';
import { Check } from '../ui/Icons';

const LINE = ['#E0486B', '#2B8FD6', '#D98A12'];

/** Only letters with a drawing whose word really starts with that letter. */
const MATCH = {
  en: enUpper.filter(g => hasPic(g.emoji) && g.hint?.startsWith(g.g)),
  bn: [...bnVowels, ...bnConsonants].filter(g => hasPic(g.emoji) && g.hint?.startsWith(g.g))
};
const pickThree = (pool: Glyph[]) => {
  const out: Glyph[] = [];
  for (const g of shuffle(pool)) if (out.length < 3 && !out.some(o => o.emoji === g.emoji)) out.push(g);
  return out;
};

/** Draw a line from each letter to its picture. Dragging works, and so does tapping one side and then the other. */
export function MatchLines(p: Props) {
  const lang = p.activity.id === 'bn-match' ? 'bn' : 'en';
  const r = useRounds(p.activity.id, () => { const left = pickThree(MATCH[lang]); return { left, right: shuffle(left) }; });
  const [done, setDone] = useState<string[]>([]);
  const [sel, setSel] = useState<number | null>(null);
  const [tip, setTip] = useState<{ x: number; y: number } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const ask = () => lang === 'bn' ? speak('দাগ টেনে অক্ষরের সাথে ঠিক ছবি মেলাও', 'bn') : speak('Draw a line from each letter to its picture');
  useEffect(() => { setDone([]); setSel(null); setTip(null); preloadSpeech(r.q.left.map(g => g.say)); }, [r.q]);
  useEffect(ask, []);

  const link = (i: number, j: number) => {
    const a = r.q.left[i], b = r.q.right[j];
    if (isAdvancing() || done.includes(a.g) || done.includes(b.g)) return;
    setSel(null);
    if (a !== b) { r.slip('r' + j); return; }
    const next = [...done, a.g];
    setDone(next); pop();
    speak(a.say, lang);
    if (next.length === 3) late.current = window.setTimeout(() => r.win(), 1800); // let the last word be heard
  };
  const late = useRef<number>();
  useEffect(() => { clearTimeout(late.current); return () => clearTimeout(late.current); }, [r.q, r.stars]);

  const at = (e: React.PointerEvent) => { const b = box.current!.getBoundingClientRect(); return { x: ((e.clientX - b.left) / b.width) * 100, y: ((e.clientY - b.top) / b.height) * 100 }; };
  const y = (i: number) => ((i + 0.5) / 3) * 100;
  return (
    <GameFrame {...p} r={r} say={ask}>
      <div className="ml" ref={box}
        onPointerMove={e => { if (sel !== null && e.buttons) setTip(at(e)); }}
        onPointerUp={e => {
          if (sel === null || !tip) return;
          const hit = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-r]');
          setTip(null);
          if (hit) link(sel, +hit.dataset.r!);
        }}
        onPointerCancel={() => setTip(null)}>
        <div className="ml-col">
          {r.q.left.map((g, i) => (
            <button key={g.g} className={'opt ml-opt ml-l' + (sel === i ? ' sel' : '')} aria-pressed={sel === i} disabled={done.includes(g.g)}
              onPointerDown={() => { setSel(i); speak(g.g, lang); }} onClick={() => setSel(i)}>{g.g}</button>
          ))}
        </div>
        <div className="ml-col">
          {r.q.right.map((g, j) => (
            <button key={g.g} data-r={j} className={'opt ml-opt' + (r.wob === 'r' + j ? ' wobble' : '')} aria-label={g.hint} onClick={() => { if (sel !== null) link(sel, j); else speak(g.hint!, lang); }}>
              <Pic e={g.emoji!} />{done.includes(g.g) && <span className="ml-ok" style={{ background: LINE[r.q.left.indexOf(g)] }}><Check /></span>}
            </button>
          ))}
        </div>
        <svg className="ml-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {r.q.left.map((g, i) => {
            const to = done.includes(g.g) ? { x: 64, y: y(r.q.right.indexOf(g)) } : sel === i && tip ? tip : null;
            return to && <line key={g.g} x1={36} y1={y(i)} x2={to.x} y2={to.y} stroke={LINE[i]} />;
          })}
        </svg>
      </div>
    </GameFrame>
  );
}

const BN_ROW = bnConsonants.slice(0, 33).map(g => g.g);
const WAGONS = ['#FFD93D', '#4CC9F0', '#4ADE80', '#FFB547'];
/** Four letters in order, one wagon empty. */
export function LetterTrain(p: Props) {
  const lang = p.activity.id === 'bn-train' ? 'bn' : 'en';
  const rows = lang === 'bn' ? [bnVowels.map(g => g.g), BN_ROW, BN_ROW] : [enUpper.map(g => g.g)];
  const r = useRounds(p.activity.id, () => {
    const row = rand(rows), s = Math.floor(Math.random() * (row.length - 3)), cars = row.slice(s, s + 4), gap = Math.floor(Math.random() * 4);
    return { cars, gap, opts: shuffle([cars[gap], ...shuffle(row.filter(x => !cars.includes(x))).slice(0, 2)]) };
  });
  const [full, setFull] = useState(false);
  const ask = () => lang === 'bn' ? speak('ফাঁকা বগিতে কোন অক্ষর বসবে?', 'bn') : speak('Which letter is missing from the train?');
  useEffect(() => setFull(false), [r.q]);
  useEffect(ask, []);
  return (
    <GameFrame {...p} r={r} say={ask}>
      <div className={'big train' + (full ? ' leave' : '')}>
        <div className="train-row">
          <svg viewBox="0 0 120 120" aria-hidden="true" className="engine"><G.Engine /></svg>
          {r.q.cars.map((c, i) => {
            const empty = i === r.q.gap && !full;
            return (
              <button key={c} className={'wagon' + (empty ? ' empty' : '')} aria-label={empty ? 'Empty wagon' : c} onClick={() => !empty && speak(c, lang)}>
                <svg viewBox="0 0 120 120" aria-hidden="true"><G.Wagon color={empty ? '#fff' : WAGONS[i]} /></svg><span>{empty ? '?' : c}</span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="row">
        {r.q.opts.map(o => (
          <button key={o} className={'opt lt-opt' + (r.wob === o ? ' wobble' : '')}
            onClick={() => { if (isAdvancing()) return; if (o === r.q.cars[r.q.gap]) { setFull(true); speak(o, lang); r.win(1900); } else r.slip(o); }}>{o}</button>
        ))}
      </div>
    </GameFrame>
  );
}

const CVC: [string, string][] = [['cat', '🐱'], ['dog', '🐶'], ['pig', '🐷'], ['van', '🚐'], ['fox', '🦊'], ['hat', '🎩'], ['cup', '☕'], ['bus', '🚌'], ['sun', '☀️'], ['bed', '🛏️']];
const SOUND: Record<string, string> = Object.fromEntries('abcdefghijklmnopqrstuvwxyz'.split('').map((c, i) => [c, 'ah buh kuh duh eh fuh guh huh ih juh kuh luh muh nuh oh puh kwuh ruh sss tuh uh vuh wuh ks yuh zzz'.split(' ')[i]]));
/** Tap c, a, t to hear each sound, then find the picture of the whole word. */
export function BlendWords(p: Props) {
  const r = useRounds(p.activity.id, () => { const t = rand(CVC); return { t, opts: shuffle([t, ...shuffle(CVC.filter(w => w !== t)).slice(0, 2)]) }; });
  const [hit, setHit] = useState<number[]>([]);
  const word = r.q.t[0], ready = hit.length === 3;
  const ask = () => speak(ready ? 'Which picture is it?' : 'Tap each letter and listen');
  useEffect(() => { setHit([]); preloadSpeech([...word].map(c => SOUND[c])); }, [r.q]);
  useEffect(ask, []);
  return (
    <GameFrame {...p} r={r} say={ask}>
      <div className="big">
        <div className="blend">
          {[...word].map((c, i) => (
            <button key={i} className={'opt' + (hit.includes(i) ? ' lit' : '')} onClick={() => { speak(SOUND[c]); if (!hit.includes(i)) setHit([...hit, i]); }}>{c}</button>
          ))}
        </div>
        <div className="h blend-line" aria-hidden="true">{[...word].map((c, i) => <span key={i}>{hit.includes(i) ? c : '•'}</span>)}</div>
      </div>
      <div className="row" style={{ visibility: ready ? 'visible' : 'hidden' }}>
        {r.q.opts.map(([w, e]) => (
          <button key={w} className={'opt lt-opt' + (r.wob === w ? ' wobble' : '')} aria-label={w}
            onClick={() => { if (isAdvancing()) return; if (w === word) { speak(w); r.win(1900); } else r.slip(w); }}><Pic e={e} /></button>
        ))}
      </div>
    </GameFrame>
  );
}

import { useEffect, useState } from 'react';
import { Done, Frame, Props, rand, shuffle } from './Frame';
import { FIRST_WORDS, enUpper } from '../data/content';
import { speak, wobbleSound, preloadSpeech } from '../lib/speech';
import { cheerThen, isAdvancing } from '../lib/fx';
import { useStore } from '../store';
import { Pic, PicOrText, hasPic } from '../ui/Pic';

const ROUNDS = 8;
/** Three stars for at most one slip, two for up to three, otherwise one. */
const starsFor = (mistakes: number) => (mistakes <= 1 ? 3 : mistakes <= 3 ? 2 : 1);

interface Opt { v: string; label: string }
interface Round {
  /** Heading shown to the child. */
  text: string;
  /** Spoken when the round starts and when the speaker is tapped. */
  say: string;
  /** Big picture or letter shown above the choices. */
  show?: string;
  opts: Opt[];
  answer: string;
}
interface Cfg { make: () => Round; preload?: string[] }

const WORDS = Object.values(FIRST_WORDS).flat();
const LETTERS = enUpper.map(g => g.g);
const three = (right: string, pool: string[]) => shuffle([right, ...shuffle(pool.filter(x => x !== right)).slice(0, 2)]);

const CFG: Record<string, Cfg> = {
  'listen-touch': {
    preload: WORDS.map(w => w.w),
    make: () => {
      const t = rand(WORDS);
      return { text: 'Listen and touch the picture', say: t.w, answer: t.w,
        opts: shuffle([t, ...shuffle(WORDS.filter(w => w.w !== t.w)).slice(0, 2)]).map(w => ({ v: w.w, label: w.e })) };
    }
  },
  'find-letter': {
    preload: LETTERS,
    make: () => {
      const L = rand(LETTERS);
      return { text: 'Touch the letter you hear', say: L, answer: L, opts: three(L, LETTERS).map(x => ({ v: x, label: x })) };
    }
  },
  'first-letter': {
    make: () => {
      const i = Math.floor(Math.random() * enUpper.length);
      const g = enUpper[i];
      return { text: 'What letter does it start with?', say: g.hint ?? g.g, show: g.emoji, answer: g.g,
        opts: three(g.g, LETTERS).map(x => ({ v: x, label: x })) };
    }
  },
  'big-small': {
    make: () => {
      const L = rand(LETTERS);
      return { text: 'Find the small letter', say: L, show: L, answer: L.toLowerCase(),
        opts: three(L, LETTERS).map(x => ({ v: x.toLowerCase(), label: x.toLowerCase() })) };
    }
  }
};

/**
 * Eight-round quiz used by Listen & Touch, Find the Letter, First Letter and Big & Small.
 * A wrong tap wobbles and says "Try again" (only the first slip in a round counts). The best of 1 to 3 stars is saved per child.
 */
export function Quiz(p: Props) {
  const cfg = CFG[p.activity.id];
  const setBest = useStore(s => s.setBest);
  const [round, setRound] = useState(cfg.make);
  const [i, setI] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [missed, setMissed] = useState(false);
  const [wob, setWob] = useState('');
  const [done, setDone] = useState(0);
  useEffect(() => { if (cfg.preload) preloadSpeech(cfg.preload); }, [cfg]);
  const ask = () => speak(round.text, 'en', 0.9, () => speak(round.say));
  useEffect(() => { if (!done) { if (i === 0) ask(); else speak(round.say); } }, [round, done]);
  const again = () => { setI(0); setMistakes(0); setMissed(false); setDone(0); setRound(cfg.make()); };
  const pick = (o: Opt) => {
    if (isAdvancing()) return;
    if (o.v === round.answer) {
      if (i + 1 >= ROUNDS) {
        const n = starsFor(mistakes);
        setBest(p.activity.id, n);
        cheerThen(() => setDone(n));
      } else cheerThen(() => { setI(i + 1); setMissed(false); setRound(cfg.make()); }, 1100);
    } else {
      wobbleSound(); setWob(o.v); setTimeout(() => setWob(''), 400);
      if (!missed) { setMissed(true); setMistakes(m => m + 1); }
      speak('Try again');
    }
  };
  if (done) return <Frame {...p} bump={false}><Done stars={done} onAgain={again} onNext={p.onBack} /></Frame>;
  return (
    <Frame {...p} say={ask}>
      <div className="lt-prog" aria-label={`Round ${i + 1} of ${ROUNDS}`}><i style={{ width: `${((i + 1) / ROUNDS) * 100}%` }} /></div>
      <div className="big">
        {round.show && (hasPic(round.show) ? <div className="art"><Pic e={round.show} /></div> : <div className="g">{round.show}</div>)}
        {!round.show && <div className="art" aria-label={round.text}><Pic e="👂" /></div>}
      </div>
      <div className="row">
        {round.opts.map(o => (
          <button key={o.v} className={'opt lt-opt' + (wob === o.v ? ' wobble' : '')} aria-label={o.v} onClick={() => pick(o)}><PicOrText v={o.label} /></button>
        ))}
      </div>
    </Frame>
  );
}

import { useEffect, useState } from 'react';
import { Props, shuffle } from './Frame';
import { GameFrame } from './GameFrame';
import { useRounds, useSay } from './useRounds';
import { pop } from '../lib/speech';
import { isAdvancing } from '../lib/fx';
import { Pic } from '../ui/Pic';

type Line = [en: string, bn: string];
interface Steps { kind: 'steps'; ask: Line; steps: { pic: string; say: Line }[]; /** Steps already filled in. */ given?: number }
interface Ask { kind: 'ask'; ask: Line; answer: string; others: string[] }
type Task = Steps | Ask;
const q = (en: string, bn: string, answer: string, ...others: string[]): Ask => ({ kind: 'ask', ask: [en, bn], answer, others });

const DAILY: { steps: Steps[]; asks: Ask[] } = {
  steps: [
    { kind: 'steps', given: 1, ask: ["Let's wash our hands. What comes next?", 'চলো হাত ধুই। এরপর কী করব?'], steps: [
      { pic: 'hands-wet', say: ['Wet your hands', 'হাত ভেজাও'] }, { pic: 'hands-soap', say: ['Rub with soap', 'সাবান মাখো'] },
      { pic: 'hands-rinse', say: ['Rinse the soap away', 'পানি দিয়ে সাবান ধুয়ে ফেলো'] }, { pic: 'hands-dry', say: ['Dry with a towel', 'তোয়ালে দিয়ে মোছো'] }] },
    { kind: 'steps', ask: ["Let's brush our teeth. What comes first?", 'চলো দাঁত মাজি। আগে কী করব?'], steps: [
      { pic: 'brush-paste', say: ['Put toothpaste on the brush', 'ব্রাশে পেস্ট লাগাও'] }, { pic: 'brush-teeth', say: ['Brush your teeth', 'দাঁত মাজো'] }, { pic: 'rinse-cup', say: ['Rinse your mouth', 'কুলি করো'] }] }
  ],
  asks: [
    q('What do we brush our teeth with?', 'কী দিয়ে দাঁত মাজি?', '🪥', '🥄', '🧦'), q('It is raining. What do we need?', 'বৃষ্টি হচ্ছে। কী লাগবে?', '☂️', '🥄', '🪁'),
    q('What do we wear on our feet?', 'পায়ে কী পরি?', '👟', '🎩', '🎒'), q('Where do we sleep?', 'কোথায় ঘুমাই?', '🛏️', '🚗', '🚪'),
    q('What do we eat rice with?', 'কোনটা দিয়ে খাবার তুলে খাই?', '🥄', '🪥', '👟'), q('What do we carry books in?', 'বই কীসে করে নিই?', '🎒', '☕', '🎩'),
    q('What gives us light at night?', 'রাতে কোনটা আলো দেয়?', '💡', '🥁', '🛏️')
  ]
};
const NATURE: typeof DAILY = {
  steps: [
    { kind: 'steps', ask: ["Let's plant a tree. What comes first?", 'চলো গাছ লাগাই। আগে কী করব?'], steps: [
      { pic: 'dig', say: ['Dig a hole', 'গর্ত করো'] }, { pic: 'sow-seed', say: ['Put in the seed', 'বীজ বোনো'] }, { pic: 'water-can', say: ['Water it', 'পানি দাও'] }, { pic: '🌳', say: ['It grows into a tree', 'বড় গাছ হলো'] }] },
    { kind: 'steps', ask: ['How does a chicken grow? What comes first?', 'মুরগি কীভাবে বড় হয়? আগে কোনটা?'], steps: [
      { pic: '🥚', say: ['An egg', 'ডিম'] }, { pic: '🐤', say: ['A little chick', 'ছোট ছানা'] }, { pic: '🐓', say: ['A grown-up chicken', 'বড় মোরগ'] }] }
  ],
  asks: [
    q('I say quack and I swim. Who am I?', 'আমি প্যাঁক প্যাঁক করি, সাঁতার কাটি। আমি কে?', '🦆', '🐓', '🐱'), q('I have a long trunk. Who am I?', 'আমার লম্বা শুঁড় আছে। আমি কে?', '🐘', '🐰', '🐮'),
    q('I live in water and I have fins. Who am I?', 'আমি পানিতে থাকি, আমার পাখনা আছে। আমি কে?', '🐟', '🐦', '🐶'), q('I make honey. Who am I?', 'আমি মধু বানাই। আমি কে?', '🐝', '🐞', '🦋'),
    q('I give milk and say moo. Who am I?', 'আমি দুধ দিই, হাম্বা ডাকি। আমি কে?', '🐮', '🐶', '🦆'), q('I shine in the day and keep you warm. What am I?', 'আমি দিনে আলো দিই, গরম রাখি। আমি কী?', '☀️', '🌙', '☁️'),
    q('I come after the rain with seven colors. What am I?', 'বৃষ্টির পরে সাত রঙে আসি। আমি কী?', '🌈', '⭐', '🌳'), q('I can fly and sing. Who am I?', 'আমি উড়ি আর গান গাই। আমি কে?', '🐦', '🐟', '🐍')
  ]
};

function StepTask({ t, wob, onSlip, onWin }: { t: Steps; wob: string; onSlip: (k: string) => void; onWin: () => void }) {
  const { say } = useSay();
  const [n, setN] = useState(t.given ?? 0);
  const [opts] = useState(() => shuffle(t.steps.slice(t.given ?? 0)));
  const tap = (pic: string) => {
    if (isAdvancing() || n >= t.steps.length) return;
    const s = t.steps[n];
    if (pic !== s.pic) { onSlip(pic); return; }
    pop(); setN(n + 1);
    say(...s.say);
    if (n + 1 === t.steps.length) onWin();
  };
  return <>
    <div className="big steps" style={{ '--n': t.steps.length } as React.CSSProperties}>
      {t.steps.map((s, i) => <button key={s.pic} className={'step' + (i < n ? ' on' : i === n ? ' now' : '')} disabled={i >= n} aria-label={i < n ? s.say[0] : `Step ${i + 1}`} onClick={() => say(...s.say)}>{i < n ? <Pic e={s.pic} className="pop" /> : i + 1}</button>)}
    </div>
    <div className="row step-opts">
      {opts.map(s => <button key={s.pic} className={'opt lt-opt' + (wob === s.pic ? ' wobble' : '')} aria-label={s.say[0]} style={{ visibility: t.steps.indexOf(s) < n ? 'hidden' : 'visible' }} onClick={() => tap(s.pic)}><Pic e={s.pic} /></button>)}
    </div>
  </>;
}

function AskTask({ t, wob, onSlip, onWin }: { t: Ask; wob: string; onSlip: (k: string) => void; onWin: () => void }) {
  const [opts] = useState(() => shuffle([t.answer, ...t.others]));
  const [ok, setOk] = useState(false);
  return <>
    <div className="big"><div className="art" aria-hidden="true">{ok ? <Pic e={t.answer} className="pop" /> : <span className="askmark">?</span>}</div></div>
    <div className="row">{opts.map(o => <button key={o} className={'opt lt-opt' + (wob === o ? ' wobble' : '')} aria-label={o} onClick={() => { if (isAdvancing()) return; if (o === t.answer) { setOk(true); onWin(); } else onSlip(o); }}><Pic e={o} /></button>)}</div>
  </>;
}

/** Six rounds: the two step-by-step stories, each followed by two spoken questions. */
function Life({ set, ...p }: Props & { set: typeof DAILY }) {
  const { lang, say } = useSay();
  const plan = () => { const a = shuffle(set.asks); return [set.steps[0], a[0], a[1], set.steps[1], a[2], a[3]] as Task[]; };
  const [list, setList] = useState(plan);
  const r = useRounds(p.activity.id, n => n, list.length);
  const t = list[r.q];
  const ask = () => say(...t.ask);
  useEffect(() => { if (!r.stars) ask(); }, [t, r.stars, lang]);
  const props = { wob: r.wob, onSlip: r.slip };
  return (
    <GameFrame {...p} r={{ ...r, again: () => { setList(plan()); r.again(); } }} say={ask}>
      {t.kind === 'steps' ? <StepTask key={t.ask[0]} t={t} {...props} onWin={() => r.win(2200)} /> : <AskTask key={t.ask[0]} t={t} {...props} onWin={() => r.win()} />}
    </GameFrame>
  );
}
export const DailyLife = (p: Props) => <Life {...p} set={DAILY} />;
export const Nature = (p: Props) => <Life {...p} set={NATURE} />;

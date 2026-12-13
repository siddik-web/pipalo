import { useEffect, useState } from 'react';
import { Frame, Props, rand, shuffle } from './Frame';
import { Glyph, Lang, enUpper, enLower, enSounds, bnVowels, bnConsonants, bnSigns, hiragana, katakana, kanji, koVowels, koConsonants, koSyllables } from '../data/content';
import { speak, wobbleSound, preloadSpeech } from '../lib/speech';
import { cheer } from '../lib/fx';
import { Reel } from './Reel';
import { useStore } from '../store';

const PHONICS = 'ah buh kuh duh eh fuh guh huh ih juh kuh luh muh nuh oh puh kwuh ruh sss tuh uh vuh wuh ks yuh zzz'.split(' ');

interface Cfg { lang: Lang; sets: { label: string; items: Glyph[] }[]; phonics?: boolean }

const CFG: Record<string, Cfg> = {
  alphabet: { lang: 'en', sets: [{ label: 'ABC', items: enUpper }, { label: 'abc', items: enLower }] },
  'letter-sounds': { lang: 'en', phonics: true, sets: [{ label: 'Sounds', items: enUpper.map((g, i) => ({ ...g, say: PHONICS[i] })) }] },
  'bn-vowels': { lang: 'bn', sets: [{ label: 'স্বর', items: bnVowels }] },
  'bn-consonants': { lang: 'bn', sets: [{ label: 'ব্যঞ্জন', items: bnConsonants }] },
  'bn-signs': { lang: 'bn', sets: [{ label: 'কার', items: bnSigns }] },
  hiragana: { lang: 'ja', sets: [{ label: 'ひらがな', items: hiragana }] },
  katakana: { lang: 'ja', sets: [{ label: 'カタカナ', items: katakana }] },
  kanji: { lang: 'ja', sets: [{ label: '漢字', items: kanji }] },
  'ko-vowels': { lang: 'ko', sets: [{ label: '모음', items: koVowels }] },
  'ko-consonants': { lang: 'ko', sets: [{ label: '자음', items: koConsonants }] },
  'ko-syllables': { lang: 'ko', sets: [{ label: '가나다', items: koSyllables }] }
};

/** The example word with its letter picked out, like "<b>B</b>all". */
function Phonic({ g }: { g: Glyph }) {
  const w = g.hint ?? '';
  const k = w.toLowerCase().indexOf(g.g.toLowerCase());
  if (k < 0) return <>{w}</>;
  return <>{w.slice(0, k)}<b className="hl">{w[k]}</b>{w.slice(k + 1)}</>;
}

export function GlyphBoard(p: Props) {
  const toddler = useStore(s => s.age === '2-3');
  const cfg = CFG[p.activity.id];
  const sets = toddler ? cfg.sets.slice(0, 1) : cfg.sets; // toddlers: capitals only, no ABC/abc switch
  const [si, setSi] = useState(0);
  const items = sets[si].items;
  useEffect(() => { preloadSpeech(items.map(g => g.say)); }, [items]);
  const say = (i: number) => speak(items[i].say, cfg.lang);
  return (
    <Reel {...p} count={items.length} resetKey={si} onActive={say} onTap={say}
      chips={sets.length > 1 ? sets.map((s, i) => <button key={s.label} className={'pill' + (i === si ? ' on' : '')} onClick={() => setSi(i)}>{s.label}</button>) : undefined}
      render={i => { const g = items[i]; return <>
        <div className="g">{g.g}</div>
        {g.emoji && <div className="em">{g.emoji}</div>}
        {g.hint && <div className="h">{p.activity.id === 'alphabet' ? <Phonic g={g} /> : g.hint}</div>}
        {p.activity.id === 'alphabet' && <div className="snd">says /{enSounds[g.g.toUpperCase().charCodeAt(0) - 65]}/</div>}
      </>; }} />
  );
}

export function KanaSounds(p: Props) {
  const pool = [...hiragana, ...katakana];
  const next = () => {
    const t = rand(pool);
    const same = hiragana.includes(t) ? hiragana : katakana;
    return { t, opts: shuffle([t, ...shuffle(same.filter(x => x.g !== t.g)).slice(0, 2)]) };
  };
  const [q, setQ] = useState(next);
  const [wob, setWob] = useState('');
  const [attempts, setAttempts] = useState(0), [correct, setCorrect] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'try' | ''>('');
  const ask = () => speak(q.t.g, 'ja', 0.7);
  return (
    <Frame {...p} say={ask}>
      <div className="practice-progress-wrap">
        <div className="practice-progress-meta"><span>🎯 Practice</span><strong>{correct}/10 correct</strong><span>{attempts} tried</span></div>
        <div className="practice-progress" role="progressbar" aria-label="Kana practice questions" aria-valuemin={0} aria-valuemax={10} aria-valuenow={Math.min(attempts, 10)}><i style={{ width: Math.min(100, attempts * 10) + '%' }} /></div>
        <div className={'practice-feedback' + (feedback ? ' visible ' + feedback : '')} aria-live="polite">{feedback === 'correct' ? '✨ Great job! Correct!' : feedback === 'try' ? '💛 Good try — listen and try again!' : ' '}</div>
      </div>
      <div className="big"><button className="pill" onClick={ask}>🔊 Listen</button></div>
      <div className="row">
        {q.opts.map(o => (
          <button key={o.g} className={'opt' + (wob === o.g ? ' wobble' : '')} onClick={() => {
            if (o.g === q.t.g) { cheer(); setWob(''); const n = next(); setQ(n); setTimeout(() => speak(n.t.g, 'ja', 0.7), 700); }
            else { wobbleSound(); setWob(o.g); setTimeout(() => setWob(''), 400); }
          }}>{o.g}</button>
        ))}
      </div>
    </Frame>
  );
}

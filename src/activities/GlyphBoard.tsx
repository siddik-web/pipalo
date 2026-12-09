import { useEffect, useState } from 'react';
import { Frame, Props, rand, shuffle } from './Frame';
import { Glyph, Lang, enUpper, enLower, bnVowels, bnConsonants, bnSigns, hiragana, katakana, kanji } from '../data/content';
import { speak, wobbleSound, preloadSpeech } from '../lib/speech';
import { cheer } from '../lib/fx';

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
  kanji: { lang: 'ja', sets: [{ label: '漢字', items: kanji }] }
};

export function GlyphBoard(p: Props) {
  const cfg = CFG[p.activity.id];
  const [si, setSi] = useState(0);
  const items = cfg.sets[si].items;
  const [cur, setCur] = useState<Glyph>(items[0]);
  useEffect(() => { preloadSpeech(items.map(g => g.say)); }, [items]);
  const pick = (g: Glyph) => { setCur(g); speak(g.say, cfg.lang); };
  return (
    <Frame {...p}>
      <div className="big pop" key={cur.g} onClick={() => speak(cur.say, cfg.lang)}>
        <div className="g" style={{ color: p.activity.color }}>{cur.g}</div>
        {cur.emoji && <div style={{ fontSize: '3rem' }}>{cur.emoji}</div>}
        {cur.hint && <div className="h">{cur.hint}</div>}
        <button className="pill" aria-label="Listen" onClick={() => speak(cur.say, cfg.lang)}>🔊</button>
      </div>
      {cfg.sets.length > 1 && (
        <div className="row">
          {cfg.sets.map((s, i) => (
            <button key={s.label} className={'pill' + (i === si ? ' on' : '')} onClick={() => { setSi(i); setCur(s.items[0]); }}>{s.label}</button>
          ))}
        </div>
      )}
      <div className="glyphs">
        {items.map(g => (
          <button key={g.g} className={'glyph' + (g.g === cur.g ? ' sel' : '')} onClick={() => pick(g)}>{g.g}</button>
        ))}
      </div>
    </Frame>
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
  const ask = () => speak(q.t.g, 'ja', 0.7);
  return (
    <Frame {...p}>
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

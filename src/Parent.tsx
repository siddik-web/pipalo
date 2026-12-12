import { useState } from 'react';
import { useStore, Age } from './store';
import { ACTIVITIES, QUIZ_IDS, isFree } from './data/registry';
import { Paywall } from './Paywall';
import { LANG_NAME, Lang } from './data/content';
import { saveFile } from './lib/files';
import { hashPin, newSalt } from './lib/pin';
import { speak } from './lib/speech';

export function PinPad({ mode, onDone, onCancel }: { mode: 'set' | 'verify'; onDone: () => void; onCancel: () => void }) {
  const { pin, salt, set } = useStore();
  const [v, setV] = useState('');
  const [first, setFirst] = useState('');
  const [err, setErr] = useState('');

  const press = (d: string) => {
    const n = (v + d).slice(0, 4);
    setV(n);
    if (n.length < 4) return;
    setTimeout(async () => {
      if (mode === 'verify') {
        const ok = pin.length === 4 ? n === pin : (await hashPin(n, salt)) === pin;
        if (ok) onDone(); else { setErr('Try again'); setV(''); }
      } else if (!first) { setFirst(n); setV(''); }
      else if (n === first) { const s = newSalt(); set({ pin: await hashPin(n, s), salt: s }); onDone(); }
      else { setErr('PINs did not match'); setFirst(''); setV(''); }
    }, 120);
  };

  return (
    <div style={{ textAlign: 'center' }}>
      <h2>{mode === 'verify' ? 'Enter parent PIN' : first ? 'Confirm PIN' : 'Create a 4-digit PIN'}</h2>
      <div className="dots">{'●'.repeat(v.length)}{'○'.repeat(4 - v.length)}</div>
      <div className="sub" style={{ minHeight: 24 }}>{err}</div>
      <div className="pad" style={{ margin: '12px auto', width: 'fit-content' }}>
        {['1','2','3','4','5','6','7','8','9'].map(d => <button key={d} onClick={() => press(d)}>{d}</button>)}
        <button onClick={onCancel}>✕</button>
        <button onClick={() => press('0')}>0</button>
        <button onClick={() => setV(v.slice(0, -1))}>⌫</button>
      </div>
    </div>
  );
}

export function Parent({ onExit, onReset }: { onExit: () => void; onReset: () => void }) {
  const s = useStore();
  const [name, setName] = useState('');
  const [paywall, setPaywall] = useState(false);
  const mine = s.progress[s.activeProfile] ?? {};
  const myBest = s.best[s.activeProfile] ?? {};
  const skills = ACTIVITIES.filter(a => QUIZ_IDS.includes(a.id) && !s.disabled.includes(a.id));
  const next = [...skills].sort((x, y) => (myBest[x.id] ?? 0) - (myBest[y.id] ?? 0)).find(a => (myBest[a.id] ?? 0) < 3);
  const mins = Math.floor(s.usage.sec / 60);

  const exportData = () => {
    const blob = new Blob([JSON.stringify({ progress: s.progress, profiles: s.profiles, stars: s.stars, best: s.best, jigsaw: s.jigsaw, pianoLevel: s.pianoLevel }, null, 2)], { type: 'application/json' });
    saveFile('pipalo-backup.json', blob).catch(() => {});
  };
  const importData = (f?: File) => f?.text().then(t => s.restore(t));

  const note = (id: string, n: number) =>
    n === 0 ? null : n < 5 ? `Has started exploring ${id}.` : n < 20 ? `Enjoys ${id}; keeps coming back to it.` : `Spends lots of happy time with ${id}.`;

  return (
    <div className="screen">
      <div className="top">
        <button className="back" onClick={onExit}>←</button>
        <h2 className="title">Parent area</h2>
        <span />
      </div>

      <div className="panel">
        <h3>Pipalo Plus</h3>
        {s.plus
          ? <div className="sub">Unlocked. Thank you for supporting Pipalo! 💛</div>
          : <div className="sw"><span>Unlock everything with one payment</span><button className="pill on" onClick={() => setPaywall(true)}>See Plus</button></div>}
      </div>

      <div className="panel">
        <h3>Age group</h3>
        <div className="row">
          {(['2-3', '4-5', '6-8'] as Age[]).map(a => (
            <button key={a} className={'pill' + (s.age === a ? ' on' : '')} onClick={() => s.set({ age: a })}>{a}</button>
          ))}
        </div>
      </div>

      <div className="panel">
        <h3>Languages</h3>
        <div className="row">
          {(['en', 'bn', 'ja', 'ko'] as Lang[]).map(l => (
            <button key={l} className={'pill' + (s.langs.includes(l) ? ' on' : '')} onClick={() => s.toggleLang(l)}>{LANG_NAME[l]}</button>
          ))}
        </div>
      </div>

      <div className="panel">
        <h3>Voice (English and Bengali)</h3>
        <div className="row">
          {(['jessica', 'laura'] as const).map(v => (
            <button key={v} className={'pill' + (s.voice === v ? ' on' : '')}
              onClick={() => { s.set({ voice: v }); speak('welcome', 'en'); }}>{v === 'jessica' ? 'Jessica' : 'Laura'}</button>
          ))}
        </div>
      </div>

      <div className="panel">
        <h3>Screen time</h3>
        <div className="sw"><span>Daily limit: {s.limitMin} min</span>
          <input type="range" min={5} max={180} step={5} value={s.limitMin} onChange={e => s.set({ limitMin: +e.target.value })} />
        </div>
        <div className="sw"><span>Played today: {mins} min</span><button className="pill" onClick={onReset}>Reset</button></div>
      </div>

      <div className="panel">
        <h3>Children</h3>
        <div className="row" style={{ justifyContent: 'flex-start' }}>
          {s.profiles.map(p => (
            <button key={p.id} className={'pill' + (s.activeProfile === p.id ? ' on' : '')} onClick={() => s.set({ activeProfile: p.id })}>{p.name || 'Child'}</button>
          ))}
        </div>
        {s.profiles.length >= (s.plus ? 4 : 1) && !s.plus && <div className="sw"><span>More profiles need Pipalo Plus</span><button className="pill" onClick={() => setPaywall(true)}>See Plus</button></div>}
        {s.profiles.length < (s.plus ? 4 : 1) && (
          <div className="row" style={{ justifyContent: 'flex-start' }}>
            <input placeholder="Name (optional)" value={name} onChange={e => setName(e.target.value)} />
            <button className="pill" onClick={() => { s.addProfile(name); setName(''); }}>Add</button>
          </div>
        )}
      </div>

      <div className="panel">
        <h3>Options</h3>
        <label className="sw"><span>Child lock (PIN to enter this area)</span>
          <input type="checkbox" checked={s.childLock} onChange={e => s.set({ childLock: e.target.checked })} /></label>
        <label className="sw"><span>Left-hand tracing mode</span>
          <input type="checkbox" checked={s.leftHand} onChange={e => s.set({ leftHand: e.target.checked })} /></label>
        <div className="sw"><span>Change PIN</span><button className="pill" onClick={() => s.set({ pin: '', salt: '' })}>Reset PIN</button></div>
      </div>

      <div className="panel">
        <h3>Activities</h3>
        {ACTIVITIES.map(a => (
          <label key={a.id} className="sw"><span>{a.emoji} {a.title.en}{!s.plus && !isFree(a.id) ? ' 🔒' : ''}</span>
            <input type="checkbox" checked={!s.disabled.includes(a.id)} onChange={() => s.toggleActivity(a.id)} /></label>
        ))}
      </div>

      {skills.length > 0 && (
        <div className="panel">
          <h3>Skills</h3>
          {skills.map(a => {
            const n = myBest[a.id] ?? 0;
            return (
              <div key={a.id} className="skill">
                <div className="sw"><span>{a.emoji} {a.title.en}</span><span>{n ? `${'★'.repeat(n)}${'☆'.repeat(3 - n)}` : 'Not played yet'}</span></div>
                <div className="meter" role="progressbar" aria-label={`${a.title.en} best result`} aria-valuemin={0} aria-valuemax={3} aria-valuenow={n}><i style={{ width: `${(n / 3) * 100}%` }} /></div>
              </div>
            );
          })}
          <div className="sub">{next ? `Practise next: ${next.title.en}.` : 'All quizzes at three stars. Well done!'}</div>
          <div className="sub">Stars show your child's best round: three for at most one slip.</div>
        </div>
      )}

      <div className="panel">
        <h3>Progress</h3>
        {Object.keys(mine).length === 0 && <div className="sub">Nothing yet.</div>}
        {Object.entries(mine).map(([id, n]) => (
          <div key={id} className="sw"><span>{note(ACTIVITIES.find(a => a.id === id)?.title.en ?? id, n)}</span></div>
        ))}
        <div className="row">
          <button className="pill" onClick={exportData}>Back up</button>
          <label className="pill">Restore<input type="file" accept="application/json" hidden onChange={e => importData(e.target.files?.[0])} /></label>
        </div>
      </div>
      {paywall && <Paywall onClose={() => setPaywall(false)} />}
    </div>
  );
}

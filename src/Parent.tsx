import { useState } from 'react';
import { BackButton } from './ui/Controls';
import { Pic } from './ui/Pic';
import { TileArt } from './ui/TileArt';
import { Backspace, BookIcon, ClockIcon, Close, Download, Heart, LockIcon, Printer, Star, TargetIcon, Upload } from './ui/Icons';
import { useStore, playedToday, Age } from './store';
import { ACTIVITIES, QUIZ_IDS, isFree } from './data/registry';
import { WeeklyReport } from './WeeklyReport';
import { Paywall } from './Paywall';
import { SETS, printSheet } from './activities/Tracing';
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
        <button onClick={onCancel} aria-label="Cancel"><span className="sico"><Close /></span></button>
        <button onClick={() => press('0')}>0</button>
        <button onClick={() => setV(v.slice(0, -1))} aria-label="Delete"><span className="sico"><Backspace /></span></button>
      </div>
    </div>
  );
}

export function Parent({ onExit, onReset }: { onExit: () => void; onReset: () => void }) {
  const s = useStore();
  const [name, setName] = useState('');
  const [profileName, setProfileName] = useState('');
  const [setupDismissed, setSetupDismissed] = useState(false);
  const [paywall, setPaywall] = useState(false);
  const [restoreMsg, setRestoreMsg] = useState('');
  const mine = s.progress[s.activeProfile] ?? {};
  const myBest = s.best[s.activeProfile] ?? {};
  const skills = ACTIVITIES.filter(a => QUIZ_IDS.includes(a.id) && !s.disabled.includes(a.id));
  const next = [...skills].sort((x, y) => (myBest[x.id] ?? 0) - (myBest[y.id] ?? 0)).find(a => (myBest[a.id] ?? 0) < 3);
  const mins = Math.floor(playedToday(s.usage) / 60);
  const totalSessions = Object.values(mine).reduce((sum, count) => sum + count, 0);
  const earnedStars = s.stars[s.activeProfile] ?? 0;
  const activeChild = s.profiles.find(p => p.id === s.activeProfile);
  const needsProfileSetup = !activeChild?.name.trim() && !setupDismissed;
  const masteredSkills = skills.filter(a => (myBest[a.id] ?? 0) >= 3).length;
  const activeActivities = Object.keys(mine).length;

  const exportData = () => {
    const blob = new Blob([JSON.stringify({ progress: s.progress, profiles: s.profiles, stars: s.stars, best: s.best, jigsaw: s.jigsaw, pianoLevel: s.pianoLevel, log: s.log }, null, 2)], { type: 'application/json' });
    saveFile('pipalo-backup.json', blob).catch(() => {});
  };
  const importData = (f?: File) => f?.text().then(t => setRestoreMsg(s.restore(t) ? 'Backup restored.' : 'That file is not a Pipalo backup. Nothing was changed.'));

  const note = (id: string, n: number) =>
    n === 0 ? null : n < 5 ? `Has started exploring ${id}.` : n < 20 ? `Enjoys ${id}; keeps coming back to it.` : `Spends lots of happy time with ${id}.`;

  return (
    <div className="screen">
      <div className="top">
        <BackButton onClick={onExit} />
        <h2 className="title">Parent dashboard</h2>
        <span />
      </div>

      {needsProfileSetup && (
        <section className="parent-setup" aria-labelledby="parent-setup-title">
          <div className="parent-setup-heading"><span aria-hidden="true"><Pic e="✋" /></span><div><span className="parent-eyebrow">A QUICK START FOR GROWN-UPS</span><h3 id="parent-setup-title">Let’s set up your little learner</h3></div></div>
          <p>Personalise Pipalo in a few seconds. You can change these choices any time.</p>
          <label className="parent-setup-label" htmlFor="learner-name">Child’s name <span>Optional</span></label>
          <div className="parent-setup-input"><input id="learner-name" value={profileName} maxLength={24} placeholder="e.g. Sam" onChange={e => setProfileName(e.target.value)} /><button className="pill on" disabled={!profileName.trim()} onClick={() => { s.set({ profiles: s.profiles.map(p => p.id === s.activeProfile ? { ...p, name: profileName.trim() } : p) }); setProfileName(''); }}>Save</button></div>
          <div className="parent-setup-tips"><strong>Three gentle tips</strong><span><i className="sico"><ClockIcon /></i>Start with 5–10 minutes.</span><span><i className="sico"><Pic e="🌱" /></i>Let your child choose what feels fun.</span><span><i className="sico"><Heart /></i>Celebrate trying, not just getting it right.</span></div>
          <button className="parent-setup-skip" onClick={() => setSetupDismissed(true)}>I’ll do this later</button>
        </section>
      )}

      <section className="parent-overview" aria-label="Child learning overview">
        <div className="parent-overview-head">
          <div><span className="parent-eyebrow">YOUR CHILD'S LEARNING</span><h3>{activeChild?.name || 'Little learner'}</h3><p>A little progress every day adds up.</p></div>
          <span className="parent-avatar" aria-hidden="true"><Pic e="🌱" /></span>
        </div>
        <div className="parent-metrics">
          <div><span><Star size={26} /></span><strong>{earnedStars}</strong><small>Stars earned</small></div>
          <div><span className="sico"><TargetIcon /></span><strong>{masteredSkills}/{skills.length}</strong><small>Skills mastered</small></div>
          <div><span className="sico"><BookIcon /></span><strong>{totalSessions}</strong><small>Play sessions</small></div>
          <div><span className="sico"><ClockIcon /></span><strong>{mins}m</strong><small>Play today</small></div>
        </div>
        <div className="parent-overview-foot"><span>{activeActivities} activities explored</span><span>{s.age} years · {s.langs.length} languages</span></div>
      </section>

      <WeeklyReport />

      <div className="panel">
        <h3>Pipalo Plus</h3>
        {s.plus
          ? <div className="sub">Unlocked. Thank you for supporting Pipalo!</div>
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
        <h3>Language spoken in games</h3>
        <div className="row">
          {(['en', 'bn'] as const).map(l => (
            <button key={l} className={'pill' + (s.playLang === l ? ' on' : '')} aria-pressed={s.playLang === l} onClick={() => s.set({ playLang: l })}>{LANG_NAME[l]}</button>
          ))}
        </div>
        <div className="sub">Used by counting, sorting, clock, color mixing, daily life and nature games.</div>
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

      {s.plus && (
        <div className="panel">
          <h3>Printable tracing sheets</h3>
          <div className="row">
            {Object.values(SETS).flat().map(set => <button key={set.label} className="pill" onClick={() => printSheet(set.items)}><span className="sico"><Printer /></span>{set.label}</button>)}
          </div>
        </div>
      )}

      <div className="panel">
        <h3>Activities</h3>
        {ACTIVITIES.map(a => (
          <label key={a.id} className="sw"><span><i className="sico"><TileArt id={a.id} glyph={a.emoji} cls="sart" /></i>{a.title.en}{!s.plus && !isFree(a.id) && <i className="sico" style={{ marginLeft: 6 }}><LockIcon /></i>}</span>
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
                <div className="sw"><span><i className="sico"><TileArt id={a.id} glyph={a.emoji} cls="sart" /></i>{a.title.en}</span>{n ? <span className="mini-stars" aria-label={`${n} of 3 stars`}>{[0, 1, 2].map(i => <Star key={i} on={i < n} size={22} />)}</span> : <span>Not played yet</span>}</div>
                <div className="meter" role="progressbar" aria-label={`${a.title.en} best result`} aria-valuemin={0} aria-valuemax={3} aria-valuenow={n}><i style={{ width: `${(n / 3) * 100}%` }} /></div>
              </div>
            );
          })}
          <div className="sub">{next ? `Practise next: ${next.title.en}.` : 'All quizzes at three stars. Well done!'}</div>
          <div className="sub">Stars show your child's best round: three for at most one slip.</div>
        </div>
      )}

      <div className="panel parent-progress-panel">
        <div className="parent-section-heading"><div><span className="parent-eyebrow">LEARNING JOURNEY</span><h3>Activity history</h3></div><span className="parent-total">{totalSessions} sessions</span></div>
        {Object.keys(mine).length === 0 && <div className="parent-empty"><span><Pic e="🐻" /></span><strong>The learning journey starts here</strong><small>Completed activities will appear here as your child explores.</small></div>}
        {Object.entries(mine).sort((a,b) => b[1]-a[1]).map(([id, n]) => {
          const activity = ACTIVITIES.find(a => a.id === id);
          return <div key={id} className="parent-history-row"><span className="parent-history-icon">{activity ? <TileArt id={activity.id} glyph={activity.emoji} cls="sart" /> : <Pic e="🎈" />}</span><div className="parent-history-copy"><strong>{activity?.title.en ?? id}</strong><small>{note(activity?.title.en ?? id, n)}</small></div><span className="parent-history-count">{n}×</span></div>;
        })}
        <div className="parent-backup-actions">
          <button className="pill" onClick={exportData}><span className="sico"><Download /></span>Back up data</button>
          <label className="pill"><span className="sico"><Upload /></span>Restore data<input type="file" accept="application/json" hidden onChange={e => { importData(e.target.files?.[0]); e.target.value = ''; }} /></label>
        </div>
        <div className="sub" aria-live="polite">{restoreMsg}</div>
      </div>
      <div className="panel">
        <h3>Credits</h3>
        <div className="sub">Piano sounds: Salamander Grand Piano V3 by Alexander Holm, licensed CC BY 3.0 (creativecommons.org/licenses/by/3.0). Trimmed and converted to MP3.</div>
        {/* full address: the store apps open it in the phone's browser */}
        <a className="sub" href="https://siddik-web.github.io/pipalo/privacy.html" target="_blank" rel="noopener">Privacy policy</a>
      </div>
      {paywall && <Paywall onClose={() => setPaywall(false)} />}
    </div>
  );
}

import { useState } from 'react';
import { useStore, today } from './store';
import { ROOMS } from './data/rooms';

const mins = (sec: number) => Math.round(sec / 60);
const fmt = (sec: number) => { const m = mins(sec); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`; };

/** The last seven days for the active child: minutes per day, then time per subject. */
export function WeeklyReport() {
  const { log, activeProfile, limitMin } = useStore();
  const [pick, setPick] = useState(6);
  const mine = log[activeProfile] ?? {};
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setHours(12); d.setDate(d.getDate() - 6 + i);
    const by = mine[today(d)] ?? {};
    return { key: today(d), name: d.toLocaleDateString('en', { weekday: 'short' }), long: d.toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'short' }), by, sec: Object.values(by).reduce((a, b) => a + b, 0) };
  });
  const total = days.reduce((a, d) => a + d.sec, 0);
  const rooms = ROOMS.map(r => ({ name: r.name, sec: days.reduce((a, d) => a + r.ids.reduce((x, id) => x + (d.by[id] ?? 0), 0), 0) })).filter(r => r.sec > 0).sort((a, b) => b.sec - a.sec);
  const top = Math.max(...days.map(d => d.sec), 600);
  const limit = limitMin * 60;
  return (
    <section className="panel week" aria-labelledby="week-title">
      <h3 id="week-title">This week</h3>
      {total === 0 ? <div className="sub">Play time for each day will show here.</div> : <>
        <div className="week-total"><strong>{fmt(total)}</strong><span>{days[pick].long}: {fmt(days[pick].sec)}</span></div>
        <div className="week-bars">
          {limit <= top && <i className="week-limit" style={{ '--at': limit / top } as React.CSSProperties}><span>Limit<br />{limitMin}</span></i>}
          {days.map((d, i) => (
            <button key={d.key} className={i === pick ? 'on' : ''} aria-pressed={i === pick} aria-label={`${d.long}: ${fmt(d.sec)}`} onClick={() => setPick(i)} onPointerEnter={() => setPick(i)}>
              <span className="week-col"><b>{d.sec ? mins(d.sec) || '<1' : ''}</b><i style={{ '--at': d.sec / top } as React.CSSProperties} /></span><small>{d.name}</small>
            </button>
          ))}
        </div>
        <div className="sub">Minutes in activities each day</div>
        <h3 className="week-sub">Time by subject</h3>
        <ul className="week-rooms">
          {rooms.map(r => <li key={r.name}><span>{r.name}</span><i><b style={{ width: `${(r.sec / rooms[0].sec) * 100}%` }} /></i><span>{Math.round((r.sec / total) * 100) || '<1'}%</span></li>)}
        </ul>
      </>}
    </section>
  );
}

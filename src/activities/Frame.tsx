import { ReactNode, useEffect } from 'react';
import { Activity, GROUP_LABEL, GROUP_LANG } from '../data/registry';
import { useStore } from '../store';

export interface Props { activity: Activity; onBack: () => void }

export function Frame({ activity, onBack, children, bump = true }: Props & { children: ReactNode; bump?: boolean }) {
  const b = useStore(s => s.bump);
  useEffect(() => { if (bump) b(activity.id); }, [activity.id, b, bump]);
  const gl = GROUP_LANG[activity.group];
  return (
    <div className="screen activity-screen">
      <header className="activity-top">
        <button className="back" onClick={onBack} aria-label="Back">←</button>
        <div className="activity-heading">
          <span>{GROUP_LABEL[activity.group]}</span>
          <h2>{gl ? activity.title[gl] : activity.title.en}</h2>
        </div>
        <span className="activity-emblem" aria-hidden="true">{activity.emoji}</span>
      </header>
      <main className="activity-content">{children}</main>
    </div>
  );
}

export const rand = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)];
export const shuffle = <T,>(a: T[]): T[] => {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
};

import { ReactNode, useEffect } from 'react';
import { Activity, GROUP_LANG } from '../data/registry';
import { useStore } from '../store';

export interface Props { activity: Activity; onBack: () => void }

export function Frame({ activity, onBack, children, bump = true }: Props & { children: ReactNode; bump?: boolean }) {
  const b = useStore(s => s.bump);
  useEffect(() => { if (bump) b(activity.id); }, [activity.id, b, bump]);
  const gl = GROUP_LANG[activity.group];
  return (
    <div className="screen">
      <div className="top">
        <button className="back" onClick={onBack} aria-label="Back">←</button>
        <h2 className="title">{gl ? activity.title[gl] : activity.title.en}</h2>
        <span style={{ width: 54 }} />
      </div>
      {children}
    </div>
  );
}

export const rand = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)];
export const shuffle = <T,>(a: T[]): T[] => {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
};

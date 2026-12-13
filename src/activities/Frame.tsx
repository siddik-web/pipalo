import { ReactNode, useEffect } from 'react';
import { Activity, GROUP_LANG } from '../data/registry';
import { Age, useStore } from '../store';
import { speak } from '../lib/speech';

export interface Props { activity: Activity; onBack: () => void }

export function Frame({ activity, onBack, children, bump = true, say }: Props & { children: ReactNode; bump?: boolean; say?: () => void }) {
  const b = useStore(s => s.bump);
  useEffect(() => { if (bump) b(activity.id); }, [activity.id, b, bump]);
  const gl = GROUP_LANG[activity.group];
  const title = (gl && activity.title[gl]) || activity.title.en;
  return (
    <div className="screen activity-screen">
      <header className="activity-top">
        <button className="back" onClick={onBack} aria-label="Back">←</button>
        <h2 className="sr-only">{title}</h2>
        <button className="say" aria-label="Listen" onClick={say ?? (() => speak(title, gl ?? 'en'))}>🔊</button>
      </header>
      <main className="activity-content">{children}</main>
    </div>
  );
}

export const nPairs = (age: Age) => (age === '2-3' ? 3 : age === '4-5' ? 4 : 8);
export const nChoices = (age: Age) => (age === '6-8' ? 4 : 3);

/** The finish screen for every game: stars, again, next. Nothing to read. */
export function Done({ stars = 3, onAgain, onNext }: { stars?: number; onAgain: () => void; onNext: () => void }) {
  return (
    <section className="done" aria-live="polite">
      <div className="done-face" aria-hidden="true">🎉</div>
      <div className="done-stars" role="img" aria-label={`${stars} of 3 stars`}>{'⭐'.repeat(stars)}{'☆'.repeat(3 - stars)}</div>
      <div className="row">
        <button className="pill" aria-label="Play again" onClick={onAgain}>🔁</button>
        <button className="pill on" aria-label="Next" onClick={onNext}>▶️</button>
      </div>
    </section>
  );
}

export const rand = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)];
export const shuffle = <T,>(a: T[]): T[] => {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
};

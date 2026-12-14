import { ReactNode, useEffect } from 'react';
import { Activity, GROUP_LANG } from '../data/registry';
import { Age, useStore } from '../store';
import { speak } from '../lib/speech';
import { BackButton, NextButton, SayButton } from '../ui/Controls';
import { Replay, Star, Cheer } from '../ui/Icons';

export interface Props { activity: Activity; onBack: () => void }

export function Frame({ activity, onBack, children, bump = true, say }: Props & { children: ReactNode; bump?: boolean; say?: () => void }) {
  const b = useStore(s => s.bump);
  useEffect(() => { if (bump) b(activity.id); }, [activity.id, b, bump]);
  const gl = GROUP_LANG[activity.group];
  const title = (gl && activity.title[gl]) || activity.title.en;
  return (
    <div className="screen activity-screen">
      <header className="activity-top">
        <BackButton onClick={onBack} />
        <h2 className="sr-only">{title}</h2>
        <SayButton onClick={say ?? (() => speak(title, gl ?? 'en'))} />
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
      <div className="done-face" aria-hidden="true"><Cheer /></div>
      <div className="done-stars" role="img" aria-label={`${stars} of 3 stars`}>{[0, 1, 2].map(i => <Star key={i} on={i < stars} size={64} />)}</div>
      <div className="row">
        <button className="kbtn big-btn alt" aria-label="Play again" onClick={onAgain}><Replay /></button>
        <NextButton onClick={onNext} />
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

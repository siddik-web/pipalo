import { ReactNode } from 'react';
import { Done, Frame, Props } from './Frame';
import type { Rounds } from './useRounds';

/** Frame, progress bar and finish screen for any game built on useRounds. */
export function GameFrame({ r, say, children, ...p }: Props & { r: Rounds; say: () => void; children: ReactNode }) {
  if (r.stars) return <Frame {...p} bump={false}><Done stars={r.stars} onAgain={r.again} onNext={p.onBack} /></Frame>;
  return (
    <Frame {...p} say={say}>
      <div className="lt-prog" role="progressbar" aria-label="Round" aria-valuemin={1} aria-valuemax={r.total} aria-valuenow={r.round + 1}><i style={{ width: `${((r.round + 1) / r.total) * 100}%` }} /></div>
      {children}
    </Frame>
  );
}

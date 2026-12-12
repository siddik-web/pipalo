import { ReactNode, useEffect, useRef, useState } from 'react';
import { Props } from './Frame';
import { GROUP_LANG } from '../data/registry';
import { useStore } from '../store';

const PALETTE = ['#FF7043', '#29B6F6', '#66BB6A', '#AB47BC', '#EC407A', '#26A69A', '#5C6BC0', '#FFA726'];

interface ReelProps extends Props {
  count: number;
  /** Card content for index i. Only cards near the visible one are rendered. */
  render: (i: number) => ReactNode;
  /** A card came into view by swiping (also called once for the first card when the reel opens). */
  onActive: (i: number) => void;
  /** The visible card was tapped. */
  onTap: (i: number) => void;
  /** Changing this jumps back to the first card (for example a different set or category). */
  resetKey?: string | number;
  /** Optional chips shown under the title, such as ABC / abc. */
  chips?: ReactNode;
  /** Optional counter text for a card, defaults to "3 / 26". */
  counter?: (i: number) => string;
}

/**
 * Reels-style learning cards: one full-screen card at a time. Swipe up for the next, down for the previous,
 * tap the card to hear it. Uses native scroll snapping so it feels like a phone feed, and works with wheel and keyboard too.
 */
export function Reel({ activity, onBack, count, render, onActive, onTap, resetKey, chips, counter }: ReelProps) {
  const bump = useStore(s => s.bump);
  const toddler = useStore(s => s.age === '2-3');
  const box = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [tapped, setTapped] = useState(-1);
  const [moved, setMoved] = useState(false);
  const live = useRef({ onActive, active: 0, settled: -1 });
  live.current.onActive = onActive;
  const gl = GROUP_LANG[activity.group];
  const progress = count > 0 ? ((active + 1) / count) * 100 : 0;

  useEffect(() => { bump(activity.id); }, [activity.id, bump]);

  // Jump to the first card when the set changes (and when the reel first opens), then say it.
  useEffect(() => {
    box.current?.scrollTo({ top: 0 });
    live.current.active = 0; live.current.settled = 0;
    setActive(0); setMoved(false);
    live.current.onActive(0);
  }, [resetKey]);

  useEffect(() => {
    const el = box.current!;
    let raf = 0, settle = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const i = Math.max(0, Math.min(count - 1, Math.round(el.scrollTop / el.clientHeight)));
        if (i !== live.current.active) { live.current.active = i; setActive(i); setMoved(true); }
        // Speak as soon as a new card is mostly on screen (not after the scroll ends) so sound tracks fast swipes.
        // The tiny delay skips cards a fling passes over; the latest card always wins.
        clearTimeout(settle);
        if (live.current.settled !== live.current.active) {
          settle = window.setTimeout(() => {
            if (live.current.settled !== live.current.active) { live.current.settled = live.current.active; live.current.onActive(live.current.active); }
          }, 50);
        }
      });
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => { el.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); clearTimeout(settle); };
  }, [count]);

  const go = (i: number) => {
    const el = box.current!;
    const to = ((i % count) + count) % count; // wraps around at either end
    el.scrollTo({ top: to * el.clientHeight, behavior: 'smooth' });
  };
  const tap = (i: number) => { onTap(i); setTapped(i); setTimeout(() => setTapped(-1), 450); };

  return (
    <div className="reelscreen">
      <div className="reel-progress" role="progressbar" aria-label="Learning progress" aria-valuemin={0} aria-valuemax={count} aria-valuenow={Math.min(active + 1, count)}>
        <span style={{ width: progress + '%' }} />
      </div>
      <div className="reeltop">
        <button className="back" onClick={onBack} aria-label="Back">←</button>
        <h2 className="reeltitle">{gl ? activity.title[gl] : activity.title.en}</h2>
        <span className="pill reelcount">{counter ? counter(active) : `${active + 1} / ${count}`}</span>
      </div>
      {chips && <div className="reelchips">{chips}</div>}
      <div className="reel" ref={box} tabIndex={0} aria-label="Swipe up or down for the next card, tap a card to hear it">
        {Array.from({ length: count }, (_, i) => (
          <div key={i} className="reelitem" style={{ background: PALETTE[i % PALETTE.length] }}>
            {Math.abs(i - active) <= 2 && (
              <button className={'reelcard' + (tapped === i ? ' wobble' : '')} onClick={() => tap(i)} aria-label="Tap to hear">
                {render(i)}
                <span className="reelhint">{toddler ? '🔊' : '🔊 Tap to hear'}</span>
              </button>
            )}
          </div>
        ))}
      </div>
      <div className="reelnav">
        <button className="pill" aria-label="Previous card" onClick={() => go(active - 1)}>▲</button>
        <button className="pill" aria-label="Next card" onClick={() => go(active + 1)}>▼</button>
      </div>
      {!moved && count > 1 && <div className="swipehint" aria-hidden="true">⌃<span>Swipe up</span></div>}
    </div>
  );
}

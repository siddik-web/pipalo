import { useEffect, useRef, useState } from 'react';
import { useStore } from './store';
import { ACTIVITIES } from './data/registry';
import { speak, preloadSpeech } from './lib/speech';
import { ParentHold } from './ParentHold';
import { ToddlerArt } from './ToddlerArt';
import { tone } from './lib/speech';

// Bright, cohesive tile colours (face). The CSS derives the darker bottom lip from --lip.
const TILE: Record<string, [string, string]> = {
  'animal-sounds': ['#FFB547', '#D98A12'],
  'bubble-pop': ['#4CC9F0', '#1E96C4'],
  'color-tap': ['#FF6B8A', '#D63F63'],
  shapes: ['#B77CFF', '#8A4FD6'],
  'body-parts': ['#FF8A5B', '#D6602F'],
  numbers: ['#4ADE80', '#22A857'],
  alphabet: ['#FFD93D', '#D9AB0A'],
};

// Free, toddler-friendly activities only: no lock or paywall is ever shown at age 2-3.
const IDS = ['animal-sounds', 'bubble-pop', 'color-tap', 'shapes', 'body-parts', 'numbers', 'alphabet'];

export function ToddlerHome({ onOpen, onParent }: { onOpen: (id: string) => void; onParent: () => void }) {
  const { disabled } = useStore();
  const [wiggle, setWiggle] = useState('');
  const items = IDS.map(id => ACTIVITIES.find(a => a.id === id)!).filter(a => !disabled.includes(a.id));

  const timer = useRef<number>();
  useEffect(() => { preloadSpeech(items.map(a => a.title.en)); return () => clearTimeout(timer.current); }, []); // first taps play instantly

  const tap = (id: string, name: string) => {
    speak(name);
    tone(660, 0.08, 'triangle', 0.15); // soft push-button click
    navigator.vibrate?.(15);
    setWiggle(id);
    clearTimeout(timer.current); // fast taps: only the last tile opens, matching the last voice heard
    timer.current = window.setTimeout(() => onOpen(id), 400); // let the child hear the name first
  };

  return (
    <div className="screen toddler">
      <span className="mascot" aria-hidden="true">🐥</span>
      <div className="tgrid">
        {items.map(a => (
          <button key={a.id} className={`tile ttile${wiggle === a.id ? ' wobble' : ''}`} style={{ '--face': TILE[a.id]?.[0] ?? a.color, '--lip': TILE[a.id]?.[1] ?? '#0003' } as React.CSSProperties} aria-label={a.title.en} onClick={() => tap(a.id, a.title.en)}>
            <ToddlerArt id={a.id} />
          </button>
        ))}
      </div>
      <ParentHold className="thold" onParent={onParent} />
    </div>
  );
}

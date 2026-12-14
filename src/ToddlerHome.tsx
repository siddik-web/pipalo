import { useState } from 'react';
import { useStore } from './store';
import { ACTIVITIES } from './data/registry';
import { speak } from './lib/speech';
import { ParentHold } from './ParentHold';

// Free, toddler-friendly activities only: no lock or paywall is ever shown at age 2-3.
const IDS = ['animal-sounds', 'bubble-pop', 'color-tap', 'shapes', 'body-parts', 'numbers', 'alphabet'];

export function ToddlerHome({ onOpen, onParent }: { onOpen: (id: string) => void; onParent: () => void }) {
  const { disabled } = useStore();
  const [wiggle, setWiggle] = useState('');
  const items = IDS.map(id => ACTIVITIES.find(a => a.id === id)!).filter(a => !disabled.includes(a.id));

  const tap = (id: string, name: string) => {
    speak(name);
    setWiggle(id);
    setTimeout(() => onOpen(id), 400); // let the child hear the name first
  };

  return (
    <div className="screen toddler">
      <span className="mascot" aria-hidden="true">🐥</span>
      <div className="tgrid">
        {items.map(a => (
          <button key={a.id} className={`tile ttile${wiggle === a.id ? ' wobble' : ''}`} style={{ background: a.color }} aria-label={a.title.en} onClick={() => tap(a.id, a.title.en)}>
            <span className="em">{a.emoji}</span>
          </button>
        ))}
      </div>
      <ParentHold className="thold" onParent={onParent} />
    </div>
  );
}

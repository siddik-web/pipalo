import { useEffect, useRef, useState } from 'react';
import { BackButton } from './ui/Controls';
import { useStore } from './store';
import { Lang } from './data/content';
import { Activity } from './data/registry';
import { ROOMS, RoomId, FLAGS, roomItems, activityLang } from './data/rooms';
import { speak, preloadSpeech } from './lib/speech';
import { ToddlerHome } from './ToddlerHome';
import { ParentHold } from './ParentHold';

/** Remembers the flag per room, so coming back from a game keeps the language. */
const picked: Partial<Record<RoomId, Lang>> = {};

interface Props { room?: RoomId; onRoom: (id: RoomId) => void; onOpen: (id: string) => void; onBack: () => void; onParent: () => void }

export function Home({ room, onRoom, onOpen, onBack, onParent }: Props) {
  const { age, langs, disabled, plus, activeProfile, best } = useStore();
  const [, redraw] = useState(0);
  const timer = useRef<number>();
  useEffect(() => () => clearTimeout(timer.current), [room]);
  useEffect(() => { // warm the names on this list so the first taps are voiced instantly
    const v = { age, langs, disabled, plus };
    const names = room ? roomItems(ROOMS.find(r => r.id === room)!.ids, v).map(a => a.title[activityLang(a)] ?? a.title.en) : ROOMS.map(r => r.name);
    preloadSpeech(names);
  }, [room, age, langs, disabled, plus]);

  if (age === '2-3') return <ToddlerHome onOpen={onOpen} onParent={onParent} />;

  const view = { age, langs, disabled, plus };
  const myBest = best[activeProfile] ?? {};
  // Let the child hear the name before the screen changes.
  const tap = (name: string, lang: Lang, go: () => void) => { speak(name, lang); clearTimeout(timer.current); timer.current = window.setTimeout(go, 400); };
  const nameOf = (a: Activity) => a.title[activityLang(a)] ?? a.title.en;

  if (room) {
    const all = roomItems(ROOMS.find(r => r.id === room)!.ids, view);
    const flags = [...new Set(all.map(activityLang))];
    const flag = flags.find(l => l === picked[room]) ?? flags[0];
    return (
      <div className="screen kid">
        <header className="kid-top"><BackButton onClick={onBack} /></header>
        {flags.length > 1 && (
          <div className="kid-flags">
            {flags.map(l => <button key={l} className={'pill' + (l === flag ? ' on' : '')} aria-label={l} aria-pressed={l === flag} onClick={() => { picked[room] = l; redraw(n => n + 1); }}>{FLAGS[l]}</button>)}
          </div>
        )}
        <main className="kid-grid">
          {all.filter(a => activityLang(a) === flag).map(a => (
            <button key={a.id} className="kid-tile" style={{ background: a.color }} aria-label={a.title.en} onClick={() => tap(nameOf(a), activityLang(a), () => onOpen(a.id))}>
              <span>{a.emoji}</span>
              {myBest[a.id] > 0 && <small>{'⭐'.repeat(myBest[a.id])}</small>}
            </button>
          ))}
        </main>
      </div>
    );
  }

  return (
    <div className="screen kid">
      <header className="kid-top">
        <span className="mascot" aria-hidden="true">🐥</span>
        <ParentHold className="phold" onParent={onParent} />
      </header>
      <main className="kid-grid home-grid">
        {ROOMS.map(r => {
          const items = roomItems(r.ids, view);
          if (!items.length) return null;
          return (
            <button key={r.id} className="kid-tile" style={{ background: r.color }} aria-label={r.name}
              onClick={() => tap(r.name, 'en', () => (items.length === 1 ? onOpen(items[0].id) : onRoom(r.id)))}>
              <span>{r.emoji}</span>
            </button>
          );
        })}
      </main>
    </div>
  );
}

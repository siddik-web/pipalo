import { useState } from 'react';
import { useStore } from './store';
import { ACTIVITIES, GROUP_LABEL, Group, GROUP_LANG } from './data/registry';
import { PinPad } from './Parent';

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
};

const ORDER: Group[] = ['letters', 'numbers', 'bn', 'ja', 'art', 'play'];

export function Home({ onOpen, onParent }: { onOpen: (id: string) => void; onParent: () => void }) {
  const { age, langs, disabled, pin, childLock, profiles, activeProfile, stars } = useStore();
  const me = profiles.find(p => p.id === activeProfile);
  const myStars = stars[activeProfile] ?? 0;
  const [gate, setGate] = useState(false);

  const visible = ACTIVITIES.filter(a => {
    if (disabled.includes(a.id)) return false;
    const gl = GROUP_LANG[a.group];
    if (gl && !langs.includes(gl)) return false;
    if (a.group === 'letters' && !langs.includes('en') && a.id !== 'writing-board') return false;
    return true;
  });

  const rank = (ids: typeof visible) => [...ids].sort((x, y) => Number(y.ages.includes(age)) - Number(x.ages.includes(age)));

  return (
    <div className="screen">
      <div className="top">
        <div className="hero">
          <span className="mascot" aria-hidden="true">🐥</span>
          <div>
            <h1>Pipalo</h1>
            <div className="sub">{greeting()}{me?.name ? `, ${me.name}` : ''}! What shall we play?</div>
          </div>
        </div>
        <span className="pill stars" aria-label={`${myStars} stars`}>⭐ {myStars}</span>
        <button className="pill" onClick={() => (childLock ? setGate(true) : onParent())} aria-label="Parent area">🔒 Parents</button>
      </div>
      {ORDER.map(g => {
        const items = rank(visible.filter(a => a.group === g));
        if (!items.length) return null;
        return (
          <section key={g}>
            <div className="group">{GROUP_LABEL[g]}</div>
            <div className="grid">
              {items.map((a, idx) => (
                <button key={a.id} className="tile" style={{ background: a.color, animationDelay: `${Math.min(idx, 12) * 40}ms` }} onClick={() => onOpen(a.id)}>
                  <span className="em">{a.emoji}</span>
                  <span className="nm">{GROUP_LANG[a.group] ? a.title[GROUP_LANG[a.group]!] : a.title.en}</span>
                </button>
              ))}
            </div>
          </section>
        );
      })}
      {gate && (
        <div className="lock">
          <PinPad mode={pin ? 'verify' : 'set'} onDone={() => { setGate(false); onParent(); }} onCancel={() => setGate(false)} />
        </div>
      )}
    </div>
  );
}

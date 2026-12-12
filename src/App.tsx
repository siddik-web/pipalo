import { useEffect, useState } from 'react';
import { useStore, playedToday } from './store';
import { Home } from './Home';
import { Parent, PinPad } from './Parent';
import { ACTIVITIES, isFree } from './data/registry';
import { initPurchases } from './lib/purchases';
import { RENDERERS } from './activities';

type Route = { name: 'home' } | { name: 'activity'; id: string } | { name: 'parent' };

export function App() {
  const [route, setRoute] = useState<Route>({ name: 'home' });
  const { usage, limitMin, tick, resetUsage, pin, plus, age } = useStore();
  const [unlock, setUnlock] = useState(false);
  const overLimit = playedToday(usage) >= limitMin * 60;

  useEffect(() => { initPurchases(); }, []);

  useEffect(() => {
    // Keeps running on the lock screen: tick() stops counting at the limit and unlocks when the day changes.
    if (route.name === 'parent') return;
    const t = setInterval(() => { if (!document.hidden) tick(); }, 1000);
    return () => clearInterval(t);
  }, [route.name, tick]);

  if (overLimit && route.name !== 'parent') {
    return (
      <div className="lock">
        <div style={{ fontSize: '4rem' }}>🌙</div>
        <h2>Time to rest!</h2>
        <p className="sub">Great playing today. See you tomorrow.</p>
        {unlock
          ? <PinPad mode={pin ? 'verify' : 'set'} onDone={() => { setUnlock(false); setRoute({ name: 'parent' }); }} onCancel={() => setUnlock(false)} />
          : <button className="pill" onClick={() => setUnlock(true)}>🔒 Parent</button>}
      </div>
    );
  }

  if (route.name === 'parent') return <Parent onExit={() => setRoute({ name: 'home' })} onReset={resetUsage} />;
  if (route.name === 'activity' && (plus || isFree(route.id))) {
    const act = ACTIVITIES.find(a => a.id === route.id)!;
    const View = RENDERERS[act.id];
    return <div data-toddler={age === '2-3' ? '' : undefined}><View activity={act} onBack={() => setRoute({ name: 'home' })} /></div>;
  }
  return <Home onOpen={id => setRoute({ name: 'activity', id })} onParent={() => setRoute({ name: 'parent' })} />;
}

import { useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { App as NativeApp } from '@capacitor/app';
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

  // Leaving home adds one history entry, so the browser and Android Back buttons return home.
  const open = (r: Route) => { if (route.name === 'home') history.pushState(null, ''); setRoute(r); };
  const goHome = () => history.back();
  useEffect(() => {
    const pop = () => setRoute({ name: 'home' });
    window.addEventListener('popstate', pop);
    const native = Capacitor.isNativePlatform()
      ? NativeApp.addListener('backButton', ({ canGoBack }) => { if (canGoBack) history.back(); else NativeApp.minimizeApp(); })
      : null;
    return () => { window.removeEventListener('popstate', pop); native?.then(h => h.remove()); };
  }, []);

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
          ? <PinPad mode={pin ? 'verify' : 'set'} onDone={() => { setUnlock(false); open({ name: 'parent' }); }} onCancel={() => setUnlock(false)} />
          : <button className="pill" onClick={() => setUnlock(true)}>🔒 Parent</button>}
      </div>
    );
  }

  if (route.name === 'parent') return <Parent onExit={goHome} onReset={resetUsage} />;
  if (route.name === 'activity' && (plus || isFree(route.id))) {
    const act = ACTIVITIES.find(a => a.id === route.id)!;
    const View = RENDERERS[act.id];
    return <div data-toddler={age === '2-3' ? '' : undefined}><View activity={act} onBack={goHome} /></div>;
  }
  return <Home onOpen={id => open({ name: 'activity', id })} onParent={() => open({ name: 'parent' })} />;
}

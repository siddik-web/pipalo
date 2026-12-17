import { useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { App as NativeApp } from '@capacitor/app';
import { useStore, playedToday } from './store';
import { Home } from './Home';
import { Parent, PinPad } from './Parent';
import { ACTIVITIES, isFree } from './data/registry';
import { initPurchases } from './lib/purchases';
import { speak } from './lib/speech';
import { RENDERERS } from './activities';
import type { RoomId } from './data/rooms';
import { Pic } from './ui/Pic';
import { LockIcon } from './ui/Icons';
import { themeVars } from './data/theme';

type Route = { name: 'home'; room?: RoomId } | { name: 'activity'; id: string } | { name: 'parent' };

export function App() {
  const [route, setRoute] = useState<Route>({ name: 'home' });
  const { usage, limitMin, tick, resetUsage, pin, plus, age } = useStore();
  const [unlock, setUnlock] = useState(false);
  const overLimit = playedToday(usage) >= limitMin * 60;

  useEffect(() => { initPurchases(); }, []);
  useEffect(() => { if (overLimit) speak('Time to rest! See you tomorrow.'); }, [overLimit]);

  // Every screen change adds a history entry, so Back walks activity → room → home.
  const open = (r: Route) => { history.pushState(r, ''); setRoute(r); };
  const goBack = () => history.back();
  useEffect(() => {
    const pop = (e: PopStateEvent) => setRoute(e.state ?? { name: 'home' });
    window.addEventListener('popstate', pop);
    const native = Capacitor.isNativePlatform()
      ? NativeApp.addListener('backButton', ({ canGoBack }) => { if (canGoBack) history.back(); else NativeApp.minimizeApp(); })
      : null;
    return () => { window.removeEventListener('popstate', pop); native?.then(h => h.remove()); };
  }, []);

  useEffect(() => {
    // Keeps running on the lock screen: tick() stops counting at the limit and unlocks when the day changes.
    if (route.name === 'parent') return;
    const t = setInterval(() => { if (!document.hidden) tick(route.name === 'activity' ? route.id : undefined); }, 1000);
    return () => clearInterval(t);
  }, [route, tick]);

  if (overLimit && route.name !== 'parent') {
    return (
      <div className="lock">
        <div className="hero-art" aria-hidden="true"><Pic e="🌙" /></div>
        {unlock
          ? <PinPad mode={pin ? 'verify' : 'set'} onDone={() => { setUnlock(false); open({ name: 'parent' }); }} onCancel={() => setUnlock(false)} />
          : <button className="pill" aria-label="Parent" onClick={() => setUnlock(true)}><span className="sico"><LockIcon /></span></button>}
      </div>
    );
  }

  if (route.name === 'parent') return <Parent onExit={goBack} onReset={resetUsage} />;
  if (route.name === 'activity' && (plus || isFree(route.id))) {
    const act = ACTIVITIES.find(a => a.id === route.id)!;
    const View = RENDERERS[act.id];
    return <div className="act-root" style={themeVars(act.id, act.group)} data-toddler={age === '2-3' ? '' : undefined}><View key={act.id} activity={act} onBack={goBack} /></div>;
  }
  return <Home room={route.name === 'home' ? route.room : undefined} onRoom={room => open({ name: 'home', room })}
    onOpen={id => open({ name: 'activity', id })} onBack={goBack} onParent={() => open({ name: 'parent' })} />;
}

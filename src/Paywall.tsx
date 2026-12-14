import { ReactNode, useEffect, useState } from 'react';
import { useStore } from './store';
import { Cheer, Star, Family, Infinity, BookIcon, PencilIcon as Pencil } from './ui/Icons';
import { Flag, MascotChick } from './ui/TileArt';
import { buyPlus, canBuy, priceLabel, restorePurchases } from './lib/purchases';

const PERKS: { icon: ReactNode; text: string }[] = [
  { icon: <span className="perk-flags"><Flag l="bn" /><Flag l="ja" /><Flag l="ko" /></span>, text: 'Bangla, Japanese and Korean lessons' },
  { icon: <span className="sico"><BookIcon /></span>, text: 'Storybooks, rhymes & piano' },
  { icon: <span className="sico"><Pencil /></span>, text: 'Tracing, basic math, letter sounds, jigsaw' },
  { icon: <span className="sico"><Family /></span>, text: 'Up to 4 child profiles' },
  { icon: <span className="sico"><Infinity /></span>, text: 'One payment. No subscription, no ads, ever.' }
];

export function Paywall({ onClose }: { onClose: () => void }) {
  const plus = useStore(s => s.plus);
  const [q] = useState(() => { const a = 3 + Math.floor(Math.random() * 6), b = 3 + Math.floor(Math.random() * 6); return { a, b }; });
  const [ans, setAns] = useState('');
  const [passed, setPassed] = useState(false);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [price, setPrice] = useState<string | null>(null);

  useEffect(() => { if (passed && canBuy()) priceLabel().then(setPrice); }, [passed]);
  useEffect(() => { if (plus) setMsg('Thank you! Pipalo Plus is unlocked.'); }, [plus]);

  const check = () => { if (+ans === q.a * q.b) setPassed(true); else { setMsg('Not quite. This step is for grown-ups.'); setAns(''); } };
  const run = async (f: () => Promise<string | null | boolean>) => {
    setBusy(true); setMsg('');
    try { const r = await f(); if (typeof r === 'string') setMsg(r); else if (r === false) setMsg('No earlier purchase found.'); }
    catch { setMsg('Something went wrong. Please try again.'); }
    setBusy(false);
  };

  return (
    <div className="lock" role="dialog" aria-label="Pipalo Plus">
      <div className="hero-art" aria-hidden="true"><MascotChick /><Star size={44} /></div>
      <h2>Pipalo Plus</h2>
      {plus ? (
        <>
          <div className="hero-art" aria-hidden="true"><Cheer /></div>
          <p className="sub">{msg}</p>
          <button className="pill on" onClick={onClose}>Back to play</button>
        </>
      ) : !passed ? (
        <>
          <p className="sub">Grown-ups only: what is {q.a} × {q.b}?</p>
          <input inputMode="numeric" value={ans} autoFocus onKeyDown={e => e.key === 'Enter' && check()} onChange={e => setAns(e.target.value.replace(/\D/g, ''))} style={{ width: 120, textAlign: 'center', fontSize: '1.4rem' }} aria-label="Answer" />
          <div className="sub" style={{ minHeight: 24 }}>{msg}</div>
          <div className="row"><button className="pill on" onClick={check}>OK</button><button className="pill" onClick={onClose}>Not now</button></div>
        </>
      ) : (
        <>
          <ul style={{ textAlign: 'left', fontWeight: 800, lineHeight: 1.9, listStyle: 'none', padding: 0, margin: 0 }}>
            {PERKS.map(p => <li key={p.text} className="perk">{p.icon}<span>{p.text}</span></li>)}
          </ul>
          {canBuy() ? (
            <div className="row">
              <button className="pill on" disabled={busy} onClick={() => run(buyPlus)}>Unlock{price ? ` · ${price}` : ''}</button>
              <button className="pill" disabled={busy} onClick={() => run(restorePurchases)}>Restore purchase</button>
            </div>
          ) : (
            <p className="sub">Pipalo Plus is available in the Android and iOS apps.</p>
          )}
          {import.meta.env.DEV && <button className="pill" onClick={() => useStore.getState().set({ plus: true })}>Dev: unlock</button>}
          <div className="sub" style={{ minHeight: 24 }}>{msg}</div>
          <button className="pill" onClick={onClose}>Close</button>
        </>
      )}
    </div>
  );
}

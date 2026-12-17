import type { CSSProperties } from 'react';
import { themeFor, type Shape } from '../data/themes';
import { speak } from '../lib/speech';

const PATHS: Record<Shape, string> = {
  star: 'M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.1 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8z',
  snow: 'M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9 4l3 2 3-2M9 20l3-2 3 2',
  flower: 'M12 3a3.5 3.5 0 0 1 3.4 4.4 3.5 3.5 0 0 1 4.7 4.2 3.5 3.5 0 0 1-2.4 4.9A3.5 3.5 0 0 1 12 21a3.5 3.5 0 0 1-5.7-4.5 3.5 3.5 0 0 1-2.4-4.9 3.5 3.5 0 0 1 4.7-4.2A3.5 3.5 0 0 1 12 3z',
  sun: 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 1v3M12 20v3M1 12h3M20 12h3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1',
  drop: 'M12 2.5C8 8 5.5 11.4 5.5 15a6.5 6.5 0 0 0 13 0C18.5 11.4 16 8 12 2.5z',
  moon: 'M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z',
  leaf: 'M20 4C9 4 4 9 4 15c0 2 .8 3.7 2 5 6 0 14-3 14-16zM4 20c3-5 7-8 11-10',
  kite: 'M12 2l7 8-7 10-7-10zM12 2v18M5 10h14M12 20c-1 1.5 1 2 0 3'
};
const STROKE: Shape[] = ['snow', 'sun', 'kite'];
/** Fixed spread, so the layer looks the same on every render. */
const BITS = Array.from({ length: 14 }, (_, i) => ({ left: (i * 37 + 8) % 96, size: 22 + ((i * 13) % 26), delay: -((i * 1.7) % 12), dur: 11 + ((i * 5) % 9), rot: (i * 47) % 60 - 30 }));

export function ThemeLayer({ on }: { on: boolean }) {
  if (!on) return null;
  const t = themeFor();
  const stroke = STROKE.includes(t.shape);
  return (
    <div className={`theme-layer m-${t.motion}`} aria-hidden="true" style={{ background: `linear-gradient(${t.sky[0]}, ${t.sky[1]} 55%, ${t.sky[2]})`, color: t.ink } as CSSProperties}>
      {BITS.map((b, i) => (
        <svg key={i} viewBox="0 0 24 24" style={{ left: `${b.left}%`, width: b.size, height: b.size, animationDelay: `${b.delay}s`, animationDuration: `${b.dur}s`, '--rot': `${b.rot}deg`, '--y': `${(i * 29) % 80 + 4}%`, top: t.motion === 'fall' ? undefined : 'var(--y)' } as CSSProperties}
          fill={stroke ? 'none' : 'currentColor'} stroke="currentColor" strokeWidth={stroke ? 1.6 : 0} strokeLinecap="round" strokeLinejoin="round"><path d={PATHS[t.shape]} /></svg>
      ))}
    </div>
  );
}

export function ThemeChip({ on }: { on: boolean }) {
  if (!on) return null;
  const t = themeFor();
  return <button className="theme-chip" aria-label={`This week: ${t.name}`} onClick={() => speak(t.name)}>{t.name}</button>;
}

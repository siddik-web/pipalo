import { useEffect } from 'react';
import { Pic } from '../ui/Pic';

export type SceneName = 'sky' | 'meadow' | 'night' | 'sea' | 'sunny' | 'candy';

const SCENES: Record<SceneName, { bg: string; deco: string[]; dark?: boolean }> = {
  sky: { bg: 'linear-gradient(#4FC3F7, #B3E5FC 55%, #E1F5FE)', deco: ['☁️', '☁️', '🕊️', '☁️', '🌤️', '☁️', '🦋', '☁️'] },
  meadow: { bg: 'linear-gradient(#FFF59D, #C5E1A5 55%, #81C784)', deco: ['🌼', '🦋', '🌷', '🐝', '🌻', '🦋', '🌼', '🐞'] },
  night: { bg: 'linear-gradient(#1A237E, #4527A0 60%, #7E57C2)', deco: ['⭐', '✨', '🌙', '⭐', '✨', '⭐', '🌟', '✨'], dark: true },
  sea: { bg: 'linear-gradient(#00ACC1, #0288D1 55%, #01579B)', deco: ['🫧', '🐠', '🫧', '🐚', '🐟', '🫧', '🐙', '🫧'], dark: true },
  sunny: { bg: 'linear-gradient(#FFE082, #FFAB91 55%, #F48FB1)', deco: ['☀️', '🌈', '🎈', '⭐', '🎈', '🌈', '🎈', '⭐'] },
  candy: { bg: 'linear-gradient(160deg, #B388FF, #FF80AB 55%, #FFD180)', deco: ['⭐', '🎵', '🦄', '🌈', '🎈', '✨', '🎶', '🍭'], dark: true }
};

/**
 * A bright, themed full-screen backdrop with softly floating emoji, drawn behind the page.
 * Titles switch to white on dark backdrops (see `body[data-scene="dark"]` in styles.css).
 */
export function Scene({ theme }: { theme: SceneName }) {
  const s = SCENES[theme];
  useEffect(() => {
    if (s.dark) document.body.dataset.scene = 'dark';
    return () => { delete document.body.dataset.scene; };
  }, [s.dark]);
  return (
    <div className="scene" style={{ background: s.bg }} aria-hidden="true">
      {s.deco.map((e, i) => (
        <span key={i} className="scene-bit"
          style={{ left: `${(i * 37 + 8) % 88}%`, top: `${16 + ((i * 53) % 70)}%`, width: `${2.4 + (i % 3) * 1.1}rem`, height: `${2.4 + (i % 3) * 1.1}rem`, animationDelay: `${(i % 4) * -1.6}s`, animationDuration: `${6 + (i % 3) * 2}s` }}><Pic e={e} /></span>
      ))}
    </div>
  );
}

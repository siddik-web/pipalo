import type { ReactNode } from 'react';

/**
 * Outlined button icons: a wide dark stroke underneath, a white stroke on top,
 * so they read like the dark-outlined art on the home tiles.
 */
const INK = '#27415A';
function Icon({ children, fill = false }: { children: ReactNode; fill?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <g stroke={INK} strokeWidth={fill ? 3.4 : 6.4} fill={fill ? INK : 'none'}>{children}</g>
      <g stroke={fill ? 'none' : '#fff'} strokeWidth={3.2} fill={fill ? '#fff' : 'none'}>{children}</g>
    </svg>
  );
}

export const ArrowLeft = () => <Icon><path d="M20 12H5M11.5 5.5 5 12l6.5 6.5" /></Icon>;
export const ArrowRight = () => <Icon><path d="M4 12h15M12.5 5.5 19 12l-6.5 6.5" /></Icon>;
export const Speaker = () => (
  <svg viewBox="0 0 24 24" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="#fff" stroke={INK} strokeWidth={2.6} />
    <path d="M15.5 9a4.5 4.5 0 0 1 0 6M18.2 6.2a8.6 8.6 0 0 1 0 11.6" stroke={INK} strokeWidth={5.6} />
    <path d="M15.5 9a4.5 4.5 0 0 1 0 6M18.2 6.2a8.6 8.6 0 0 1 0 11.6" stroke="#fff" strokeWidth={2.4} />
  </svg>
);
export const Replay = () => <Icon><path d="M5 12a7 7 0 1 0 2.2-5.1M4.5 4.5v4h4" /></Icon>;
export const BookIcon = () => <Icon><path d="M4 6c3-1.5 6-1.5 8 .5 2-2 5-2 8-.5v12c-3-1.5-6-1.5-8 .5-2-2-5-2-8-.5z M12 6.5v12" /></Icon>;
export const TargetIcon = () => <Icon><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="3" /></Icon>;
export const PianoIcon = () => <Icon><rect x="3.5" y="6" width="17" height="12" rx="2.5" /><path d="M9.2 6v12M14.8 6v12" /></Icon>;
export const LockIcon = () => <Icon><rect x="5.5" y="11" width="13" height="9" rx="2.5" /><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3" /></Icon>;
export const Check = () => <Icon><path d="M5 12.5l4.5 4.5L19 7.5" /></Icon>;
export const Close = () => <Icon><path d="M6 6l12 12M18 6L6 18" /></Icon>;
export const Backspace = () => <Icon><path d="M9 6h10a1.5 1.5 0 0 1 1.500 1.500v9A1.500 1.500 0 0 1 19 18H9l-6-6zM12 9.500l5 5M17 9.500l-5 5" /></Icon>;
export const ClockIcon = () => <Icon><circle cx="12" cy="12" r="8.500" /><path d="M12 7.500V12l3 2" /></Icon>;
export const Printer = () => <Icon><path d="M7 9V4h10v5M7 17H4.500v-6.500h15V17H17M7 14h10v6H7z" /></Icon>;
export const Download = () => <Icon><path d="M12 4v11M7 10.500l5 5 5-5M5 20h14" /></Icon>;
export const Upload = () => <Icon><path d="M12 16V5M7 9.500l5-5 5 5M5 20h14" /></Icon>;
export const Infinity = () => <Icon><path d="M12 12c-2-3-3.500-4-5.500-4a4 4 0 0 0 0 8c2 0 3.500-1 5.500-4zm0 0c2 3 3.500 4 5.500 4a4 4 0 0 0 0-8c-2 0-3.500 1-5.500 4z" /></Icon>;
export const Family = () => <Icon><circle cx="8" cy="8" r="2.500" /><circle cx="16.500" cy="9" r="2" /><path d="M3.500 19v-3a4.500 4.500 0 0 1 9 0v3zM14 19v-2.500a3.500 3.500 0 0 1 6.500 0V19z" /></Icon>;
export const Heart = () => <Icon><path d="M12 20C4 14 3 9 6 6.500c2-1.500 4.500-.5 6 2 1.500-2.500 4-3.500 6-2 3 2.500 2 7.500-6 13.500z" /></Icon>;
export const PencilIcon = () => <Icon><path d="M4 20l1-4.500L16 4.500l3.500 3.500L8.500 19zM14 7l3.500 3.500" /></Icon>;
export const Bubble = () => <Icon><circle cx="12" cy="12" r="8" /><path d="M8 11a4 4 0 0 1 3-3" /></Icon>;

/** A smiling outlined star: `on` is a gold earned star, otherwise a pale empty one. */
export function Star({ on = true, size = 56 }: { on?: boolean; size?: number }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true" focusable="false" style={{ overflow: 'visible' }}>
      <path d="M24 5l5.6 12.2 13.2 1.5-9.8 9 2.7 13L24 34l-11.7 6.7 2.7-13-9.8-9 13.2-1.5z" fill={on ? '#FFD93D' : '#E9F0F6'} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
      {on && <path d="M17 17l3-4.5" stroke="#fff" strokeWidth={3} strokeLinecap="round" />}
    </svg>
  );
}

/** The finish-screen hero: a big happy star with confetti, in place of the party emoji. */
export function Cheer() {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" focusable="false" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
      <circle cx="16" cy="30" r="5" fill="#FF6B8A" /><circle cx="104" cy="26" r="5" fill="#4CC9F0" /><circle cx="100" cy="92" r="5" fill="#4ADE80" /><circle cx="18" cy="88" r="5" fill="#B77CFF" />
      <path d="M60 10l15 31 34 4-25 23 7 34-31-17-31 17 7-34-25-23 34-4z" fill="#FFD93D" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <circle cx="47" cy="58" r="5.5" fill={INK} /><circle cx="73" cy="58" r="5.5" fill={INK} /><circle cx="49" cy="56" r="2" fill="#fff" /><circle cx="75" cy="56" r="2" fill="#fff" />
      <path d="M49 72q11 11 22 0" fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" />
      <circle cx="40" cy="70" r="5" fill="#FF8FA8" opacity=".7" /><circle cx="80" cy="70" r="5" fill="#FF8FA8" opacity=".7" />
    </svg>
  );
}

import { yay, fanfare, sayCheer } from './speech';
import { useStore } from '../store';

const COLORS = ['#FF8A65', '#FFD54F', '#81C784', '#4FC3F7', '#BA68C8', '#F06292'];
const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Burst of confetti plus a floating star, removed from the DOM when finished. */
function burst() {
  if (reduced()) return;
  const layer = document.createElement('div');
  layer.className = 'fx-layer';
  layer.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 22; i++) {
    const p = document.createElement('i');
    p.className = 'fx-bit';
    p.style.setProperty('--dx', `${(Math.random() - 0.5) * 340}px`);
    p.style.setProperty('--dy', `${-120 - Math.random() * 220}px`);
    p.style.setProperty('--rot', `${Math.random() * 720 - 360}deg`);
    p.style.background = COLORS[i % COLORS.length];
    p.style.animationDelay = `${Math.random() * 0.1}s`;
    layer.appendChild(p);
  }
  const star = document.createElement('span');
  star.className = 'fx-star';
  star.innerHTML = '<svg viewBox="0 0 48 48" width="64" height="64"><path d="M24 5l5.6 12.2 13.2 1.5-9.8 9 2.7 13L24 34l-11.7 6.7 2.7-13-9.8-9 13.2-1.5z" fill="#FFD93D" stroke="#27415A" stroke-width="3.5" stroke-linejoin="round"/></svg>';
  layer.appendChild(star);
  document.body.appendChild(layer);
  setTimeout(() => layer.remove(), 1400);
}

/** Celebrate a correct answer: sound, confetti, and one star for the active child. `finale` swaps the chime for a longer fanfare. */
export function cheer(finale = false) {
  if (finale) { fanfare(); sayCheer(950); } else { yay(); sayCheer(); }
  burst();
  useStore.getState().addStar();
}

let advancing = false;
/**
 * Celebrate, then load the next question after a pause so the praise is heard
 * before the new prompt is spoken. Taps during the pause are ignored.
 */
export function cheerThen(next: () => void, ms = 1500) {
  if (advancing) return;
  advancing = true;
  cheer();
  setTimeout(() => { advancing = false; next(); }, ms);
}

/** True while a celebration is playing and the next question has not loaded yet. */
export const isAdvancing = () => advancing;

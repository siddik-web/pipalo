import { Capacitor } from '@capacitor/core';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import { LANG_TTS, Lang } from '../data/content';
import { useStore } from '../store';

let voices: SpeechSynthesisVoice[] = [];
const load = () => { if ('speechSynthesis' in window) voices = speechSynthesis.getVoices(); };
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  load();
  speechSynthesis.onvoiceschanged = load;
}

function nativeSpeak(text: string, lang: Lang, rate: number) {
  if (clip) { clip.pause(); clip = null; }
  if (Capacitor.isNativePlatform()) {
    TextToSpeech.stop().catch(() => {}).then(() => TextToSpeech.speak({ text, lang: LANG_TTS[lang], rate, pitch: 1.1, volume: 1, category: 'ambient' })).catch(() => {});
    return;
  }
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const code = LANG_TTS[lang];
  u.lang = code;
  u.rate = rate;
  u.pitch = 1.15;
  const v = voices.find(x => x.lang.replace('_', '-').toLowerCase() === code.toLowerCase())
    ?? voices.find(x => x.lang.toLowerCase().startsWith(lang));
  if (v) u.voice = v;
  speechSynthesis.speak(u);
}

// Pre-recorded ElevenLabs clips (public/audio/<voice>/<slug>.mp3), indexed by manifest.json.
// Anything without a clip, or any playback failure, falls back to the device voice.
const audioBase = `${import.meta.env.BASE_URL}audio/`;
let manifest: Record<string, Record<string, string>> = {};
const manifestReady: Promise<void> = typeof fetch === 'undefined'
  ? Promise.resolve()
  : fetch(`${audioBase}manifest.json`).then(r => (r.ok ? r.json() : {})).then(m => { manifest = m; }).catch(() => {});
let clip: HTMLAudioElement | null = null;

function stopAll() {
  if (clip) { clip.pause(); clip = null; }
  if (Capacitor.isNativePlatform()) TextToSpeech.stop().catch(() => {});
  else if ('speechSynthesis' in window) speechSynthesis.cancel();
}

function playClip(slug: string, onFail?: () => void) {
  stopAll();
  const a = new Audio(`${audioBase}${useStore.getState().voice}/${slug}.mp3`);
  clip = a;
  a.onended = () => { if (clip === a) clip = null; };
  a.play().catch(() => { if (clip === a) clip = null; onFail?.(); });
}

export function speak(text: string, lang: Lang = 'en', rate = 0.85) {
  if (lang !== 'en') { nativeSpeak(text, lang, rate); return; }
  manifestReady.then(() => {
    const slug = manifest[useStore.getState().voice]?.[text];
    if (slug) playClip(slug, () => nativeSpeak(text, lang, rate));
    else nativeSpeak(text, lang, rate);
  });
}

/** Short spoken praise after the cheer jingle; skipped if something is already being said. */
export function sayCheer() {
  setTimeout(() => {
    if (clip) return;
    manifestReady.then(() => {
      const n = 1 + Math.floor(Math.random() * 3);
      if (manifest[useStore.getState().voice]?.[`cheer-${n}`]) playClip(`cheer-${n}`);
    });
  }, 650);
}

let ctx: AudioContext | null = null;
export function tone(freq: number, dur = 0.35, type: OscillatorType = 'sine', gain = 0.2) {
  try {
    ctx = ctx ?? new (window.AudioContext || (window as any).webkitAudioContext)();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(gain, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    o.connect(g).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + dur);
  } catch { /* audio unavailable */ }
}

export const pop = () => tone(520 + Math.random() * 300, 0.12, 'triangle', 0.25);
export const yay = () => { tone(523, 0.15); setTimeout(() => tone(659, 0.15), 120); setTimeout(() => tone(784, 0.3), 240); };
export const wobbleSound = () => tone(180, 0.2, 'sine', 0.12);

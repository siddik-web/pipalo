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

function nativeSpeak(text: string, lang: Lang, rate: number, my: number, onEnd?: () => void) {
  if (my !== token) return; // a newer tap took over while we waited
  if (source) { try { source.stop(); } catch { /* already stopped */ } source = null; }
  const finished = () => { if (my === token) onEnd?.(); }; // skipped if a newer tap took over
  if (Capacitor.isNativePlatform()) {
    TextToSpeech.stop().catch(() => {}).then(() => (my === token ? TextToSpeech.speak({ text, lang: LANG_TTS[lang], rate, pitch: 1.1, volume: 1, category: 'ambient' }) : undefined)).then(finished).catch(() => {});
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
  u.onend = finished;
  speechSynthesis.speak(u);
}

// Pre-recorded ElevenLabs clips (public/audio/<voice>/<slug>.mp3), indexed by manifest.json.
// Clips are fetched and decoded once into memory (Web Audio), so repeat taps start instantly with no network.
// Anything without a clip, or any playback failure, falls back to the device voice.
const audioBase = `${import.meta.env.BASE_URL}audio/`;
let manifest: Record<string, Record<string, string>> = {};
let manifestLoaded = false;
const manifestReady: Promise<void> = typeof fetch === 'undefined'
  ? Promise.resolve()
  : fetch(`${audioBase}manifest.json`).then(r => (r.ok ? r.json() : {})).then(m => { manifest = m; }).catch(() => {}).finally(() => { manifestLoaded = true; });
/** Run now once the manifest is in (no microtask hop on rapid taps/swipes); otherwise wait for it. */
const whenReady = (fn: () => void) => { if (manifestLoaded) fn(); else manifestReady.then(fn); };

let ctx: AudioContext | null = null;
function audioCtx(): AudioContext | null {
  try {
    ctx = ctx ?? new (window.AudioContext || (window as any).webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume().catch(() => {}); // iOS starts suspended until a touch
    return ctx;
  } catch { return null; }
}
if (typeof window !== 'undefined') {
  const wake = () => { audioCtx(); };
  window.addEventListener('pointerdown', wake, { once: true, capture: true });
  window.addEventListener('touchend', wake, { once: true, capture: true });
}

const buffers = new Map<string, AudioBuffer>();
const loading = new Map<string, Promise<AudioBuffer | null>>();
function loadClip(url: string): Promise<AudioBuffer | null> {
  const have = buffers.get(url);
  if (have) return Promise.resolve(have);
  let p = loading.get(url);
  if (!p) {
    p = fetch(url).then(r => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
      .then(data => new Promise<AudioBuffer>((res, rej) => { const c = audioCtx(); if (!c) rej(new Error('no audio')); else c.decodeAudioData(data, res, rej); }))
      .then(buf => { buffers.set(url, buf); return buf; })
      .catch(() => null)
      .finally(() => loading.delete(url));
    loading.set(url, p);
  }
  return p;
}

let source: AudioBufferSourceNode | null = null;
let token = 0; // latest tap wins: a slow clip never plays after a newer tap

/** Silence whatever is playing right now, without claiming a new turn. */
function halt() {
  if (source) { try { source.stop(); } catch { /* already stopped */ } source = null; }
  if (Capacitor.isNativePlatform()) TextToSpeech.stop().catch(() => {});
  else if ('speechSynthesis' in window) speechSynthesis.cancel();
}
/** Start a new turn: silence the old sound at once and return the ticket every later async step must still hold. */
function begin(): number { token++; halt(); return token; }

function playUrl(url: string, my: number, onFail?: () => void, onEnd?: () => void) {
  const start = (buf: AudioBuffer | null) => {
    if (my !== token) return; // a newer tap/swipe took over
    const c = audioCtx();
    if (!buf || !c) { onFail?.(); return; }
    const src = c.createBufferSource();
    src.buffer = buf;
    src.connect(c.destination);
    src.onended = () => { if (source === src) { source = null; onEnd?.(); } }; // stop() clears source first, so only a natural end reaches onEnd
    source = src;
    src.start();
  };
  const have = buffers.get(url);
  if (have) start(have); // already decoded: start synchronously, no async hop
  else loadClip(url).then(start);
}
const playClip = (slug: string, my: number, onFail?: () => void, onEnd?: () => void) => playUrl(`${audioBase}${useStore.getState().voice}/${slug}.mp3`, my, onFail, onEnd);

/** Play any bundled sound file (e.g. animal calls) through the same low-latency path; cancels whatever is playing. */
export function playSound(url: string, onFail?: () => void) { audioCtx(); playUrl(url, begin(), onFail); }
export function preloadSounds(urls: string[]) { urls.forEach(u => { if (!buffers.has(u)) loadClip(u); }); }
/** Silence everything now (use when leaving a card or screen). */
export function stopSpeech() { begin(); }

/** Say `text`; `onEnd` runs only if it plays to the end (not when interrupted by another sound). */
export function speak(text: string, lang: Lang = 'en', rate = 0.85, onEnd?: () => void) {
  audioCtx(); // resume inside the tap so iOS allows sound
  const my = begin(); // claim the turn now (not once the manifest is in), so older sounds stop and stale calls are dropped
  whenReady(() => {
    if (my !== token) return;
    const slug = manifest[useStore.getState().voice]?.[text];
    if (slug) playClip(slug, my, () => nativeSpeak(text, lang, rate, my, onEnd), onEnd);
    else nativeSpeak(text, lang, rate, my, onEnd);
  });
}

/** Download and decode clips in the background so the first tap is instant. Safe to call repeatedly. */
export function preloadSpeech(texts: string[]) {
  manifestReady.then(() => {
    const voice = useStore.getState().voice;
    const urls = texts.map(t => manifest[voice]?.[t]).filter((x): x is string => !!x).map(slug => `${audioBase}${voice}/${slug}.mp3`).filter(u => !buffers.has(u));
    let i = 0;
    const worker = async () => { while (i < urls.length) await loadClip(urls[i++]); };
    for (let k = 0; k < 3; k++) worker(); // a few at a time so taps are not starved
  });
}

/** Short spoken praise after the cheer jingle; skipped if something is already being said. */
export function sayCheer(delay = 560) {
  const t0 = token;
  setTimeout(() => {
    if (source || token !== t0) return; // already talking, or a newer prompt/tap took over: praise never cuts it off
    manifestReady.then(() => {
      if (source || token !== t0) return;
      const n = 1 + Math.floor(Math.random() * 3);
      if (manifest[useStore.getState().voice]?.[`cheer-${n}`]) playClip(`cheer-${n}`, begin());
    });
  }, delay);
}

export function tone(freq: number, dur = 0.35, type: OscillatorType = 'sine', gain = 0.2) {
  try {
    const c = audioCtx();
    if (!c) return;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(gain, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
    o.connect(g).connect(c.destination);
    o.start();
    o.stop(c.currentTime + dur);
  } catch { /* audio unavailable */ }
}

// Real piano samples (Salamander Grand Piano, CC BY 3.0) every minor third; other pitches are reached by speeding a sample up or down.
const PIANO_SAMPLES: [number, string][] = [[60, 'C4'], [63, 'Ds4'], [66, 'Fs4'], [69, 'A4'], [72, 'C5'], [75, 'Ds5']];
const pianoBuffers = new Map<number, AudioBuffer>();
let pianoLoading = false;
export function preloadPiano() {
  const c = audioCtx();
  if (!c || pianoLoading) return;
  pianoLoading = true;
  PIANO_SAMPLES.forEach(([midi, name]) => {
    fetch(`${import.meta.env.BASE_URL}sounds/piano/${name}.mp3`)
      .then(r => r.arrayBuffer()).then(b => c.decodeAudioData(b)).then(buf => { pianoBuffers.set(midi, buf); })
      .catch(() => { pianoLoading = false; });
  });
}

/** Play a piano note: a real sample when loaded, otherwise the synthesized version below. */
export function pianoNote(freq: number, vol = 0.9) {
  const c = audioCtx();
  const midi = 69 + 12 * Math.log2(freq / 440);
  let best = -1;
  for (const [m] of PIANO_SAMPLES) if (pianoBuffers.has(m) && (best < 0 || Math.abs(m - midi) < Math.abs(best - midi))) best = m;
  if (!c || best < 0) { synthPiano(freq, vol * 0.55); return; }
  try {
    const t = c.currentTime, src = c.createBufferSource(), g = c.createGain();
    src.buffer = pianoBuffers.get(best)!;
    src.playbackRate.value = Math.pow(2, (midi - best) / 12);
    g.gain.setValueAtTime(vol, t);
    g.gain.setTargetAtTime(0, t + 1.6, 0.5); // let the note ring, then fade
    src.connect(g).connect(c.destination);
    src.start(t); src.stop(t + 4);
  } catch { synthPiano(freq, vol * 0.55); }
}

/** Synthesized piano note (fallback): inharmonic partials that decay at different rates, a hammer thump and a gentle low-pass. */
function synthPiano(freq: number, vol = 0.5) {
  try {
    const c = audioCtx();
    if (!c) return;
    const t = c.currentTime;
    const len = 2.2 - Math.min(1, freq / 1200) * 1.2; // high notes ring shorter
    const master = c.createGain();
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(9000, freq * 9), t);
    lp.frequency.exponentialRampToValueAtTime(Math.max(900, freq * 2), t + len);
    master.gain.setValueAtTime(0, t);
    master.gain.linearRampToValueAtTime(vol, t + 0.006);
    master.gain.exponentialRampToValueAtTime(vol * 0.35, t + 0.25);
    master.gain.exponentialRampToValueAtTime(0.0008, t + len);
    master.connect(lp).connect(c.destination);
    const amps = [1, 0.6, 0.38, 0.22, 0.14, 0.09, 0.05];
    amps.forEach((a, k) => {
      const n = k + 1, f = freq * n * Math.sqrt(1 + 0.0004 * n * n); // slight string stiffness
      if (f > 12000) return;
      for (const det of [-1.2, 1.2]) { // two detuned "strings" give the shimmer
        const o = c.createOscillator(), g = c.createGain();
        o.type = 'sine'; o.frequency.value = f; o.detune.value = det;
        g.gain.setValueAtTime(a * 0.5, t);
        g.gain.exponentialRampToValueAtTime(0.0005, t + len / (1 + k * 0.45));
        o.connect(g).connect(master);
        o.start(t); o.stop(t + len);
      }
    });
    // hammer thump
    const nb = c.createBuffer(1, Math.floor(c.sampleRate * 0.04), c.sampleRate), d = nb.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const ns = c.createBufferSource(), ng = c.createGain(), nf = c.createBiquadFilter();
    ns.buffer = nb; nf.type = 'bandpass'; nf.frequency.value = Math.min(4000, freq * 3);
    ng.gain.value = vol * 0.25;
    ns.connect(nf).connect(ng).connect(master);
    ns.start(t);
  } catch { /* audio unavailable */ }
}

export const pop = () => tone(520 + Math.random() * 300, 0.12, 'triangle', 0.25);
/** Longer rising run for finishing a whole game (about 0.7s). */
export const fanfare = () => { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, i === 3 ? 0.45 : 0.15), i * 130)); };
export const yay = () => { tone(523, 0.15); setTimeout(() => tone(659, 0.15), 120); setTimeout(() => tone(784, 0.3), 240); };
export const wobbleSound = () => tone(180, 0.2, 'sine', 0.12);

// Cuts one recording of many words (long pauses between them) into one mp3 per word
// and adds them to public/audio/manifest.json. Stops if the piece count is wrong.
// Usage: node scripts/split-clips.mjs <recording.wav> <batch.json>
// batch.json: { "id": "ja-01", "items": ["あ", "い"] }
// If a pause inside an item cuts it in two, add "join": [3] to glue piece 3 to piece 4.
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const [wav, batchFile] = process.argv.slice(2);
const { id, items, join = [] } = JSON.parse(readFileSync(batchFile, 'utf8'));
const minGap = Number(process.env.GAP ?? 0.8), noise = process.env.NOISE ?? '-40dB';
const log = spawnSync('ffmpeg', ['-i', wav, '-af', `silencedetect=noise=${noise}:d=${minGap}`, '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
const [h, m, s] = log.match(/Duration: (\d+):(\d+):([\d.]+)/).slice(1).map(Number);
const starts = [...log.matchAll(/silence_start: (-?[\d.]+)/g)].map(x => Number(x[1]));
const ends = [...log.matchAll(/silence_end: ([\d.]+)/g)].map(x => Number(x[1]));

// The spoken pieces are what lies between the silences.
const pieces = [];
let from = 0;
[...starts, h * 3600 + m * 60 + s].forEach((to, i) => {
  if (to - from > Number(process.env.MIN ?? 0.12)) pieces.push([from, to]); // shorter bits are clicks
  from = ends[i] ?? to;
});
// Back to front, so earlier piece numbers stay valid.
for (const n of [...join].sort((a, b) => b - a)) pieces.splice(n - 1, 2, [pieces[n - 1][0], pieces[n][1]]);
if (pieces.length !== items.length) {
  console.error(`${id}: found ${pieces.length} pieces for ${items.length} words; nothing written`);
  console.error(pieces.map(([a, b]) => (b - a).toFixed(1)).join(' '));
  process.exit(1);
}

mkdirSync('public/audio/gemini', { recursive: true });
const manifest = JSON.parse(readFileSync('public/audio/manifest.json', 'utf8'));
pieces.forEach(([a, b], i) => {
  const name = `${id}-${String(i + 1).padStart(2, '0')}`;
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', wav, '-ss', String(Math.max(0, a - 0.08)), '-to', String(b + 0.15), // after -i: input seeking drops audio in these wavs
    '-ac', '1', '-b:a', '64k', `public/audio/gemini/${name}.mp3`]);
  // Both voice settings share one file; the player builds audio/<voice>/<slug>.mp3.
  for (const voice of Object.keys(manifest)) manifest[voice][items[i]] ??= `../gemini/${name}`;
});
writeFileSync('public/audio/manifest.json', JSON.stringify(manifest, null, 1));
console.log(`${id}: ${pieces.length} clips written`);

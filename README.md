# Pipalo 🐥

Gentle, ad-free learning games for ages 2–8 in **English, Bangla and Japanese**.
A React + TypeScript PWA, wrapped for Android and iOS with Capacitor.

## What's inside

| Area | Activities |
| --- | --- |
| Letters & words | Alphabet, letter sounds, tracing, first words, writing board |
| Numbers & thinking | Numbers, basic math, shapes |
| বাংলা | Vowels, consonants, numbers, tracing, vowel signs |
| 日本語 | Hiragana, katakana, kana sounds, numbers, first kanji |
| Art & music | Coloring, storybooks, rhymes, piano |
| Play | Memory, jigsaw, animal sounds, color tap, bubble pop |

Correct answers earn ⭐ stars with a little confetti celebration, and each child profile keeps its own count.

## For parents

- PIN-protected parent area (the PIN is salted and hashed, never stored in plain text)
- Daily screen-time limit with a gentle "Time to rest" screen
- Choose age group and languages, and switch individual activities off
- Up to four child profiles, with backup and restore
- No ads, no accounts, no tracking. Everything stays on the device.

## Development

```sh
npm install
npm run dev          # local dev server
npm run typecheck    # TypeScript only
npm run build        # typecheck + production build into dist/
```

### Mobile

```sh
npx cap add android   # or: npx cap add ios
npm run build && npm run cap:sync
```

### Deployment

Pushes to `main` build the PWA and publish it to GitHub Pages (`.github/workflows/pages.yml`).
Pull requests run a typecheck and build (`.github/workflows/ci.yml`).

## Project layout

```
src/
  activities/   one file per family of activities, all wrapped by Frame
  data/         content (letters, words, colors) and the activity registry
  lib/          speech + sound, confetti/rewards (fx), PIN hashing, file saving
  store.ts      persisted settings, profiles, progress and stars (zustand)
```

To add an activity: add an entry to `src/data/registry.ts`, build a component that
renders inside `<Frame>`, and map it in `src/activities/index.tsx`.

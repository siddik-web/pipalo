# Pipalo 🐥

Gentle, ad-free learning games for ages 2–8 in **English, Bangla and Japanese**.
A React + TypeScript PWA, wrapped for Android and iOS with Capacitor.

**Live:** <https://siddik-web.github.io/pipalo/>. Open it on a phone and use *Add to Home Screen* to install it like an app.

## What's inside

| Area | Activities |
| --- | --- |
| Letters & words | Alphabet, letter sounds, tracing, first words, writing board |
| Numbers & thinking | Numbers, basic math, shapes |
| বাংলা | Vowels, consonants, numbers, tracing, vowel signs |
| 日本語 | Hiragana, katakana, kana sounds, numbers, first kanji |
| 한국어 | Vowels, consonants, first syllables, numbers (Plus) |
| Art & music | Coloring, storybooks, rhymes, piano |
| Play | Memory, jigsaw, animal sounds, color tap, bubble pop |

Learning screens (letters, numbers, first words, animal sounds, shapes, Bangla and Japanese letters) work like a reel: one full-screen card at a time. Swipe up for the next card, down for the previous, and tap the card to hear it. The ▲ ▼ buttons do the same for anyone who can't swipe.

Correct answers earn ⭐ stars with a little confetti celebration, and each child profile keeps its own count.

## For parents

- PIN-protected parent area (the PIN is salted and hashed, never stored in plain text)
- Daily screen-time limit with a gentle "Time to rest" screen
- Choose age group and languages, and switch individual activities off
- Up to four child profiles, with backup and restore
- No ads, no accounts, no tracking. Progress and settings stay on the device ([privacy policy](https://siddik-web.github.io/pipalo/privacy.html)).

## Pipalo Plus (one-time unlock)

Free forever: alphabet, numbers, shapes, first words, coloring, memory, color tap, bubble pop, animal sounds and one child profile. **Pipalo Plus** is a single non-consumable purchase (no subscription, no ads) that unlocks everything else: Bangla, Japanese, Korean, storybooks, rhymes, piano, tracing, basic math, letter sounds, jigsaw and up to four profiles.

- Free vs Plus is defined by `FREE_IDS` in `src/data/registry.ts`.
- Purchases use `cordova-plugin-purchase` (`src/lib/purchases.ts`). Product id: `app.pipalo.kids.plus`. Create it as an **In-app product** in Google Play Console and a **Non-Consumable** in App Store Connect (price about $4.99), then run `npm run build && npm run cap:sync`. On iOS, also enable the *In-App Purchase* capability in Xcode.
- Every purchase screen sits behind a parent gate (a multiplication question), and the app restores ownership from the store on launch. A *Restore purchase* button is on the paywall.
- The PWA cannot take payment; it shows locked tiles and points to the apps. In `npm run dev`, a "Dev: unlock" button lets you test the Plus experience.
- For the store listings (Families / Kids Category), declare in-app purchases; the app still has no ads or tracking.

## Voices

Spoken words use recorded **ElevenLabs** and **Gemini** voices where a clip exists, and the device's own text-to-speech everywhere else.

- Parents pick the voice, **Jessica** or **Laura**, in the parent area. The choice applies to English and Bangla.
- Clips live in `public/audio/<voice>/<name>.mp3`. `public/audio/manifest.json` maps each spoken text (for example `"A. A for Apple"`, `"42"` or `"অ-তে অজগর"`) to a clip for each voice.
- `speak()` in `src/lib/speech.ts` looks the text up in the manifest and plays the clip. If there is no clip, or playback fails, it falls back to the device voice. Nothing breaks when a clip is missing.
- A short cheer is played after correct answers (`sayCheer()`), unless something is already being said.

| Covered by clips | Still on the device voice |
| --- | --- |
| English letters, colors, shapes, animals, first words, numbers 1–100, stories and rhymes | English numbers 101–1000 |
| Bangla vowels, consonants and numbers 1–100 | Bangla numbers 101–1000, vowel signs |
| Japanese and Korean letters, words and numbers (Gemini clips) | Some maths sums (listed in `scripts/tts-todo.json`) |

The Bangla letter clips have not been reviewed by a native speaker yet, so some may need regenerating.

### Making or changing clips

Clips were made with the `eleven_v4` model at 64 kbps mp3. To make more:

1. Create an ElevenLabs API key and put it in a local `.env` as `ELEVENLABS_API_KEY=...`. `.env` is gitignored. Never put the key in source or in anything that runs in the browser.
2. Generate the audio for the text you want to say (pre-made voices work on the free plan; the free plan has a monthly character quota, and Bangla needs `language_code: "bn"`).
3. Save it as `public/audio/<voice>/<name>.mp3` and add the exact text spoken by the app, mapped to `<name>`, under that voice in `public/audio/manifest.json`.

The app never calls ElevenLabs at runtime, so no key is shipped with it.

Newer clips in `public/audio/gemini/` come from Gemini TTS (voice Fola, made by hand in Google AI Studio) and are shared by both voice settings. One recording holds about 30 words with a long pause after each; `node scripts/split-clips.mjs recording.wav batch.json` cuts it apart and adds the words to the manifest, and writes nothing if the piece count is wrong (add `"join": [3]` to the batch to glue piece 3 to 4 when a pause inside an item cuts it). Batches still to record go in `scripts/tts-todo.json`. For single kanji, type the reading in kana. Batches of whole sentences need two `<long pause>` tags between items.

## Development

Requires Node 22 and npm.

```sh
npm install
npm run dev          # local dev server
npm run typecheck    # TypeScript only
npm run check        # saved-data and content checks
npm run build        # typecheck + production build into dist/
npm run preview      # serve the production build locally
```

### Mobile

```sh
npm run build && npm run cap:sync   # copy the web build into the native projects
npx cap open android                # or: npx cap open ios
```

Android and iOS projects are already in `android/` and `ios/`. The app id is `app.pipalo.kids`. If you start from a fresh clone and a platform folder is missing, run `npx cap add android` (or `ios`) first. The audio clips are bundled into the native apps, so voices work offline there.

### Android release (Google Play)

The Android project is Kotlin-based (`MainActivity.kt`), targets API 36 and builds a signed **app bundle (.aab)** for Play Console. App id `app.pipalo.kids`.

1. Create an upload key once: `keytool -genkeypair -v -keystore pipalo-upload.jks -alias pipalo -keyalg RSA -keysize 2048 -validity 10000`. Keep it and its passwords safe; never commit it.
2. **Local build** (needs JDK 21 and the Android SDK): copy `android/keystore.properties.example` to `android/keystore.properties`, fill it in, then `npm run build && npx cap sync android && cd android && ./gradlew bundleRelease`. The file is `android/app/build/outputs/bundle/release/app-release.aab`.
3. **CI build**: add repo secrets `PIPALO_KEYSTORE_BASE64` (`base64 -w0 pipalo-upload.jks`), `PIPALO_KEYSTORE_PASSWORD`, `PIPALO_KEY_ALIAS`, `PIPALO_KEY_PASSWORD`, then run *Android release (AAB)* from the Actions tab and download the artifact.
4. Raise `versionCode` on every upload (set by the `version_code` input in CI, or `PIPALO_VERSION_CODE` locally).
5. In Play Console: create the app, enrol in Play App Signing, upload the .aab, add the `app.pipalo.kids.plus` in-app product, complete the Families/Kids declarations and data safety form (no data collected), then test via internal testing with a licence tester.

### Deployment (GitHub Pages)

The PWA is published at <https://siddik-web.github.io/pipalo/>.

- Every push to `main` runs `.github/workflows/pages.yml`: it builds with `BASE_PATH=/pipalo/`, copies `index.html` to `404.html` so deep links work, and deploys to Pages.
- Pull requests and non-`main` branches run `.github/workflows/ci.yml` (typecheck and build).
- One-time setup in the repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
- You can also deploy by hand from the **Actions** tab with *Deploy PWA → Run workflow*. If a deploy fails with "No artifacts named github-pages were found", it is usually a temporary GitHub problem: re-run the job.
- To test the Pages build locally: `BASE_PATH=/pipalo/ npm run build && npm run preview`.
- If you fork or rename the repo, change `BASE_PATH` in `pages.yml` to `/<repo-name>/`. For a custom domain or a root deploy, leave `BASE_PATH` unset.

On the web, voice clips are decoded into memory and cached on the device the first time they are needed (the cheers, numbers 1-10 and each letter or number board are preloaded in the background), so repeat taps start instantly and previously played clips also work offline. A clip never heard before needs a connection once; without one, the device voice is used.

## Project layout

```
src/
  activities/   one file per family of activities, all wrapped by Frame
  data/         content (letters, words, colors) and the activity registry
  lib/          speech + sound, confetti/rewards (fx), PIN hashing, file saving
public/audio/   voice clips per voice, plus manifest.json
  store.ts      persisted settings, profiles, progress and stars (zustand)
```

To add an activity: add an entry to `src/data/registry.ts`, build a component that
renders inside `<Frame>`, and map it in `src/activities/index.tsx`.

## Credits

Piano sounds: [Salamander Grand Piano V3](https://archive.org/details/SalamanderGrandPianoV3) by Alexander Holm, licensed [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Trimmed MP3 versions from the `@audio-samples/piano-mp3-velocity8` package.

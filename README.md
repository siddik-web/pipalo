<div align="center">

<img src="public/icon-192.png" alt="Pipalo icon" width="96">

# Pipalo

**Gentle, ad-free learning games for children aged 2 to 8**<br>
English · বাংলা · 日本語 · 한국어

[![CI](https://github.com/siddik-web/pipalo/actions/workflows/ci.yml/badge.svg)](https://github.com/siddik-web/pipalo/actions/workflows/ci.yml)
[![Deploy PWA](https://github.com/siddik-web/pipalo/actions/workflows/pages.yml/badge.svg)](https://github.com/siddik-web/pipalo/actions/workflows/pages.yml)

[**Open the web app**](https://siddik-web.github.io/pipalo/) · [Privacy policy](https://siddik-web.github.io/pipalo/privacy.html) · [Report an issue](https://github.com/siddik-web/pipalo/issues)

<img src="docs/screenshots/home.png" alt="Home screen with six picture tiles" width="200"> <img src="docs/screenshots/alphabet.png" alt="Alphabet card showing A for Apple" width="200"> <img src="docs/screenshots/tracing.png" alt="Tracing the letter A" width="200"> <img src="docs/screenshots/piano.png" alt="Piano with keys running top to bottom" width="200">

</div>

## Contents

- [Features](#features)
- [Free and Plus](#free-and-plus)
- [Getting started](#getting-started)
- [Project structure](#project-structure)
- [Voices](#voices)
- [Deployment](#deployment)
- [Mobile releases](#mobile-releases)
- [Privacy](#privacy)
- [Credits](#credits)

## Features

**For children**

- 57 activities across letters, numbers, languages, art, music, games and everyday life
- Content that adapts to three age groups: 2–3, 4–5 and 6–8
- Full-screen cards that swipe like a reel, with spoken words on tap
- Stars and a small celebration for correct answers
- A simpler picture-only home screen for toddlers

**For parents**

- PIN-protected parent area (the PIN is stored salted and hashed)
- Daily screen-time limit with a gentle "Time to rest" screen
- Weekly report: minutes per day and time by subject
- Choice of age group, languages and the language spoken in games (English or Bangla), and a switch for each activity
- Up to four child profiles, with backup and restore
- No ads, no accounts, no tracking

**Platforms:** installable web app (PWA) with offline support, and Android and iOS builds made with Capacitor. The store apps are not published yet.

## Free and Plus

| Area | Free | Pipalo Plus |
| --- | --- | --- |
| Letters and words | Alphabet, Listen & Touch, Find the Letter¹, First Letter¹, Big & Small¹, First Words, Match Lines¹ | Letter Train¹, Blend Words¹, Letter Sounds, Tracing¹, Writing Board |
| Numbers | Numbers, Shapes, Tap & Count¹ | Patterns¹, Telling Time¹, Basic Math¹, Times Tables² |
| বাংলা | | Vowels, Consonants, Numbers, Tracing¹, Match Lines¹, Letter Train¹, Vowel Signs² |
| 日本語 | | Hiragana, Katakana, Kana Sounds, Numbers, First Kanji² |
| 한국어 | | Vowels, Consonants, First Syllables, Numbers |
| Art and music | Coloring, Color Mixing¹ | Storybooks, Rhymes & Songs, Piano |
| Games | Memory, Number Match, Letter Match¹, Color Echo, What's Missing?, Body Parts, Animal Sounds, Color Tap, Bubble Pop, Shadow Match¹, Sorting Baskets¹, Under the Hat¹ | Math Match², Jigsaw |
| My World | Daily Life¹, Explore Nature¹, Day & Night¹ | |
| Parent tools | One child profile, screen-time limit, backup and restore | Up to four profiles, printable tracing sheets |

¹ Ages 4–8 · ² Ages 6–8

Pipalo Plus is a single one-time purchase, sold only in the Android and iOS apps. The web app shows locked activities and takes no payment.

## Getting started

**Requirements:** Node.js 22 and npm.

```sh
git clone https://github.com/siddik-web/pipalo.git
cd pipalo
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Type-check and build into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | Run the TypeScript compiler only |
| `npm run check` | Check saved data, the purchase flow (against a stand-in store) and content files |
| `npm run cap:sync` | Copy the web build into the native projects |

In development the paywall has a **Dev: unlock** button for testing Plus.

**Built with** React 18, TypeScript, Vite, Zustand, vite-plugin-pwa, Capacitor 8 and cordova-plugin-purchase.

## Project structure

```
src/
  activities/    one file per family of activities, all wrapped by Frame
  data/          content (letters, words, colors) and the activity registry
  lib/           speech and sound, rewards, PIN hashing, purchases, file saving
  store.ts       persisted settings, profiles, progress and stars
public/
  audio/         voice clips and manifest.json
  sounds/        animal and piano samples
scripts/         audio splitting and content checks
android/  ios/   Capacitor native projects
```

**Adding an activity:** add an entry to `src/data/registry.ts`, build a component that renders inside `<Frame>`, map it in `src/activities/index.tsx` and list it in a room in `src/data/rooms.ts`. Free activities are listed in `FREE_IDS`. Run `npm run check` to confirm it is wired up.

## Voices

Pipalo plays a recorded clip where one exists and otherwise uses the device's text-to-speech.

- Clips were generated with ElevenLabs (voices Jessica and Laura, chosen in the parent area) and with Gemini TTS (voice Fola, shared by both settings).
- `public/audio/manifest.json` maps each spoken text to a clip; `speak()` in `src/lib/speech.ts` looks it up.
- Still on the device voice: numbers 101–1000 and some maths sums (the sums still to record are in `scripts/tts-todo.json`).
- The instructions in the games added in December 2026 also use the device voice, in English and Bangla.
- The Bangla clips have not yet been reviewed by a native speaker.
- Before distributing the app commercially, confirm that your plan with each provider allows it.

The app never calls a voice service at runtime, so no API key ships with it.

<details>
<summary><strong>Making or changing clips</strong></summary>

**ElevenLabs** (`eleven_v4`, 64 kbps mp3)

1. Put your key in a local `.env` as `ELEVENLABS_API_KEY=...`. The file is gitignored. Never put the key in source or in browser code.
2. Generate the audio. Bangla needs `language_code: "bn"`.
3. Save it as `public/audio/<voice>/<name>.mp3` and map the exact spoken text to `<name>` in `manifest.json`.

**Gemini** (made by hand in Google AI Studio)

One recording holds about 30 words with a long pause after each. Cut it apart and register the words with:

```sh
node scripts/split-clips.mjs recording.wav batch.json
```

Nothing is written if the number of pieces is wrong. Add `"join": [3]` to the batch to glue piece 3 to 4 when a pause inside an item splits it. For single kanji, type the reading in kana. Batches of whole sentences need two `<long pause>` tags between items.

</details>

On the web, clips are cached on the device the first time they play, so anything heard once also works offline. Native apps bundle all of them.

## Deployment

Every push to `main` builds the app and publishes it to GitHub Pages (`.github/workflows/pages.yml`). Pull requests and other branches run type-check, build and `npm run check` (`ci.yml`).

- One-time setup: **Settings → Pages → Source: GitHub Actions**.
- To deploy by hand, run **Deploy PWA** from the Actions tab. "No artifacts named github-pages were found" is usually temporary; re-run the job.
- To test the Pages build locally: `BASE_PATH=/pipalo/ npm run build && npm run preview`.
- If you fork or rename the repository, change `BASE_PATH` in `pages.yml`. For a custom domain, leave it unset.

## Mobile releases

The app id is `app.pipalo.kids`. After a web change:

```sh
npm run build && npm run cap:sync
npx cap open android   # or: npx cap open ios
```

<details>
<summary><strong>Android (Google Play)</strong></summary>

The project targets API 36 and builds a signed app bundle (`.aab`).

1. Create an upload key once and keep it and its passwords safe. Never commit it.
   ```sh
   keytool -genkeypair -v -keystore pipalo-upload.jks -alias pipalo -keyalg RSA -keysize 2048 -validity 10000
   ```
2. **Local build** (JDK 21 and the Android SDK): copy `android/keystore.properties.example` to `android/keystore.properties`, fill it in, then:
   ```sh
   npm run build && npx cap sync android && cd android && ./gradlew bundleRelease
   ```
   The bundle is written to `android/app/build/outputs/bundle/release/app-release.aab`.
3. **CI build:** add the repository secrets `PIPALO_KEYSTORE_BASE64`, `PIPALO_KEYSTORE_PASSWORD`, `PIPALO_KEY_ALIAS` and `PIPALO_KEY_PASSWORD`, then run **Android release (AAB)** from the Actions tab. Without them the bundle is unsigned.
4. Raise `versionCode` on every upload (`version_code` in CI, or `PIPALO_VERSION_CODE` locally).
5. In Play Console, enrol in Play App Signing, upload the bundle, add the in-app product, complete the Families and data safety declarations, then test with a licence tester.

</details>

<details>
<summary><strong>In-app purchase setup</strong></summary>

The product id is `app.pipalo.kids.plus`. Create it as an **In-app product** in Google Play Console and a **Non-Consumable** in App Store Connect (suggested price about $4.99). On iOS, also enable the *In-App Purchase* capability in Xcode.

Purchases use `cordova-plugin-purchase` (`src/lib/purchases.ts`). Buying sits behind a parent question, ownership is rechecked with the store at launch, and the paywall has a **Restore purchase** button. Declare in-app purchases in the store listings.

</details>

## Privacy

Pipalo collects no personal information. Progress and settings stay on the device. See the [privacy policy](https://siddik-web.github.io/pipalo/privacy.html).

## Credits

Piano sounds: [Salamander Grand Piano V3](https://archive.org/details/SalamanderGrandPianoV3) by Alexander Holm, licensed [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Trimmed MP3 versions from the `@audio-samples/piano-mp3-velocity8` package.

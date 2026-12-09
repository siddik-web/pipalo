# Toddler home (age 2-3)

## Goal
A home screen a 2-year-old can use alone: no reading, no scrolling, no accidental exits.

## Scope
Home screen only. Activities and the home for ages 4+ are unchanged.

## Design
- `src/ToddlerHome.tsx` (new). `Home.tsx` renders it when `age === '2-3'`; otherwise the current home.
- Six picture-only tiles in a 2x3 grid that fits one screen, no scrolling: animal-sounds, bubble-pop, color-tap, shapes, numbers, alphabet. All are in `FREE_IDS`, so no lock or paywall is ever shown.
- Tile: about 40% of screen height, 5rem emoji, activity colour, no text label.
- Tap: `speak()` the activity name in English, wiggle the tile, then call `onOpen(id)` after about 400 ms.
- Header: the mascot only. No stars pill, no subtitle, no section headings.
- Parent access: small low-contrast corner icon. Needs a 1.5 s press-and-hold, then opens the existing PIN gate (`PinPad`) when `childLock` is on, as in `Home.tsx`.
- Touch: 16 px minimum gap, safe-area padding, `touch-action: manipulation`.
- Tiles hidden if the parent disabled the activity (`disabled` in store).

## Out of scope
Changes inside activities, new languages, new audio assets.

## Verification
`npm run typecheck`; run on the emulator with age set to 2-3 and confirm the layout, a tile tap and the hold-to-open parent button.

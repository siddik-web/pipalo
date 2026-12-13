# Simpler UI for non-readers

Date: 2026-12-13

## Goal

A child of about 2 to 5 who cannot read can open a game and get back home without help. Older children use the same design.

## Problems today

- The home screen needs reading: taglines, headings, "Tap to explore", activity counts, age badge.
- Only two activity cards are fully visible without scrolling on a 720x1640 phone.
- 42 activities in 7 groups, plus 4 bottom tabs.
- "Let's play" and "Alphabet adventure" both open Alphabet.
- Children see session stats, locks and the paywall.
- Activity cards do not speak their names (the toddler home does).

## Home and rooms

Home is six picture tiles (two across, no scrolling), the mascot and a press-and-hold 🔒. A tile speaks its name, then opens. The bottom tabs, welcome card, continue card, rewards section and taglines are removed.

| Room | Activities |
|---|---|
| 🔤 Letters | alphabet, listen-touch, find-letter, first-letter, big-small, letter-sounds, tracing, first-words, and the Bangla, Japanese and Korean letter activities (bn-vowels, bn-consonants, bn-tracing, bn-signs, hiragana, katakana, kana-sounds, kanji, ko-vowels, ko-consonants, ko-syllables) |
| 🔢 Numbers | numbers, basic-math, times-tables, shapes, bn-numbers, ja-numbers, ko-numbers |
| 🎨 Draw | coloring, writing-board |
| 🎵 Music | rhymes, piano, color-echo, animal-sounds |
| 📚 Stories | storybooks (opens directly) |
| 🧩 Games | memory, number-match, letter-match, math-match, whats-missing, jigsaw, body-parts, color-tap, bubble-pop |

Rules:

- Inside a room: the same tiles, two across, and one large back arrow. A room with many games may scroll.
- Flag buttons appear in Letters and Numbers only when more than one language is enabled.
- Activities outside the child's age, disabled by a parent, or in a disabled language are hidden.
- Paid activities are hidden from children without Plus. Parents see and buy them in the parent area. Expected trade-off: fewer Plus sales.
- A room with no visible activity is hidden. A room with exactly one opens it directly.
- Tiles show stars earned. Session counts and other stats are for the parent area only.
- Ages 2-3 keep the current toddler home.
- Android Back goes activity → room → home.

## Activity screens

One frame: back arrow top left, 🔊 (repeat the instruction) top right, one large subject in the middle, large buttons below. No title, group label or emblem. Screen reader labels stay.

| Screen | Change |
|---|---|
| Letter and number boards | Sideways arrows or swipe replace the vertical scroll. No progress bar or "3 / 26" counter. ABC/abc and similar switches stay as two large buttons. |
| Quiz and matching | Instruction is spoken. Ages 4-5 get 3 choices and 4 card pairs (6 today). |
| Tracing | Three pen colors and an eraser. Printing moves to the parent area. |
| Jigsaw | Opens at the current level. No level list. |
| Finish screens | Stars, replay and next only. No tries or moves. |
| Times tables | Ages 6-8 only; new header, otherwise unchanged. |

## Look

Current colors, rounded shapes, emoji and mascot; no new artwork. No text on child screens except the letters, numbers and words being taught. Animation is a small bounce on tap and the existing celebration.

## Build order

Each step leaves a working app.

1. Home and rooms: tiles, room screens, age and paid filtering, spoken names.
2. Shared activity header.
3. Sideways letter and number boards.
4. Game screens: fewer choices, finish screens, jigsaw, tracing.

## Testing

- `npm run check` also asserts that every activity is in exactly one room and that no paid activity is visible to a child without Plus.
- After each step: build, install on the phone, take screenshots.
- A child opens a game and gets home without help.

## Not included

Parent area redesign (beyond receiving stats, printing and paid activities), new games, new artwork, price or free-list changes.

# Kids Simple UI Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A child who cannot read can open a game and get back home without help.

**Architecture:** Home becomes six picture "rooms" defined in one data file (`src/data/rooms.ts`) that also decides what a child may see. All activities share one header (back + repeat) and one finish screen. Learning cards scroll sideways.

**Tech Stack:** React 18, TypeScript, zustand, Capacitor 8. No new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-13-kids-simple-ui-design.md`

## Global Constraints

- No new dependencies and no new artwork.
- No text on child screens except letters, numbers and words being taught. Every icon-only button has an `aria-label`.
- Ages 2-3 keep the current toddler home.
- Paid activities are never visible to a child without Plus. Price and free list do not change.
- Debug builds only. Do not run release Gradle tasks.
- Work on branch `feat/kids-simple-ui`, created from `docs/kids-simple-ui`.
- Commit messages end with `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.

## Verify on phone (used by every task)

From the project root in Git Bash, with the phone connected (`adb devices` lists it):

```bash
export JAVA_HOME="C:/Program Files/Microsoft/jdk-21.0.13.103-hotspot" ANDROID_HOME="$LOCALAPPDATA/Android/Sdk"
ADB="$ANDROID_HOME/platform-tools/adb.exe"
npm run check && npm run build && npx cap sync android && (cd android && ./gradlew installDebug -q) && "$ADB" shell am start -n app.pipalo.kids/.MainActivity
"$ADB" exec-out screencap -p > screen.png   # save in the scratchpad, not the repo
```

Expected: `store checks passed`, a clean build, and the app on screen. Look at the screenshot.

---

### Task 1: Rooms home

**Files:**
- Create: `src/data/rooms.ts`, `src/ParentHold.tsx`
- Modify: `src/Home.tsx` (rewrite), `src/App.tsx` (routing), `src/ToddlerHome.tsx`, `src/styles.css`
- Test: `src/store.check.ts`

**Interfaces:**
- Produces: `ROOMS`, `RoomId`, `ChildView`, `roomItems(ids: string[], view: ChildView): Activity[]`, `activityLang(a: Activity): Lang`, `<ParentHold onParent className />`

- [ ] **Step 1: Write the failing check.** In `src/store.check.ts`, insert before `console.log('store checks passed');`:

```ts
  const { ROOMS, roomItems } = await import('./data/rooms');
  const { ACTIVITIES, isFree } = await import('./data/registry');
  const roomed = ROOMS.flatMap(r => r.ids);
  ok(roomed.length === ACTIVITIES.length && new Set(roomed).size === roomed.length, 'no activity is listed twice or missing');
  ok(ACTIVITIES.every(a => roomed.includes(a.id)), 'every activity is in a room');
  const view: import('./data/rooms').ChildView = { age: '4-5', langs: ['en', 'bn', 'ja', 'ko'], disabled: [], plus: false };
  ok(roomItems(roomed, view).every(a => isFree(a.id)), 'no paid activity without Plus');
  ok(roomItems(roomed, { ...view, plus: true }).every(a => a.ages.includes('4-5')), 'only games for the child age');
  ok(!roomItems(roomed, { ...view, plus: true, langs: ['en'] }).some(a => a.group === 'bn'), 'disabled language is hidden');
  ok(!roomItems(roomed, { ...view, disabled: ['memory'] }).some(a => a.id === 'memory'), 'disabled activity is hidden');
```

- [ ] **Step 2: Run it.** `npm run check`. Expected: FAIL, cannot resolve `./data/rooms`.

- [ ] **Step 3: Create `src/data/rooms.ts`:**

```ts
import { ACTIVITIES, Activity, GROUP_LANG, isFree } from './registry';
import type { Age } from '../store';
import type { Lang } from './content';

export type RoomId = 'letters' | 'numbers' | 'draw' | 'music' | 'stories' | 'games';
export interface Room { id: RoomId; emoji: string; name: string; color: string; ids: string[] }

export const ROOMS: Room[] = [
  { id: 'letters', emoji: '🔤', name: 'Letters', color: '#FF8A65', ids: ['alphabet', 'listen-touch', 'find-letter', 'first-letter', 'big-small', 'letter-sounds', 'tracing', 'first-words',
    'bn-vowels', 'bn-consonants', 'bn-tracing', 'bn-signs', 'hiragana', 'katakana', 'kana-sounds', 'kanji', 'ko-vowels', 'ko-consonants', 'ko-syllables'] },
  { id: 'numbers', emoji: '🔢', name: 'Numbers', color: '#4FC3F7', ids: ['numbers', 'basic-math', 'times-tables', 'shapes', 'bn-numbers', 'ja-numbers', 'ko-numbers'] },
  { id: 'draw', emoji: '🎨', name: 'Draw', color: '#F48FB1', ids: ['coloring', 'writing-board'] },
  { id: 'music', emoji: '🎵', name: 'Music', color: '#FFB74D', ids: ['rhymes', 'piano', 'color-echo', 'animal-sounds'] },
  { id: 'stories', emoji: '📚', name: 'Stories', color: '#BA68C8', ids: ['storybooks'] },
  { id: 'games', emoji: '🧩', name: 'Games', color: '#81C784', ids: ['memory', 'number-match', 'letter-match', 'math-match', 'whats-missing', 'jigsaw', 'body-parts', 'color-tap', 'bubble-pop'] }
];

export interface ChildView { age: Age; langs: Lang[]; disabled: string[]; plus: boolean }

export const activityLang = (a: Activity): Lang => GROUP_LANG[a.group] ?? 'en';

const speaksIt = (a: Activity, langs: Lang[]) =>
  GROUP_LANG[a.group] ? langs.includes(activityLang(a)) : a.group !== 'letters' || a.id === 'writing-board' || langs.includes('en');

/** What this child may see, in room order. */
export const roomItems = (ids: string[], v: ChildView): Activity[] =>
  ids.map(id => ACTIVITIES.find(a => a.id === id)!)
    .filter(a => a.ages.includes(v.age) && !v.disabled.includes(a.id) && (v.plus || isFree(a.id)) && speaksIt(a, v.langs));
```

- [ ] **Step 4: Run it.** `npm run check`. Expected: `store checks passed`.

- [ ] **Step 5: Create `src/ParentHold.tsx`:**

```tsx
import { useEffect, useRef, useState } from 'react';
import { useStore } from './store';
import { PinPad } from './Parent';

/** The only way into the parent area: hold for 1.5 seconds, then the PIN. */
export function ParentHold({ onParent, className }: { onParent: () => void; className: string }) {
  const { pin, childLock } = useStore();
  const [gate, setGate] = useState(false);
  const hold = useRef<number>();
  const start = () => { hold.current = window.setTimeout(() => (childLock ? setGate(true) : onParent()), 1500); };
  const stop = () => window.clearTimeout(hold.current);
  useEffect(() => stop, []);
  return (
    <>
      <button className={className} aria-label="Parents: press and hold" onPointerDown={start} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop} onContextMenu={e => e.preventDefault()}>🔒</button>
      {gate && (
        <div className="lock">
          <PinPad mode={pin ? 'verify' : 'set'} onDone={() => { setGate(false); onParent(); }} onCancel={() => setGate(false)} />
        </div>
      )}
    </>
  );
}
```

- [ ] **Step 6: Use it in `src/ToddlerHome.tsx`.** Delete the `PinPad` import, the `gate` state, `hold`, `start`, `stop` and `pin, childLock` from the store read. Replace the `thold` button and the `{gate && ...}` block with `<ParentHold className="thold" onParent={onParent} />`, and add `import { ParentHold } from './ParentHold';`. The first line of the component becomes `const { disabled } = useStore();`.

- [ ] **Step 7: Replace `src/Home.tsx` with:**

```tsx
import { useEffect, useRef, useState } from 'react';
import { useStore } from './store';
import { Lang } from './data/content';
import { Activity } from './data/registry';
import { ROOMS, RoomId, roomItems, activityLang } from './data/rooms';
import { speak } from './lib/speech';
import { ToddlerHome } from './ToddlerHome';
import { ParentHold } from './ParentHold';

const FLAGS: Record<Lang, string> = { en: '🇬🇧', bn: '🇧🇩', ja: '🇯🇵', ko: '🇰🇷' };
/** Remembers the flag per room, so coming back from a game keeps the language. */
const picked: Partial<Record<RoomId, Lang>> = {};

interface Props { room?: RoomId; onRoom: (id: RoomId) => void; onOpen: (id: string) => void; onBack: () => void; onParent: () => void }

export function Home({ room, onRoom, onOpen, onBack, onParent }: Props) {
  const { age, langs, disabled, plus, activeProfile, best } = useStore();
  const [, redraw] = useState(0);
  const timer = useRef<number>();
  useEffect(() => () => clearTimeout(timer.current), [room]);

  if (age === '2-3') return <ToddlerHome onOpen={onOpen} onParent={onParent} />;

  const view = { age, langs, disabled, plus };
  const myBest = best[activeProfile] ?? {};
  // Let the child hear the name before the screen changes.
  const tap = (name: string, lang: Lang, go: () => void) => { speak(name, lang); clearTimeout(timer.current); timer.current = window.setTimeout(go, 400); };
  const nameOf = (a: Activity) => a.title[activityLang(a)] ?? a.title.en;

  if (room) {
    const all = roomItems(ROOMS.find(r => r.id === room)!.ids, view);
    const flags = [...new Set(all.map(activityLang))];
    const flag = flags.find(l => l === picked[room]) ?? flags[0];
    return (
      <div className="screen kid">
        <header className="kid-top"><button className="back" onClick={onBack} aria-label="Back">←</button></header>
        {flags.length > 1 && (
          <div className="kid-flags">
            {flags.map(l => <button key={l} className={'pill' + (l === flag ? ' on' : '')} aria-label={l} aria-pressed={l === flag} onClick={() => { picked[room] = l; redraw(n => n + 1); }}>{FLAGS[l]}</button>)}
          </div>
        )}
        <main className="kid-grid">
          {all.filter(a => activityLang(a) === flag).map(a => (
            <button key={a.id} className="kid-tile" style={{ background: a.color }} aria-label={a.title.en} onClick={() => tap(nameOf(a), activityLang(a), () => onOpen(a.id))}>
              <span>{a.emoji}</span>
              {myBest[a.id] > 0 && <small>{'⭐'.repeat(myBest[a.id])}</small>}
            </button>
          ))}
        </main>
      </div>
    );
  }

  return (
    <div className="screen kid">
      <header className="kid-top">
        <span className="mascot" aria-hidden="true">🐥</span>
        <ParentHold className="phold" onParent={onParent} />
      </header>
      <main className="kid-grid">
        {ROOMS.map(r => {
          const items = roomItems(r.ids, view);
          if (!items.length) return null;
          return (
            <button key={r.id} className="kid-tile" style={{ background: r.color }} aria-label={r.name}
              onClick={() => tap(r.name, 'en', () => (items.length === 1 ? onOpen(items[0].id) : onRoom(r.id)))}>
              <span>{r.emoji}</span>
            </button>
          );
        })}
      </main>
    </div>
  );
}
```

- [ ] **Step 8: Route rooms in `src/App.tsx`.**

Add `import type { RoomId } from './data/rooms';`. Change the route type and navigation:

```tsx
type Route = { name: 'home'; room?: RoomId } | { name: 'activity'; id: string } | { name: 'parent' };
```

```tsx
  // Every screen change adds a history entry, so Back walks activity → room → home.
  const open = (r: Route) => { history.pushState(r, ''); setRoute(r); };
  const goBack = () => history.back();
  useEffect(() => {
    const pop = (e: PopStateEvent) => setRoute(e.state ?? { name: 'home' });
```

Rename the other `goHome` uses to `goBack`. Replace the last `return`:

```tsx
  return <Home room={route.name === 'home' ? route.room : undefined} onRoom={room => open({ name: 'home', room })}
    onOpen={id => open({ name: 'activity', id })} onBack={goBack} onParent={() => open({ name: 'parent' })} />;
```

- [ ] **Step 9: Styles.** Append to `src/styles.css`:

```css
/* Kid home and rooms */
.kid { display:flex; flex-direction:column; gap:14px; min-height:100dvh; }
.kid-top { display:flex; align-items:center; justify-content:space-between; min-height:60px; }
.kid-flags { display:flex; gap:12px; justify-content:center; }
.kid-flags .pill { font-size:2rem; }
.kid-grid { flex:1; display:grid; grid-template-columns:1fr 1fr; grid-auto-rows:minmax(130px,1fr); gap:14px; }
.kid-tile { display:flex; flex-direction:column; align-items:center; justify-content:center; gap:6px; border-radius:28px; color:#fff; font-weight:900; font-size:clamp(3.5rem,20vw,6rem); line-height:1; box-shadow:0 6px 0 rgba(0,0,0,.14); }
.kid-tile:active { transform:translateY(3px); box-shadow:0 2px 0 rgba(0,0,0,.14); }
.kid-tile small { font-size:1.1rem; }
.phold { width:60px; height:60px; border-radius:50%; background:#fff; font-size:1.4rem; opacity:.6; }
```

Then delete the old home rules: every rule whose selector uses `.home-`, `.welcome-`, `.continue-`, `.activity-section`, `.activity-grid`, `.activity-card`, `.activity-art`, `.activity-name`, `.activity-meta`, `.activity-arrow`, `.reward`, `.pipalo-nav` or `.eyebrow`, plus the two `.activity-heading` rules directly above `.activity-screen`'s section that style the home heading (`display:flex; align-items:baseline; ...` and `.activity-heading h3` / `.activity-heading span`). Keep `.activity-screen`, `.activity-top`, `.activity-emblem`, `.activity-content` and the later `.activity-heading` rules. `parent-` rules stay.

- [ ] **Step 10: Verify on phone.** Home shows six tiles (fewer without Plus) with no scrolling. Letters → a game → Android Back → Letters → Back → Home. Hold 🔒 opens the PIN.

- [ ] **Step 11: Commit.** `git add -A src && git commit -m "Replace the home screen with picture rooms"`

---

### Task 2: One activity header

**Files:**
- Modify: `src/activities/Frame.tsx`, `src/App.tsx`, `src/styles.css`, and the `<Frame>` callers in `Quiz.tsx`, `Games.tsx`, `MemoryGames.tsx`, `Jigsaw.tsx`, `Tracing.tsx`, `Art.tsx`

**Interfaces:**
- Produces: `<Frame activity onBack bump? say?: () => void>`. `say` repeats the instruction; without it the activity name is spoken.

- [ ] **Step 1: Replace the `Frame` function in `src/activities/Frame.tsx`** (keep `rand` and `shuffle`; the imports become `ReactNode, useEffect`, `Activity, GROUP_LANG`, `useStore`, `speak` from `'../lib/speech'`):

```tsx
export function Frame({ activity, onBack, children, bump = true, say }: Props & { children: ReactNode; bump?: boolean; say?: () => void }) {
  const b = useStore(s => s.bump);
  useEffect(() => { if (bump) b(activity.id); }, [activity.id, b, bump]);
  const gl = GROUP_LANG[activity.group];
  const title = (gl && activity.title[gl]) || activity.title.en;
  return (
    <div className="screen activity-screen">
      <header className="activity-top">
        <button className="back" onClick={onBack} aria-label="Back">←</button>
        <h2 className="sr-only">{title}</h2>
        <button className="say" aria-label="Listen" onClick={say ?? (() => speak(title, gl ?? 'en'))}>🔊</button>
      </header>
      <main className="activity-content">{children}</main>
    </div>
  );
}
```

- [ ] **Step 2: Pass each instruction as `say`.** On the main `<Frame {...p}>` of each component add:

| Component | Prop |
|---|---|
| `Quiz` | `say={ask}` with `const ask = () => speak(round.text, 'en', 0.9, () => speak(round.say));` |
| `ColorTap` | `say={() => speak(q.t.name)}` |
| `BasicMath` | `say={() => speak(`${q.a} ${q.op === '-' ? 'minus' : q.op === '×' ? 'times' : q.op === '÷' ? 'divided by' : 'plus'} ${q.b}`)}` |
| `FindBodyPart` | `say={() => speak(bodyAsk(name, lang), lang)}` |
| `KanaSounds` | `say={ask}` |
| `PairBoard` | `say={() => speak('Find the pairs')}` |
| `Memory` | `say={() => speak('Find the pairs')}` |
| `ColorEcho` | `say={() => speak('Watch, then tap the colors')}` |
| `WhatsMissing` | `say={() => speak('What is missing?')}` |
| Jigsaw `Board` | `say={() => speak('Swap the pieces to make the picture')}` |
| `Tracing` | `say={() => (free ? speak('Draw anything you like') : speak(glyph, lang))}` |
| `Coloring` | `say={() => speak('Color the picture')}` |

Delete the inline `aria-label="Listen"` buttons this replaces in `Quiz`, `ColorTap` and `FindBodyPart`. In `Quiz`, change the round effect to `useEffect(() => { if (!done) { if (i === 0) ask(); else speak(round.say); } }, [round, done]);` and replace the `<div className="h">{round.text}</div>` line with `{!round.show && <div className="g" aria-label={round.text}>👂</div>}`.

- [ ] **Step 3: Speak the rest screen instead of showing text.** In `src/App.tsx` import `speak` from `./lib/speech`, add below the `overLimit` line:

```tsx
  useEffect(() => { if (overLimit) speak('Time to rest! See you tomorrow.'); }, [overLimit]);
```

Delete the `<h2>` and `<p className="sub">` in the rest screen, and change the button to `<button className="pill" aria-label="Parent" onClick={() => setUnlock(true)}>🔒</button>`.

- [ ] **Step 4: Styles.** Append to `src/styles.css`, and delete the `.activity-heading`, `.activity-heading>span`, `.activity-heading h2` and `.activity-emblem` rules (including the two inside the media query):

```css
.sr-only { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap; }
.say { width:60px; height:60px; margin-left:auto; border-radius:50%; background:var(--blue); font-size:1.7rem; box-shadow:0 3px 0 rgba(39,65,90,.2); }
[data-toddler] .say { width:88px; height:88px; font-size:2.4rem; }
```

- [ ] **Step 5: Verify on phone.** Open a quiz, coloring and memory. Each has only ← and 🔊 on top, and 🔊 speaks.

- [ ] **Step 6: Commit.** `git add -A src && git commit -m "Give every activity the same back and listen header"`

---

### Task 3: Sideways learning cards

**Files:**
- Modify: `src/activities/Reel.tsx`, `NumberBoard.tsx`, `GlyphBoard.tsx`, `Games.tsx`, `src/styles.css`

**Interfaces:**
- Produces: `<Reel>` without the `counter` prop.

- [ ] **Step 1: Edit `src/activities/Reel.tsx`.**
  - Remove `counter` from `ReelProps` and from the parameters. Remove the `toddler`, `moved` and `progress` variables and every `setMoved` call.  - In the reset effect use `box.current?.scrollTo({ left: 0 });`.
  - In `onScroll` use `Math.round(el.scrollLeft / el.clientWidth)`.
  - In `go` use `el.scrollTo({ left: to * el.clientWidth, behavior: 'smooth' });`.
  - Replace the returned JSX:

```tsx
  return (
    <div className="reelscreen">
      <div className="reeltop">
        <button className="back" onClick={onBack} aria-label="Back">←</button>
        <h2 className="sr-only">{(gl && activity.title[gl]) || activity.title.en}</h2>
        <button className="say" aria-label="Listen" onClick={() => tap(active)}>🔊</button>
      </div>
      {chips && <div className="reelchips">{chips}</div>}
      <div className="reel" ref={box} tabIndex={0} aria-label="Swipe sideways for the next card, tap a card to hear it">
        {Array.from({ length: count }, (_, i) => (
          <div key={i} className="reelitem" style={{ background: PALETTE[i % PALETTE.length] }}>
            {Math.abs(i - active) <= 2 && (
              <button className={'reelcard' + (tapped === i ? ' wobble' : '')} onClick={() => tap(i)} aria-label="Tap to hear">
                {render(i)}
              </button>
            )}
          </div>
        ))}
      </div>
      <div className="reelnav">
        <button className="pill" aria-label="Previous card" onClick={() => go(active - 1)}>◀</button>
        <button className="pill" aria-label="Next card" onClick={() => go(active + 1)}>▶</button>
      </div>
    </div>
  );
```

- [ ] **Step 2: Remove reading from the cards.**
  - `NumberBoard.tsx`: delete the `counter={...}` line.
  - `GlyphBoard.tsx`: delete the `says /.../` line and `enSounds` from the import.
  - `Games.tsx` `FirstWords` chips: `<button key={x} className={'pill' + (x === g ? ' on' : '')} aria-label={x} onClick={() => setG(x)}>{FIRST_WORDS[x][0].e}</button>`.
  - `Games.tsx` `BodyParts` chips: `<button className="pill on" aria-label="Learn">📖</button><button className="pill" aria-label="Find it" onClick={() => setMode('find')}>🎯</button>`; in `FindBodyPart`: `<button className="pill" aria-label="Learn" onClick={onMode}>📖</button><button className="pill on" aria-label="Find it">🎯</button>`.
  - `Games.tsx` `BodyParts` card: delete the fact `<div>` (the fact is still spoken).

- [ ] **Step 3: Styles.** In `src/styles.css` replace the `.reel`, `.reelitem`, `.reeltop`, `.reelnav` and `.reelnav .pill` rules with:

```css
.reel { position:absolute; inset:0; display:flex; overflow-x:auto; scroll-snap-type:x mandatory; overscroll-behavior:contain; -webkit-overflow-scrolling:touch; scrollbar-width:none; outline:none; }
.reelitem { flex:0 0 100%; height:100%; scroll-snap-align:start; scroll-snap-stop:always; position:relative; }
.reeltop { position:absolute; top:calc(env(safe-area-inset-top) + 10px); left:12px; right:12px; z-index:3; display:flex; align-items:center; justify-content:space-between; }
.reelnav { position:absolute; left:24px; right:24px; bottom:calc(env(safe-area-inset-bottom) + 24px); z-index:3; display:flex; justify-content:space-between; pointer-events:none; }
.reelnav .pill { pointer-events:auto; width:84px; height:84px; min-width:0; padding:0; border-radius:50%; background:rgba(255,255,255,.92); font-size:2rem; }
```

Replace the `[data-toddler]` reel rules (`.reelcount`, `.reelchips`, `.swipehint`, `.reelnav`, `.reelhint`) with:

```css
[data-toddler] .reelchips { display:none; }
[data-toddler] .reelnav { justify-content:flex-end; }
[data-toddler] .reelnav .pill:first-child { display:none; }
[data-toddler] .reelnav .pill { width:92px; height:92px; font-size:2.2rem; }
```

Delete the rules for `.reelhint`, `.reeltitle`, `.reelcount`, `.swipehint`, `.reel-progress`, `.reelcard .snd` and the `@keyframes swipeup` block.

- [ ] **Step 4: Check types.** `npm run build`. Expected: no errors.

- [ ] **Step 5: Verify on phone.** Alphabet swipes sideways and speaks each letter. ◀ ▶ and 🔊 work. Numbers 1-100 range buttons still work.

- [ ] **Step 6: Commit.** `git add -A src && git commit -m "Scroll learning cards sideways and drop reading hints"`

---

### Task 4: Simpler games

**Files:**
- Modify: `src/activities/Frame.tsx`, `Quiz.tsx`, `Games.tsx`, `GlyphBoard.tsx`, `MemoryGames.tsx`, `Jigsaw.tsx`, `Tracing.tsx`, `Art.tsx`, `src/Parent.tsx`, `src/styles.css`

**Interfaces:**
- Produces: `nPairs(age: Age): number`, `nChoices(age: Age): number`, `<Done stars? onAgain onNext />` in `Frame.tsx`; `SETS` and `printSheet(items: string[])` exported from `Tracing.tsx`.

- [ ] **Step 1: Add to `src/activities/Frame.tsx`** (import `Age` from `'../store'`):

```tsx
export const nPairs = (age: Age) => (age === '2-3' ? 3 : age === '4-5' ? 4 : 8);
export const nChoices = (age: Age) => (age === '6-8' ? 4 : 3);

/** The finish screen for every game: stars, again, next. Nothing to read. */
export function Done({ stars = 3, onAgain, onNext }: { stars?: number; onAgain: () => void; onNext: () => void }) {
  return (
    <section className="done" aria-live="polite">
      <div className="done-face" aria-hidden="true">🎉</div>
      <div className="done-stars" role="img" aria-label={`${stars} of 3 stars`}>{'⭐'.repeat(stars)}{'☆'.repeat(3 - stars)}</div>
      <div className="row">
        <button className="pill" aria-label="Play again" onClick={onAgain}>🔁</button>
        <button className="pill on" aria-label="Next" onClick={onNext}>▶️</button>
      </div>
    </section>
  );
}
```

"Next" returns to the room to pick another game, except in Jigsaw where it is the next level.

- [ ] **Step 2: Use `Done`.**
  - `Quiz.tsx`: delete `previousBest`, `newBest`, `setNewBest` (and the `setNewBest(n > previousBest)` line). The whole `if (done)` block becomes `if (done) return <Frame {...p} bump={false}><Done stars={done} onAgain={again} onNext={p.onBack} /></Frame>;`
  - `MemoryGames.tsx` `PairBoard`: delete the `attempts` state and its two setters. The finish block becomes `if (done.length === pairs) return <Frame {...p}><Done onAgain={again} onNext={p.onBack} /></Frame>;`. Delete the local `nPairs` and import it with `Done` from `./Frame`.
  - `Games.tsx` `Memory`: same finish block and `attempts` removal; `const pairs = nPairs(age);`.

- [ ] **Step 3: Remove the practice bars and use `nChoices`.** Delete `PracticeProgress` from `Games.tsx`. In `ColorTap`, `BasicMath`, `FindBodyPart` (`Games.tsx`) and `KanaSounds` (`GlyphBoard.tsx`) delete the `attempts`, `correct` and `feedback` state, their setters, and the practice bar JSX. In the first three add `const n = nChoices(useStore(s => s.age));` above `mk` and use it:

```tsx
// ColorTap
const mk = () => { const t = rand(COLORS); return { t, opts: shuffle([t, ...shuffle(COLORS.filter(c => c !== t)).slice(0, n - 1)]) }; };
// BasicMath
const opts = shuffle([ans, ...shuffle([ans + 1, ans - 1, ans + 2, ans + 3].filter(x => x >= 0)).slice(0, n - 1)]);
// FindBodyPart
const mk = () => { const t = rand(BODY_PARTS); return { t, opts: shuffle([t, ...shuffle(BODY_PARTS.filter(b => b !== t)).slice(0, n - 1)]) }; };
```

The answer handlers become:

```tsx
// ColorTap
onClick={() => { if (isAdvancing()) return; if (o === q.t) cheerThen(() => setQ(mk())); else { wobbleSound(); setWob(o.hex); setTimeout(() => setWob(''), 650); } }}
// BasicMath
onClick={() => { if (isAdvancing()) return; if (o === q.ans) { speak(numberText(o, 'en')); cheerThen(() => setQ(mk())); } else { wobbleSound(); setWob(o); setTimeout(() => setWob(-1), 650); } }}
// FindBodyPart
onClick={() => { if (isAdvancing()) return; if (o === q.t) { speak(o[lang].name, lang); cheerThen(() => setQ(mk())); } else { wobbleSound(); setWob(o.emoji); setTimeout(() => setWob(''), 650); } }}
```

In `KanaSounds` replace the `.big` block with `<div className="big"><div className="g" aria-hidden="true">👂</div></div>`.

- [ ] **Step 4: Replace the remaining instruction text.**
  - `ColorEcho`: `{showing ? '👀' : '👆'}`.
  - `WhatsMissing`: `<div className="h">{phase === 'look' ? '👀' : '❓'}</div>`.
  - `Art.tsx` `Piano`: the first button's text becomes `🎹` with `aria-label="Free play"`; the second becomes `🎵{song !== null ? ` ${song + 1}` : ''}` with `aria-label="Levels"`; delete the `{PIANO_LEVELS[song].title} ...` row; the Listen button's text becomes `🔊`.
  - `Art.tsx` `RHYMES`: add `e` to each entry in order: `'⭐'`, `'🐑'`, `'🥚'`, `'🚣'`. The rhyme tile shows `<span className="em">{x.e}</span>`, gets `aria-label={x.title}`, and loses its `nm` span.
  - `Art.tsx` story tile: add `aria-label={s.title}` and delete its `nm` span.

- [ ] **Step 5: Jigsaw opens at the current level.** Replace the `Jigsaw` function and the `Board` signature:

```tsx
export function Jigsaw(p: Props) {
  const saved = useStore(s => s.jigsaw[s.activeProfile] ?? 1);
  const [level, setLevel] = useState(saved);
  const [round, setRound] = useState(0);
  const next = () => { if (level >= JIGSAW_LEVELS) p.onBack(); else setLevel(level + 1); };
  return <Board key={`${level}-${round}`} {...p} level={level} onAgain={() => setRound(round + 1)} onNext={next} />;
}

function Board({ level, onAgain, onNext, ...p }: Props & { level: number; onAgain: () => void; onNext: () => void }) {
```

In `Board` delete the `moves` state and `setMoves`. The row above the grid keeps only the 👀 button. The `{won && ...}` section becomes `{won && <Done onAgain={onAgain} onNext={onNext} />}`. Import `Done` from `./Frame`.

- [ ] **Step 6: Tracing to three pens; printing to the parent area.**
  - `Tracing.tsx`: `const PEN = ['#EF5350', '#42A5F5', '#66BB6A'];`, `export const SETS`, delete the 🖨️ button, and move `print` out of the component as:

```tsx
export async function printSheet(items: string[]) {
  const cols = 5, cell = 220, rows = Math.ceil(items.length / cols);
  const c = document.createElement('canvas');
  c.width = cols * cell + 40; c.height = rows * cell + 40;
  const x = c.getContext('2d')!;
  x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
  items.forEach((g, i) => {
    const cx = 20 + (i % cols) * cell, cy = 20 + Math.floor(i / cols) * cell;
    x.save(); x.strokeStyle = '#BBB'; x.setLineDash([8, 8]); x.strokeRect(cx, cy, cell, cell); x.restore();
    if (STROKES[g]) drawStrokeCell(x, cx, cy, cell, STROKES[g]);
    else { x.fillStyle = '#CCC'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 ${cell * 0.7}px sans-serif`; x.fillText(g, cx + cell / 2, cy + cell * 0.52); }
  });
  try { await saveFile('tracing-sheet.png', await canvasBlob(c)); } catch { /* cancelled */ }
}
```

  - `Parent.tsx`: add `import { SETS, printSheet } from './activities/Tracing';` and, after the Options panel:

```tsx
      {s.plus && (
        <div className="panel">
          <h3>Printable tracing sheets</h3>
          <div className="row">
            {Object.values(SETS).flat().map(set => <button key={set.label} className="pill" onClick={() => printSheet(set.items)}>🖨️ {set.label}</button>)}
          </div>
        </div>
      )}
```

- [ ] **Step 7: Styles.** Append the rules below, then delete every rule for `.quiz-`, `.game-complete`, `.jigsaw-complete` and `.practice-` (keep `@keyframes quiz-pop`).

```css
.done { display:flex; min-height:55dvh; flex-direction:column; align-items:center; justify-content:center; gap:18px; }
.done-face { font-size:6rem; animation:quiz-pop .45s cubic-bezier(.2,1.5,.5,1) both; }
.done-stars { font-size:3rem; }
.done .pill { width:92px; height:92px; border-radius:50%; font-size:2.4rem; }
```

- [ ] **Step 8: Verify.** `npm run check && npm run build`, then on the phone: finish a quiz and a memory game, open jigsaw (starts at the current level, 🔁 reshuffles), check tracing has three pens, and check the parent area shows print buttons with Plus on.

- [ ] **Step 9: Commit.** `git add -A src && git commit -m "Simplify games: fewer choices, one finish screen, no reading"`

---

## Final check

- [ ] `npm run check && npm run build` pass.
- [ ] Screenshot home, a room, a learning card, a quiz and a finish screen on the phone.
- [ ] A child opens a game and gets back home without help. Note where they get stuck.

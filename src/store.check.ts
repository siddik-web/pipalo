// Run with `npm run check`. Plain asserts, no test framework.
const mem = new Map<string, string>();
(globalThis as any).localStorage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k) };

const ok = (cond: unknown, msg: string) => { if (!cond) throw new Error('FAIL: ' + msg); };

async function main() {
  // An install from the family-testing build, which forced Plus on.
  mem.set('pipalo-v1', JSON.stringify({ state: { plus: true, langs: ['en'] }, version: 1 }));
  const { useStore, today, playedToday } = await import('./store');
  const get = useStore.getState;

  ok(get().plus === false, 'saved family-testing Plus is cleared');

  // 01:30 local time must count as that local day, in any timezone.
  ok(today(new Date(2026, 0, 5, 1, 30)) === '2026-01-05', 'day follows local time');
  ok(today(new Date(2026, 0, 5, 23, 30)) === '2026-01-05', 'late evening is still the same day');

  const yesterday = { date: '2000-01-01', sec: 3600 };
  ok(playedToday(yesterday) === 0, 'old usage does not count today');

  useStore.setState({ limitMin: 60, usage: yesterday });
  get().tick();
  ok(get().usage.date === today() && get().usage.sec === 1, 'a new day restarts the count');

  const full = { date: today(), sec: 3600 };
  useStore.setState({ usage: full });
  get().tick();
  ok(get().usage === full, 'count stops at the limit');

  console.log('store checks passed');
}
main().catch(e => { console.error(e.message); process.exit(1); });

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

  get().tick('memory'); get().tick('memory');
  const child = get().activeProfile;
  ok(get().log[child][today()].memory === 2, 'play time is logged per activity');
  useStore.setState({ log: { [child]: Object.fromEntries(Array.from({ length: 20 }, (_, i) => [`2000-01-${String(i + 1).padStart(2, '0')}`, { memory: 5 }])) } });
  get().tick('memory');
  ok(Object.keys(get().log[child]).length === 14 && get().log[child][today()].memory === 1, 'only the last 14 days are kept');

  const full = { date: today(), sec: 3600 };
  useStore.setState({ usage: full });
  get().tick();
  ok(get().usage === full, 'count stops at the limit');

  const restore = (d: unknown) => get().restore(JSON.stringify(d));
  const good = { progress: { p2: { memory: 4 } }, profiles: [{ id: 'p2', name: 'Sam' }], stars: { p2: 5 }, best: { p2: { 'find-letter': 3 } }, jigsaw: { p2: 2 }, pianoLevel: { p2: 3 } };
  const before = get().profiles;
  const bad: [string, unknown][] = [
    ['not an object', 'hello'], ['no progress', {}], ['progress is a list', { progress: [] }],
    ['profiles is not a list', { ...good, profiles: {} }], ['no profiles left', { ...good, profiles: [] }],
    ['profile without id', { ...good, profiles: [{ name: 'x' }] }], ['stars are text', { ...good, stars: { p2: 'many' } }],
    ['more than three quiz stars', { ...good, best: { p2: { 'find-letter': 4 } } }], ['log is not nested', { ...good, log: { p2: { '2026-01-01': 5 } } }], ['best is not nested', { ...good, best: { p2: 3 } }]
  ];
  for (const [name, d] of bad) ok(restore(d) === false && get().profiles === before, 'rejects backup: ' + name);
  ok(get().restore('not json') === false, 'rejects backup: not json');
  ok(restore(good) === true && get().profiles[0].name === 'Sam', 'restores a good backup');
  ok(get().activeProfile === 'p2', 'selects a profile that exists after restore');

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

  // Pipalo Plus, against a stand-in for the store plugin as it appears on an Android phone.
  Object.assign(globalThis, { androidBridge: {}, window: globalThis, document: { addEventListener: () => {} } });
  const { priceLabel, buyPlus, restorePurchases, PLUS_PRODUCT_ID } = await import('./lib/purchases');
  ok(await priceLabel() === null, 'no price before the store plugin has loaded');

  let finished: (t: unknown) => void = () => {};
  let owned = false, cancel = true;
  const chain: any = { approved: () => chain, verified: () => chain, finished: (f: typeof finished) => { finished = f; return chain; } };
  (globalThis as any).CdvPurchase = {
    ProductType: {}, Platform: {}, ErrorCode: { PAYMENT_CANCELLED: 1 },
    store: {
      register: () => {}, when: () => chain, initialize: async () => [], owned: () => owned, restorePurchases: async () => {},
      get: () => ({ pricing: { price: '$4.99' }, getOffer: () => ({ order: async () => {
        if (cancel) return { code: 1, message: 'cancelled' };
        finished({ products: [{ id: PLUS_PRODUCT_ID }] });
      } }) })
    }
  };
  useStore.setState({ plus: false });
  ok(await priceLabel() === '$4.99', 'the store is picked up once the plugin loads');
  ok(await buyPlus() === null && get().plus === false, 'cancelling shows no error and unlocks nothing');
  cancel = false;
  ok(await buyPlus() === null && (get().plus as boolean) === true, 'a finished purchase unlocks Plus');
  useStore.setState({ plus: false });
  ok(await restorePurchases() === false && get().plus === false, 'nothing to restore');
  owned = true;
  ok(await restorePurchases() === true && (get().plus as boolean) === true, 'restore unlocks Plus');

  console.log('store checks passed');
}
main().catch(e => { console.error(e.message); process.exit(1); });

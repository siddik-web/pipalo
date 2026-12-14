// Run by `npm run check`: catches missing files and unwired activities that would only fail on a device.
import { existsSync, readFileSync } from 'node:fs';

const read = p => readFileSync(p, 'utf8');
const problems = [];

const manifest = JSON.parse(read('public/audio/manifest.json'));
for (const [voice, clips] of Object.entries(manifest))
  for (const [text, name] of Object.entries(clips))
    if (!existsSync(`public/audio/${voice}/${name}.mp3`)) problems.push(`${voice}: no clip file for "${text}" (${name})`);

const registry = read('src/data/registry.ts');
// entries are written either as a('id', ...) or as { id: 'id', ... }
const ids = [...registry.matchAll(/^\s*(?:a\(|\{ id: )'([\w-]+)'/gm)].map(m => m[1]);
const views = read('src/activities/index.tsx');
for (const id of ids) if (!new RegExp(`(^|[\\s{,])'?${id}'?:`, 'm').test(views)) problems.push(`activity "${id}" has no screen`);
const free = registry.match(/FREE_IDS = \[([^\]]*)\]/)[1].match(/[\w-]+/g);
for (const id of free) if (!ids.includes(id)) problems.push(`free activity "${id}" does not exist`);
if (!ids.length) problems.push('found no activities in the registry');

for (const f of ['public/privacy.html', 'public/icon-180.png', 'public/icon-192.png', 'public/icon-512.png'])
  if (!existsSync(f)) problems.push(`missing ${f}`);

if (problems.length) { console.error(problems.slice(0, 20).join('\n') + `\nFAIL: ${problems.length} content problem(s)`); process.exit(1); }
console.log(`content checks passed (${ids.length} activities)`);

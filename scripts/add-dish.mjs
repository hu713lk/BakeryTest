#!/usr/bin/env node
// Adds a dish to src/dishes.json and copies its photo into public/dishes/.
//   npm run add
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, extname, resolve } from 'node:path';
import { createInterface } from 'node:readline/promises';

const rl = createInterface({ input: process.stdin, output: process.stdout });
const ask = async (q, fallback = '') => (await rl.question(q + (fallback ? ` (${fallback})` : '') + ': ')).trim() || fallback;

const title = await ask('Dish name');
if (!title) { console.log('A name is needed.'); process.exit(1); }
const date = await ask('When did you make it', new Date().toLocaleString('en-GB', { month: 'long', year: 'numeric' }));
const photo = (await ask('Path to the photo (drag the file in, or leave blank for now)')).replace(/^['"]|['"]$/g, '');
const source = await ask('Where the recipe came from (a site, book or person)');
const sourceUrl = await ask('Link to the recipe (optional)');
const recipe = await ask('The recipe you used (short; edit src/dishes.json for long text)');
const advice = await ask('Your advice for anyone trying it');
rl.close();

const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
let image = null;
if (photo) {
  const from = resolve(photo);
  if (!existsSync(from)) { console.log(`Could not find ${from}`); process.exit(1); }
  mkdirSync('public/dishes', { recursive: true });
  const name = `${slug}${extname(from).toLowerCase()}`;
  copyFileSync(from, `public/dishes/${name}`);
  image = `/dishes/${name}`;
}

const file = 'src/dishes.json';
const all = JSON.parse(readFileSync(file, 'utf8')).filter((d) => !d.sample);
all.unshift({ title, date, image, source, sourceUrl, recipe, advice, tags: [] });
writeFileSync(file, JSON.stringify(all, null, 2) + '\n');
console.log(`\nAdded "${title}". Example entries were removed. Run npm run dev to see it.`);

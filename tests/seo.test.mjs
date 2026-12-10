// Search engines treat structured FAQ data that isn't visible on the page as misleading markup.
// The structured FAQ is rebuilt from the visible one by `npm run release`; this fails if they drift.
// Run with: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { visibleFaq, structuredFaq } from '../tools/faq-jsonld.mjs';

const html = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');

test('the FAQ search engines read is exactly the FAQ visitors see', () => {
  const seen = visibleFaq(html), data = structuredFaq(html);
  assert.ok(seen.length >= 5, `only ${seen.length} visible FAQ answers found`);
  assert.deepEqual(data, seen, 'structured FAQ differs from the visible one: run npm run release');
});

test('the visible FAQ says who made it', () => {
  const who = visibleFaq(html).find(f => /who made/i.test(f.q));
  assert.ok(who && /Swapan Shridhar/.test(who.a), 'no visible "Who made Chat Awards?" answer naming the author');
});

test('the release badge on the home page shows the version in package.json', () => {
  const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  assert.equal((html.match(/data-version>v([^<]*)</) || [])[1], version, 'run npm run release after changing the version');
});

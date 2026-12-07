// Videos carry the highlights only, about 25 seconds. Run with: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parse } from '../public/js/parser.js';
import { analyze } from '../public/js/analyze.js';
import { buildCards, buildPlayers } from '../public/js/cards.js';
import { makeChat, groupsFor } from '../public/js/sample.js';
import { pickForVideo, VIDEO_CARDS } from '../public/js/highlights.js';

const YEAR = 2026, REGIONS = ['in', 'us', 'eu', 'latam', 'me', 'af', 'asia'];
const PER = 2.9, END = 1.8; // seconds per card and for the end screen, as in video.js
const length = n => (n + 1) * PER + END; // +1 for the title screen

function* everyGroup() {
  for (const r of REGIONS) for (const g of Object.values(groupsFor(r))) yield { r, g, S: analyze(parse(makeChat(g, YEAR)), YEAR) };
}

test('story video: intro first, awards last, the Legend and your card in, about 25 seconds', () => {
  for (const { r, g, S } of everyGroup()) {
    for (const me of ['', S.people[S.people.length - 1].n]) {
      const cards = buildCards(S, { group: g.group, me });
      const v = pickForVideo('stories', cards, S, me);
      const keys = v.map(c => c.key), where = `${r}/${g.group}${me ? ' (with you)' : ''}`;
      assert.ok(v.length <= VIDEO_CARDS, `${where}: ${v.length} cards`);
      assert.ok(length(v.length) <= 25.1, `${where}: ${length(v.length).toFixed(1)} s`);
      assert.equal(keys[0], 'intro', `${where}: does not open on the intro`);
      assert.equal(keys.at(-1), 'awards', `${where}: does not end on the awards`);
      if (cards.some(c => c.key === 'ghost')) assert.ok(keys.includes('ghost'), `${where}: the Legend is left out`);
      if (me) assert.ok(keys.includes('you'), `${where}: your own card is left out`);
      const order = keys.map(k => cards.findIndex(c => c.key === k));
      assert.deepEqual(order, [...order].sort((a, b) => a - b), `${where}: cards out of story order`);
    }
  }
});

test('player video: you first, every award winner before anyone else, the Legend included', () => {
  for (const { r, g, S } of everyGroup()) {
    const me = S.people[S.people.length - 1].n;
    const cards = buildPlayers(S, { group: g.group, me });
    const v = pickForVideo('players', cards, S, me), where = `${r}/${g.group}`;
    const people = v.map(c => S.people.find(p => `player-${p.rank}` === c.key));
    assert.ok(v.length <= VIDEO_CARDS && length(v.length) <= 25.1, `${where}: ${v.length} players`);
    assert.equal(new Set(v.map(c => c.key)).size, v.length, `${where}: a player appears twice`);
    if (cards.length > 1) assert.equal(people[0].n, me, `${where}: your card is not first`);
    const legend = S.people.find(p => p.role === 'ghost');
    if (legend) assert.ok(people.includes(legend), `${where}: the Legend is left out`);
  }
});

test('short sets are left whole', () => {
  const few = [{ key: 'poster' }];
  assert.deepEqual(pickForVideo('poster', few, null), few);
});

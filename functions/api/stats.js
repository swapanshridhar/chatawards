// Read-only totals from the anonymous usage counter (see count.js), for the site owner.
// Open /api/stats?key=... where the key is the STATS_KEY secret set in the Pages project.
// Without STATS_KEY set, or with a wrong key, this page does not exist.

import { EVENTS } from './count.js';

export const MEANING = {
  visit: 'the site was opened (one per page load)',
  open: 'a real chat was read and its cards were made',
  cards: 'cards were saved or shared (once per chat)',
  video: 'a video was made',
  video_saved: 'a finished video was downloaded or shared (once per video)',
};

export async function totals(db, days = 30) {
  const since = new Date(Date.now() - (days - 1) * 864e5).toISOString().slice(0, 10);
  const q = (sql, ...args) => db.prepare(sql).bind(...args).all().then(r => r.results || []);
  const [all, recent, byDay, byCountry] = await Promise.all([
    q('SELECT event, SUM(n) AS n FROM counts GROUP BY event ORDER BY event'),
    q('SELECT event, SUM(n) AS n FROM counts WHERE day >= ?1 GROUP BY event ORDER BY event', since),
    q('SELECT day, event, SUM(n) AS n FROM counts WHERE day >= ?1 GROUP BY day, event ORDER BY day DESC, event', since),
    q('SELECT country, event, SUM(n) AS n FROM counts WHERE day >= ?1 GROUP BY country, event ORDER BY n DESC', since),
  ]);
  const flat = rows => Object.fromEntries(rows.map(r => [r.event, r.n]));
  const group = (rows, k) => {
    const out = {};
    for (const r of rows) (out[r[k]] ||= Object.fromEntries(EVENTS.map(e => [e, 0])))[r.event] = r.n;
    return out;
  };
  return { meaning: MEANING, allTime: flat(all), since, lastDays: days, total: flat(recent), byDay: group(byDay, 'day'), byCountry: group(byCountry, 'country') };
}

const same = (a, b) => typeof a === 'string' && typeof b === 'string' && a.length === b.length && [...a].reduce((d, c, i) => d | (c.charCodeAt(0) ^ b.charCodeAt(i)), 0) === 0;

export async function onRequest({ request, env }) {
  const url = new URL(request.url);
  const headers = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' };
  if (request.method !== 'GET' || !env || !env.STATS_KEY || !same(url.searchParams.get('key') || '', env.STATS_KEY)) return new Response('Not found', { status: 404 });
  if (!env.COUNTS) return new Response(JSON.stringify({ error: 'No COUNTS database bound yet.' }), { status: 503, headers });
  try {
    const days = Math.min(365, Math.max(1, Number(url.searchParams.get('days')) || 30));
    return new Response(JSON.stringify(await totals(env.COUNTS, days), null, 2), { headers });
  } catch (e) {
    return new Response(JSON.stringify({ error: 'No counts yet.', detail: String(e && e.message || e) }), { status: 200, headers });
  }
}

// Anonymous usage counter: visits, chats opened, card sets saved, and videos made and saved.
// The app sends only the event name (see EVENTS). Nothing about the chat, the people
// in it or the visitor is sent or stored: no names, no message text, no group size, no IP address,
// no ID and no cookie. Cloudflare adds the visitor's country, which is kept as a two-letter code.
// Each row is a daily total: (day, event, country) -> n. Sample chats are never counted.
// Needs a D1 database bound as COUNTS in the Pages project settings; without it, this does nothing.

// visit: the site was opened. open: a chat was read (its cards are made right then).
// cards: cards were saved or shared (once per chat). video: a video was made.
// video_saved: a finished video was downloaded or shared (once per video).
export const EVENTS = ['visit', 'open', 'cards', 'video', 'video_saved'];

const SCHEMA = 'CREATE TABLE IF NOT EXISTS counts (day TEXT NOT NULL, event TEXT NOT NULL, country TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, event, country))';
const UPSERT = 'INSERT INTO counts (day, event, country, n) VALUES (?1, ?2, ?3, 1) ON CONFLICT (day, event, country) DO UPDATE SET n = n + 1';

let ready = null; // one CREATE TABLE per worker instance
export const schemaFor = db => (ready ||= db.prepare(SCHEMA).run().catch(e => { ready = null; throw e; }));
export const resetSchema = () => { ready = null; }; // for tests

// Turns a request into the one row it adds to, or null if it should not count.
export async function countOf(request, now = new Date()) {
  if (request.method !== 'POST') return null;
  // Only the site itself can count: a request from another site (or no browser at all) is ignored.
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin) return null;
  const event = (await request.text()).slice(0, 16).trim();
  if (!EVENTS.includes(event)) return null;
  const cc = String((request.cf && request.cf.country) || '').toUpperCase();
  return { day: now.toISOString().slice(0, 10), event, country: /^[A-Z]{2}$/.test(cc) ? cc : 'XX' };
}

export async function onRequest({ request, env, waitUntil }) {
  const done = new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
  try {
    const row = await countOf(request);
    const db = env && env.COUNTS;
    if (!row || !db) return done;
    const write = schemaFor(db).then(() => db.prepare(UPSERT).bind(row.day, row.event, row.country).run()).catch(() => {});
    if (waitUntil) waitUntil(write); else await write;
  } catch { /* counting must never break the site */ }
  return done;
}

// WhatsApp chat export parser.
// Handles iPhone ("[12/03/26, 21:15:03] Name: text") and Android ("12/03/26, 21:15 - Name: text"),
// 12h and 24h clocks (including the narrow no-break space before AM/PM), any date order,
// multi-line messages, media placeholders, deleted and edited messages, and system lines.

const HEAD = /^\[?(\d{1,4})[\/.\-](\d{1,2})[\/.\-](\d{1,4}),?\s+(\d{1,2})[:.](\d{2})(?:[:.](\d{2}))?\s*([ap]\.?\s?m\.?)?\]?\s*(?:[-–]\s)?(.*)$/i;
const MEDIA = /^(<Media omitted>|(image|video|audio|sticker|GIF|document|Contact card|video note) omitted|<attached: .*>|.*\(file attached\))$/i;
const DELETED = /^(This message was deleted\.?|You deleted this message\.?)$/i;
const MARKS = /[‎‏‪-‮]/g;

export function parse(text) {
  const raw = [];
  for (let ln of String(text).split(/\r?\n/)) {
    ln = ln.replace(/[  ]/g, ' ').replace(/^[‎‏﻿]+/, '');
    const m = HEAD.exec(ln);
    if (m) raw.push({ a: +m[1], b: +m[2], c: +m[3], al: m[1].length, h: +m[4], mi: +m[5], s: +(m[6] || 0), ap: m[7] || '', rest: m[8] });
    else if (raw.length) raw[raw.length - 1].rest += '\n' + ln;
  }

  // Work out the date order from the values themselves.
  let order = 'dmy';
  if (raw.some(x => x.al === 4)) order = 'ymd';
  else if (raw.some(x => x.a > 12)) order = 'dmy';
  else if (raw.some(x => x.b > 12)) order = 'mdy';

  const msgs = [];
  for (const x of raw) {
    const i = x.rest.indexOf(': ');
    if (i < 1) continue; // system line ("Rahul added Priya", encryption notice)
    const who = x.rest.slice(0, i).replace(MARKS, '').trim();
    let tx = x.rest.slice(i + 2).replace(/\s+$/, '');
    const marked = /^[‎‏]/.test(tx);
    tx = tx.replace(/^[‎‏]+/, '').replace(/\s*‎?<This message was edited>$/, '');
    const media = MEDIA.test(tx.trim());
    const del = DELETED.test(tx.trim());
    if (marked && !media && !del) continue; // iPhone system line
    let y, mo, d;
    if (order === 'ymd') { y = x.a; mo = x.b; d = x.c; }
    else if (order === 'mdy') { mo = x.a; d = x.b; y = x.c; }
    else { d = x.a; mo = x.b; y = x.c; }
    if (y < 100) y += 2000;
    let h = x.h;
    if (x.ap) { h %= 12; if (/p/i.test(x.ap)) h += 12; }
    const t = new Date(y, mo - 1, d, h, x.mi, x.s).getTime();
    if (!who || isNaN(t)) continue;
    msgs.push({ t, who, tx, media, del });
  }
  msgs.sort((p, q) => p.t - q.t);
  return msgs;
}

// "WhatsApp Chat - Goa Gang.zip", "WhatsApp Chat with Goa Gang.txt", "WhatsApp Chat - Goa Gang (1).zip"
export function groupNameFromFile(name) {
  const clean = String(name || '').replace(/\s*\(\d+\)(?=\.\w+$)/, '');
  const m = /WhatsApp Chat (?:with|-) (.+?)(?:\.txt|\.zip)?$/i.exec(clean);
  return m ? m[1].trim().slice(0, 40) : '';
}

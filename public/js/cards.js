// Builds the story cards (360x640 HTML, hex colours only so the image export can read them).
import { fmt, dkey, dur, replyTime, hourName, dayName, WEEKDAYS } from './analyze.js';
import { ROASTS, ROLE_ROASTS, PRAISE, LIKELY, YOUNG, GROWN } from './roasts.js';
import { mascot, ROLES } from './mascots.js';
import { SITE } from './config.js';
export { ROLES };

export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.codePointAt(0)) >>> 0; return h; };
// Picks a roast line that stays the same for a given group, so cards don't change on every render.
// A chat between two people skips lines about a group, unless that leaves nothing to say.
const GROUPISH = /\b(group|groups|squad|gang|crew|everyone|everybody|members?)\b/i;
const forDuo = (S, pool) => { if (S.people.length > 2) return pool; const p = pool.filter(l => !GROUPISH.test(l)); return p.length ? p : pool; };
const roast = (S, group, key, name = '') => {
  const pool = forDuo(S, [...(ROASTS[key] || ROLE_ROASTS[key] || []), ...(S.hi ? ROASTS[key + 'H'] || ROLE_ROASTS[key + 'H'] || [] : []), ...twice(S.young ? YOUNG[key] : S.grown ? GROWN[key] : null)]);
  return pool.length ? pool[hash(group + key + name) % pool.length].split('{n}').join(name) : '';
};
const num = n => `<b data-count="${Math.round(n)}">${fmt(n)}</b>`;
const bigSize = (s, cap = 88) => { const n = [...String(s)].length; return Math.min(cap, n <= 9 ? Math.floor(308 / (n * .8)) : n <= 14 ? 40 : 32); };

// Names always stay on one line: measure the name in the card font and shrink it until it fits.
// In the browser this measures the real font; in Node (tests, no canvas) it estimates from the length.
let ctx;
function textWidth(s, px, weight = 800, family = 'Unbounded') {
  if (typeof document !== 'undefined') {
    ctx = ctx || document.createElement('canvas').getContext('2d');
    ctx.font = `${weight} ${px}px ${family}, system-ui, sans-serif`;
    return ctx.measureText(s).width;
  }
  return [...s].length * px * .86;
}
// width: room on the card (360 minus padding). spacing: the CSS letter-spacing in em.
// min: the smallest size that still reads well. A name that doesn't fit even at min is cut, with "…".
const graphemes = s => typeof Intl !== 'undefined' && Intl.Segmenter ? [...new Intl.Segmenter().segment(s)].map(x => x.segment) : [...s];
function fitName(s, cap = 88, { width = 300, min = 30, spacing = -.03, weight, family } = {}) {
  s = String(s);
  const w100 = t => textWidth(t, 100, weight, family) + spacing * 100 * graphemes(t).length;
  const size = Math.max(min, Math.min(cap, Math.floor(width * 100 / w100(s))));
  if (w100(s) * size / 100 <= width) return { size, text: s };
  // Too long even at the smallest size: first try just the first name, then cut it with "…".
  const first = s.trim().split(/\s+/)[0];
  if (first !== s.trim() && w100(first) * min / 100 <= width) return { size: Math.max(min, Math.min(cap, Math.floor(width * 100 / w100(first)))), text: first };
  const g = graphemes(s.trim());
  let k = g.length - 1;
  while (k > 3 && w100(g.slice(0, k).join('').trimEnd() + '…') * min / 100 > width) k--;
  return { size: min, text: g.slice(0, k).join('').trimEnd() + '…' };
}
const NAME = 'white-space:nowrap;overflow:hidden;text-overflow:ellipsis;overflow-wrap:normal;';
// The style and text of a name element: one line, sized to fit, cut with "…" only if it must be.
const named = (n, cap, o, extra = '') => { const f = fitName(n, cap, o); return `style="${extra}${NAME}font-size:${f.size}px" title="${esc(n)}">${esc(f.text)}`; };

// A line for the most popular emojis; others get a general emoji joke.
const EMO_LINE = { '😂': 'Laughing at everything, all year. Supportive.', '🤣': 'Rolling on the floor, professionally.', '🙏': 'Thank you, sorry, please and good morning. In one emoji.',
  '❤️': 'Too much love in this group. Keep it coming.', '😭': 'Crying, but the happy kind. Mostly.', '💀': 'Died laughing. Many, many times.', '👍': 'The official reply of busy people.',
  '🔥': 'Everything is fire, apparently.', '😅': 'A year of nervous laughter.', '😍': 'Heart eyes for everything. Easily impressed.', '🎉': 'Every day is a party here.', '🫠': 'Melting, slowly, all year.' };

// Lines written for this group's age (slang or grown-up) count double, so they show up often.
const twice = a => a ? [...a, ...a] : [];

export function buildCards(S, { group = 'Our group', blur = false, host = 'ChatAwards.lol', me = '' } = {}) {
  if (!S || !S.total) return [];
  const R = (key, name) => roast(S, group, key, name);
  const nm = p => p ? (blur ? [...p.d][0] + '•••' : p.d) : '';
  const g = esc(group), L = esc(S.label), inYear = S.yearMode ? `in ${S.label}` : 'in this chat';
  const C = [];
  const add = (key, bg, fg, body) => C.push({ key, bg, fg, html:
    `<div class="card" style="background:${bg};color:${fg}"><div class="c-top"><span>${g}</span><span>${L}</span></div>${body.includes('~SP~') ? body.split('~SP~').join('<div class="c-sp"></div>') : body.includes('c-masc') ? body : body + '<div class="c-sp"></div>'}${foot(host)}</div>` });
  const rows = (list, fg, tr) => `<div class="c-rows">${list.map(([n, v, lab]) => `<div class="c-row"><span>${esc(n)}</span><span class="c-tr" style="background:${tr}"><i style="width:${Math.max(2, v)}%;background:${fg}"></i></span><span class="c-v">${esc(lab)}</span></div>`).join('')}</div>`;
  const cols = (arr, fg, hi, hiC, labels, ht = 120) => {
    const mx = Math.max(...arr, 1);
    return `<div class="c-cols" style="height:${ht}px">${arr.map((v, i) => `<i style="height:${Math.max(3, v / mx * 100)}%;background:${i === hi ? hiC : fg};opacity:${i === hi ? 1 : .55}"></i>`).join('')}</div><div class="c-hl" style="grid-template-columns:repeat(${labels.length},1fr)">${labels.map(l => `<span>${l}</span>`).join('')}</div>`;
  };
  const P = S.people, T = S.talker, tn = nm(T);

  // Intro
  const busiestMonth = S.months.indexOf(Math.max(...S.months));
  add('intro', '#ff4a1c', '#1a0b05', `<div class="c-k">${g}</div><div class="c-big" style="font-size:${bigSize(fmt(S.total))}px" data-count="${S.total}">${fmt(S.total)}</div><div class="c-line">messages ${inYear}, across ${fmt(S.days)} days.</div>~SP~${cols(S.months, '#1a0b05', busiestMonth, '#fff4e0', 'JFMAMJJASOND'.split(''), 150)}<div class="c-roast">That's ${fmt(S.perDay)} a day. ${esc(R('intro'))}</div>`);

  // You
  const you = me && P.find(p => p.n === me);
  if (you) C.push(personal(S, you, { group, blur, host }));

  // Talker
  add('talker', '#2340ff', '#ffffff', `<div class="c-k">${ROLES.talker.t}</div><div class="c-big" ${named(tn)}</div><div class="c-line">sent ${Math.round(S.talkerShare * 100)}% of everything: ${num(T.c)} messages.</div>~SP~${rows(P.slice(0, 6).map(p => [nm(p), p.c / T.c * 100, Math.round(p.c / S.total * 100) + '%']), '#ffffff', 'rgba(255,255,255,.22)')}<div class="c-roast">${esc(R('talker', tn))}</div>`);

  // Ghost
  if (S.ghost) {
    const gn = nm(S.ghost), ratio = Math.round(T.c / S.ghost.c);
    add('ghost', '#16130d', '#f6f0dc', `<div class="c-k">${P.length > 2 ? ROLES.ghost.t : 'The quieter one'}</div><div class="c-big" ${named(gn)}</div><div class="c-line">${num(S.ghost.c)} message${S.ghost.c === 1 ? '' : 's'} ${inYear}.</div><div class="c-masc">${mascot('ghost', 150)}</div><div class="c-pair" style="border-color:#ffe14d"><small>${esc(tn)} needed</small><div class="c-mid" style="color:#ffe14d;margin-top:0">${fmt(ratio)} messages to say as much</div></div><div class="c-roast">${esc(R('ghost', gn))}</div>`);
  }

  // Peak hour
  const ow = S.owl, pk = hourName(S.peak);
  add('night', '#10163a', '#f4f2ff', `<div class="c-k">Peak hour</div><div class="c-big" style="font-size:${bigSize(pk)}px">${pk}</div><div class="c-line">is when this chat is loudest.</div>~SP~${cols(S.hours, '#f4f2ff', S.peak, '#ffd23f', ['12a', '6a', '12p', '6p'], 170)}${ow ? `<div class="c-pair" style="border-color:#ffd23f"><small>${ROLES.owl.t}</small><div class="c-mid" style="margin-top:0;font-size:24px">${esc(nm(ow))}: ${Math.round(ow.night / ow.c * 100)}% after midnight</div></div>` : ''}<div class="c-roast">${esc(R(S.peak < 5 || S.peak >= 22 ? 'night' : S.peak < 12 ? 'morning' : S.peak < 18 ? 'afternoon' : 'evening'))}</div>`);

  // Reply speed
  if (S.fast) {
    const f = replyTime(S, S.fast.avg);
    const s = S.slow && replyTime(S, S.slow.avg);
    add('speed', '#00c2d1', '#062a2e', `<div class="c-k">Reply speed</div><div class="c-pair" style="border-color:#062a2e;margin-top:22px"><small>Fastest average reply</small><div class="c-mid" ${named(nm(S.fast), 30, { spacing: -.02, min: 20 }, "margin-top:0;")}</div><div class="c-big" style="font-size:${bigSize(f, 56)}px;margin-top:4px">${f}</div><small>${esc(R('fast'))}</small></div>~SP~${S.slow ? `<div class="c-pair" style="border-color:#062a2e"><small>Slowest average reply</small><div class="c-mid" ${named(nm(S.slow), 30, { spacing: -.02, min: 20 }, "margin-top:0;")}</div><div class="c-big" style="font-size:${bigSize(s, 44)}px;margin-top:4px">${s}</div><small>${esc(R('slow'))}</small></div>` : ''}`);
  }

  // Emoji
  if (S.emo.length) {
    const [e, c] = S.emo[0];
    add('emoji', '#ffd23f', '#1d1805', `<div class="c-k">Emoji of the year</div><div class="c-emo">${esc(e)}</div><div class="c-line">used ${fmt(c)} times. Runners-up: ${S.emo.slice(1, 4).map(x => esc(x[0])).join(' ')}</div><div class="c-roast" style="margin-top:10px">${esc(forDuo(S, [EMO_LINE[e] || '']).filter(Boolean)[0] || R('emoji'))}</div>~SP~<div class="c-pair" style="border-color:#1d1805"><small>${S.people.length > 2 ? "Everyone's signature" : 'Signature emojis'}</small><div class="c-sig">${P.filter(p => p.sig).slice(0, 6).map(p => `<span>${esc(p.sig)} ${esc(nm(p))}</span>`).join('')}</div></div>`);
  } else {
    add('emoji', '#ffd23f', '#1d1805', `<div class="c-k">Emoji of the year</div><div class="c-big" style="font-size:56px">None.</div><div class="c-roast">${esc(R('noemoji'))}</div>`);
  }

  // Catchphrase and words
  if (S.phrase || S.words.length) {
    add('words', '#ff6fb5', '#2a0718', `<div class="c-k">Said it a lot</div>${S.phrase ? `<div class="c-mid" style="font-size:${[...S.phrase[0]].length > 14 ? 26 : 34}px">“${esc(S.phrase[0])}”</div><div class="c-line">sent ${fmt(S.phrase[1])} times, word for word.</div>` : ''}~SP~<div class="c-pair" style="border-color:#2a0718"><small>Top words</small><div class="c-chips">${S.words.map(([w]) => `<span>${esc(w)}</span>`).join('')}</div></div><div class="c-roast">${esc(R('words'))}</div>`);
  }

  // Revival
  const st = S.starter, sn = nm(st);
  add('revival', '#ff9f1c', '#2a1600', `<div class="c-k">${ROLES.starter.t}</div><div class="c-big" ${named(sn)}</div><div class="c-line">brought the chat back after 6+ hours of silence <b>${num(st.start)} times</b>.</div>~SP~${rows([...P].sort((a, b) => b.start - a.start).slice(0, 5).map(p => [nm(p), p.start / st.start * 100, fmt(p.start)]), '#2a1600', 'rgba(42,22,0,.15)')}<div class="c-roast">${esc(R('revival'))}</div>`);

  // Biggest day + year heatmap + weekdays
  const endD = S.yearMode ? new Date(S.year, 11, 31) : new Date(S.lastT);
  const startD = S.yearMode ? new Date(S.year, 0, 1) : new Date(endD.getFullYear(), endD.getMonth(), endD.getDate() - 364);
  const s0 = new Date(startD); s0.setDate(s0.getDate() - ((s0.getDay() + 6) % 7));
  const mx = S.bigDay.c; let cells = '';
  for (let i = 0; i < 371; i++) {
    const d = new Date(s0.getFullYear(), s0.getMonth(), s0.getDate() + i);
    const c = S.dayCounts[dkey(d.getTime())] || 0;
    const out = d < startD || d > endD;
    cells += `<i style="background:${out ? 'transparent' : c ? `rgba(255,74,28,${(.22 + .78 * Math.sqrt(c / mx)).toFixed(2)})` : 'rgba(22,19,13,.08)'}"></i>`;
  }
  const bd = dayName(S.bigDay.k, !S.yearMode);
  add('bigday', '#fffaf0', '#16130d', `<div class="c-k">Biggest day</div><div class="c-big" style="font-size:${bigSize(bd, 80)}px;color:#ff4a1c">${bd}</div><div class="c-line">${num(S.bigDay.c)} messages in one day. ${esc(R('bigday'))}</div><div class="c-hm">${cells}</div>~SP~<div class="c-pair" style="border-color:#16130d"><small>Longest streak</small><div class="c-mid" style="margin-top:0">${fmt(S.streak)} days in a row</div></div><div class="c-pair" style="border-color:#16130d"><small>Loudest weekday: ${WEEKDAYS[S.loudDay]}</small>${cols(S.wd, '#16130d', S.loudDay, '#ff4a1c', ['M', 'T', 'W', 'T', 'F', 'S', 'S'], 70)}</div>`);

  // Evidence
  add('evidence', '#d7263d', '#ffffff', `<div class="c-k">Behind the scenes</div>${S.mediaKing ? `<div class="c-pair" style="border-color:#ffffff;margin-top:22px"><small>${ROLES.media.t}</small><div class="c-mid" ${named(nm(S.mediaKing), 30, { spacing: -.02, min: 20 }, "margin-top:0;")}</div><div class="c-line" style="margin-top:4px">${num(S.mediaKing.media)} photos, videos and stickers. ${esc(R('media'))}</div></div>` : ''}~SP~<div class="c-pair" style="border-color:#ffffff"><small>${ROLES.deleter.t}</small>${S.deleter ? `<div class="c-mid" ${named(nm(S.deleter), 30, { spacing: -.02, min: 20 }, "margin-top:0;")}</div><div class="c-line" style="margin-top:4px">${num(S.deleter.del)} deleted messages. ${esc(R('deleted'))}</div>` : `<div class="c-mid" style="margin-top:0">Nobody</div><div class="c-line" style="margin-top:4px">${esc(R('clean'))}</div>`}</div>`);

  // Personality
  const cast = P.slice(0, 6);
  add('persona', '#c6f432', '#142000', `<div class="c-k">${S.people.length > 2 ? 'Your group is' : 'You two are'}</div><div class="c-mid" style="font-size:${S.persona.length > 52 ? 27 : 31}px;margin-top:16px">${esc(S.persona)}</div>~SP~<div class="c-cast">${cast.map(p => `<div>${mascot(p.role, 56)}<b>${esc(nm(p))}</b><span>${esc(ROLES[p.role].t.replace(/^The /, ''))}</span></div>`).join('')}</div><div class="c-chips" style="margin-top:16px">${S.traits.slice(0, 3).map(t => `<span>${esc(t)}</span>`).join('')}</div>`);

  // Most likely to…
  const likely = P.slice(0, 6);
  add('likely', '#2340ff', '#ffffff', `<div class="c-k">Most likely to…</div>~SP~<div class="c-likely">${likely.map(p => `<div>${mascot(p.role, 46)}<p><b>${esc(nm(p))}</b>${esc(LIKELY[p.role])}</p></div>`).join('')}</div>~SP~`);

  // Awards
  // Titles come from ROLES so this card can never drift from the rest of the site.
  const aw = [['talker', T], ['ghost', S.ghost], ['owl', ow], ['fast', S.fast], ['starter', st], ['media', S.mediaKing], ['deleter', S.deleter]].filter(a => a[1]);
  add('awards', '#16130d', '#ffffff', `<div class="c-k">The awards</div><div class="c-aw">${aw.map(([k, p]) => `<div style="border-color:rgba(255,255,255,.25)"><span>${ROLES[k].e} ${ROLES[k].t}</span><b>${esc(nm(p))}</b></div>`).join('')}</div>~SP~<div class="c-mid" style="font-size:24px;margin-top:22px;color:#ffe14d">Make one for your group at ${esc(host)}</div>`);
  return C;
}

export function recap(S, { group = 'Our group', blur = false, host = '' } = {}) {
  if (!S || !S.total) return '';
  const nm = p => blur ? [...p.d][0] + '•••' : p.d;
  const L = [`${group}: the ${S.label} Chat Awards`, `💬 ${fmt(S.total)} messages in ${fmt(S.days)} days`, `${ROLES.talker.e} ${ROLES.talker.t}: ${nm(S.talker)} (${Math.round(S.talkerShare * 100)}%)`];
  if (S.ghost) L.push(`${ROLES.ghost.e} ${ROLES.ghost.t}: ${nm(S.ghost)} (${fmt(S.ghost.c)} messages)`);
  L.push(`🌙 Peak hour: ${hourName(S.peak)}`);
  if (S.fast) L.push(`${ROLES.fast.e} Fastest replies: ${nm(S.fast)} (${replyTime(S, S.fast.avg)})`);
  L.push(`${ROLES.starter.e} ${ROLES.starter.t}: ${nm(S.starter)} (${fmt(S.starter.start)} times)`);
  L.push(`📅 Biggest day: ${dayName(S.bigDay.k, !S.yearMode)} (${fmt(S.bigDay.c)} messages)`);
  if (S.emo.length) L.push(`Emoji of the year: ${S.emo[0][0]}`);
  L.push(`Verdict: ${S.persona}`, `Make yours: ${host || 'Chat Awards'}`);
  return L.join('\n');
}

export { dur };

/* ---------- one-image styles ---------- */
// Every card carries the address and our Instagram handle, so a card posted to a story leads back here.
const foot = host => `<div class="c-foot"><span>${esc(host)}</span>${SITE.instagram ? `<span class="c-tag">Tag @${esc(SITE.instagram)}</span>` : ''}</div>`;

// Thermal receipt of the group's year.
export function buildReceipt(S, { group = 'Our group', blur = false, host = 'ChatAwards.lol' } = {}) {
  if (!S || !S.total) return null;
  const nm = p => p ? (blur ? [...p.d][0] + '•••' : p.d) : '';
  const row = (a, b) => `<div class="r-row"><span>${esc(a)}</span><i></i><span>${esc(b)}</span></div>`;
  const shown = S.people.length > 6 ? 5 : 6;
  const people = S.people.slice(0, shown).map(p => row(nm(p), `${fmt(p.c)}  ${Math.round(p.c / S.total * 100)}%`)).join('');
  const more = S.people.length > shown ? row(`+${S.people.length - shown} more`, fmt(S.people.slice(shown).reduce((a, p) => a + p.c, 0))) : '';
  const date = new Date(S.lastT).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }).toUpperCase();
  const seed = hash(group + S.total);
  const bars = Array.from({ length: 46 }, (_, i) => `<i style="width:${1 + ((seed >> (i % 28)) + i * 7) % 3}px"></i>`).join('');
  const html = `<div class="card receipt" style="background:#fbf8f0;color:#1b1a17">
    <div class="r-head"><b>CHAT AWARDS</b><span>${S.people.length > 2 ? 'GROUP CHAT RECEIPT' : 'CHAT RECEIPT'}</span><span>${esc(group)}</span></div>
    <div class="r-meta"><span>ORDER #${esc(S.label.toUpperCase())}</span><span>${date}</span></div>
    <div class="r-cut"></div>
    ${row('MESSAGES', fmt(S.total))}${row('ACTIVE DAYS', fmt(S.days))}${row('PER DAY', fmt(S.perDay))}
    <div class="r-cut"></div>
    ${people}${more}
    <div class="r-cut"></div>
    ${row('PEAK HOUR', hourName(S.peak))}
    ${row('BIGGEST DAY', dayName(S.bigDay.k, !S.yearMode))}
    ${S.emo.length ? row('EMOJI OF THE YEAR', S.emo[0][0]) : ''}
    ${S.fast ? row('FASTEST REPLY', `${nm(S.fast)} ${replyTime(S, S.fast.avg)}`) : ''}
    ${S.ghost ? row('THE LEGEND', nm(S.ghost)) : ''}
    ${S.phrase ? row('CATCHPHRASE', `"${S.phrase[0].slice(0, 16)}"`) : ''}
    <div class="r-cut"></div>
    <div class="r-row r-total"><span>TOTAL</span><i></i><span>${fmt(S.total)} MSGS</span></div>
    ${row('PAID IN', 'BRAIN CELLS')}
    <div class="c-sp"></div>
    <div class="r-thanks">THANK YOU FOR CHATTING</div>
    <div class="r-bar">${bars}</div>
    <div class="r-host">${esc(host)}${SITE.instagram ? ` · TAG @${esc(SITE.instagram).toUpperCase()}` : ''}</div>
  </div>`;
  return { key: 'receipt', bg: '#fbf8f0', fg: '#1b1a17', html };
}

// Nutrition facts label for the group.
export function buildLabel(S, { group = 'Our group', blur = false, host = 'ChatAwards.lol' } = {}) {
  if (!S || !S.total) return null;
  const nm = p => p ? (blur ? [...p.d][0] + '•••' : p.d) : '';
  const pct = n => Math.round(n / S.total * 100) + '%';
  const night = S.hours.slice(0, 5).reduce((a, b) => a + b, 0);
  const media = S.people.reduce((a, p) => a + p.media, 0);
  const del = S.people.reduce((a, p) => a + p.del, 0);
  const line = (a, b, cls = '') => `<div class="n-row ${cls}"><span>${a}</span><b>${esc(b)}</b></div>`;
  const people = S.people.slice(0, 4).map(p => line(`<i>${esc(nm(p))}</i>`, pct(p.c), 'sub')).join('');
  const html = `<div class="card label" style="background:#ffffff;color:#111111">
    <div class="n-box">
      <div class="n-title">${S.people.length > 2 ? 'Group Chat Facts' : 'Chat Facts'}</div>
      <div class="n-group">${esc(group)}</div>
      <div class="n-sm">${S.people.length > 2 ? `${S.people.length} members per group` : '2 people per chat'}</div>
      <div class="n-row n-serv"><span>Serving size</span><b>1 year (${esc(S.label)})</b></div>
      <div class="n-rule xl"></div>
      <div class="n-sm b">Amount per day</div>
      <div class="n-row n-cal"><span>Messages</span><b>${fmt(S.perDay)}</b></div>
      <div class="n-rule l"></div>
      <div class="n-dv">Share of chat*</div>
      ${line('<b>Total talking</b>', fmt(S.total) + ' msgs')}
      ${people}
      ${line('<b>Late-night messages</b>', pct(night))}
      ${line('<b>Photos and forwards</b>', pct(media))}
      ${S.mediaKing ? line(`<i>Mostly ${esc(nm(S.mediaKing))}</i>`, fmt(S.mediaKing.media), 'sub') : ''}
      ${line('<b>Deleted messages</b>', fmt(del))}
      ${line('<b>Average reply</b>', S.fast ? replyTime(S, S.people.filter(p => p.avg != null).reduce((a, p, _, arr) => a + p.avg / arr.length, 0)) : 'n/a')}
      ${S.emo.length ? line('<b>Emoji</b>', `${S.emo[0][0]} ×${fmt(S.emo[0][1])}`) : ''}
      <div class="n-rule l"></div>
      <div class="n-note">* Share of all messages. The chat is not a balanced diet.</div>
      <div class="n-ing"><b>Ingredients:</b> ${S.words.slice(0, 6).map(w => esc(w[0])).join(', ') || 'small talk'}, chaos.</div>
    </div>
    <div class="c-sp"></div>
    ${foot(host).replace('c-foot', 'c-foot n-foot')}
  </div>`;
  return { key: 'label', bg: '#ffffff', fg: '#111111', html };
}

/* ---------- people: your card and player cards ---------- */
const shell = (bg, fg, group, label, host, body, cls = '') =>
  `<div class="card ${cls}" style="background:${bg};color:${fg}"><div class="c-top"><span>${esc(group)}</span><span>${esc(label)}</span></div>${body}${foot(host)}</div>`;
const nameOf = (p, blur) => p ? (blur ? [...p.d][0] + '•••' : p.d) : '';

// What each role is known for, in one line.
function move(S, p) {
  switch (p.role) {
    case 'talker': return `${fmt(p.c)} messages. Never once left on read.`;
    case 'ghost': return `${fmt(p.c)} message${p.c === 1 ? '' : 's'} all ${S.yearMode ? 'year' : 'chat'}. A rare sighting.`;
    case 'owl': return `${Math.round(p.night / Math.max(1, p.c) * 100)}% of messages after midnight.`;
    case 'fast': return `Replies in ${replyTime(S, p.avg)}, on average.`;
    case 'starter': return `Woke the chat up ${fmt(p.start)} times.`;
    case 'media': return `${fmt(p.media)} photos, videos and stickers.`;
    case 'deleter': return `${fmt(p.del)} messages rewritten before sending.`;
    case 'hype': return `${fmt(p.lol)} messages that were just laughing.`;
    case 'essay': return `Average message: ${Math.round(p.len)} characters.`;
    case 'planner': return `${fmt(p.plan)} plans set in motion.`;
    case 'detective': return `${fmt(p.q)} questions asked.`;
    case 'artist': return `${fmt(p.emoN)} emoji sent. Favourite: ${p.sig}`;
    case 'lurker': return `Reads everything. Picked ${fmt(p.c)} moments to speak.`;
    default: return `Most active at ${hourName(p.hr)}.`;
  }
}
const RARITY = [[90, 'LEGENDARY', '#ffd23f'], [80, 'EPIC', '#c77dff'], [70, 'RARE', '#4cc9f0'], [0, 'COMMON', '#d9d2bf']];
const rarity = ovr => RARITY.find(r => ovr >= r[0]);

// "Your year" card, added to the stories when you pick your name.
function personal(S, p, { group, blur, host }) {
  const R = ROLES[p.role], n = nameOf(p, blur), title = R.t;
  const tiles = [
    ['Messages', `#${p.rank} of ${S.people.length}`, fmt(p.c)],
    ['Peak hour', hourName(p.hr), ''],
    ['Your emoji', p.sig || 'None', ''],
    ['Chat buddy', p.bestie ? nameOf(p.bestie, blur) : 'None', 'replies to them most'],
  ];
  const html = shell(R.bg, R.fg, group, S.label, host, `<div class="c-k">${esc(n)}, you were</div><div class="c-big" style="font-size:${bigSize(title, 46)}px">${esc(title)}</div><div class="c-crown">${esc(R.s)}</div><div class="c-line">In the movie of this chat: <b>${esc(R.m)}</b></div>
    <div class="c-masc">${mascot(p.role, 160)}</div>
    <div class="c-tiles" style="border-color:${R.fg}">${tiles.map(([k, v, sub]) => `<div><small>${k}</small><b>${esc(v)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</div>`).join('')}</div>
    <div class="c-roast">${esc(roast(S, group, p.role, n))} <span style="opacity:.85">Superpower: ${esc(PRAISE[p.role])}</span></div>`);
  return { key: 'you', bg: R.bg, fg: R.fg, html };
}

// One trading card per member. Your card first if you picked your name.
export function buildPlayers(S, { group = 'Our group', blur = false, host = 'ChatAwards.lol', me = '' } = {}) {
  if (!S || !S.total) return [];
  let list = S.people.slice(0, 12);
  const mine = me && S.people.find(p => p.n === me);
  if (mine) list = [mine, ...list.filter(p => p !== mine)].slice(0, 12);
  return list.map(p => {
    const R = ROLES[p.role], [, rname, rcol] = rarity(p.ovr), n = nameOf(p, blur);
    const facts = [['MSGS', fmt(p.c)], ['PEAK', hourName(p.hr)], ['EMOJI', p.sig || 'NONE']];
    const html = shell('#16130d', '#ffffff', group, S.label, host, `
      <div class="pc" style="border-color:${rcol};background:${R.bg};color:${R.fg}">
        <div class="pc-head"><div class="pc-ovr"><b data-count="${p.ovr}">${p.ovr}</b><small>OVR</small></div><div class="pc-rar" style="background:${rcol}">${rname}</div></div>
        <div class="pc-art">${mascot(p.role, 120)}</div>
        <div class="pc-name" ${named(n, 30, { width: mine === p ? 230 : 290, spacing: -.02, min: 18 })}${mine === p ? ' <i>(you)</i>' : ''}</div>
        <div class="pc-role">${esc(R.t.toUpperCase())}</div>
        <div class="pc-crown">${esc(R.s)}</div><div class="pc-trope">plays ${esc(R.m)}</div>
        <div class="pc-stats" style="border-color:${R.fg}">${p.stats.map(([k, v]) => `<div><b>${v}</b><span>${k}</span></div>`).join('')}</div>
        <div class="pc-move"><small>Special move</small>${esc(move(S, p))}</div>
        <div class="pc-quote">“${esc(roast(S, group, p.role, n))}”</div>
        <div class="pc-move"><small>Superpower</small>${esc(PRAISE[p.role])}</div>
        <div class="pc-facts">${facts.map(([k, v]) => `<span><small>${k}</small>${esc(v)}</span>`).join('')}</div>
      </div>`, 'pcard');
    return { key: `player-${p.rank}`, bg: '#16130d', fg: '#ffffff', html };
  });
}

/* ---------- report card style ---------- */
const GRADES = ['A+', 'A', 'B+', 'B', 'C+', 'C']; // everyone passes
export function buildReport(S, { group = 'Our group', blur = false, host = 'ChatAwards.lol', me = '' } = {}) {
  if (!S || !S.total) return null;
  const kids = S.people.slice(0, 7);
  const subjects = [
    ['Talking', p => p.c],
    ['Replies', p => p.avg == null ? null : -p.avg],
    ['Night', p => p.night / Math.max(1, p.c)],
    ['Memes', p => p.media / Math.max(1, p.c)],
    ['Laughs', p => p.lol / Math.max(1, p.tc)],
  ];
  const grade = (f, p) => {
    const v = f(p);
    if (v == null) return '–';
    const vals = kids.map(f).filter(x => x != null);
    if (vals.length < 2) return 'A';
    const better = vals.filter(x => x > v).length;
    return GRADES[Math.min(5, Math.floor(better / (vals.length - 1) * 5.99))];
  };
  const gcol = g => g === 'A+' ? '#1b7a3a' : '#1f2a44';
  const rows = kids.map(p => `<div class="rp-r${p.n === me ? ' me' : ''}"><span>${esc(nameOf(p, blur))}</span>${subjects.map(([, f]) => { const g = grade(f, p); return `<b style="color:${gcol(g)}">${g}</b>`; }).join('')}</div>`).join('');
  const t = nameOf(S.talker, blur), gh = S.ghost && nameOf(S.ghost, blur), ow = S.owl && nameOf(S.owl, blur);
  const rem = [
    S.hi ? `${t}, class mein bolna band karo. (Mat karo, maza aata hai.)` : `${t} talks a lot in class. Class is better for it.`,
    gh && (S.hi ? `${gh}, class aaya karo. Miss karte hain.` : `${gh}: quiet, but top marks in reading.`),
    ow && ow !== t && `${ow}, 3 AM is not study time.`,
    S.deleter && `${nameOf(S.deleter, blur)}: neat work, lots of erasing.`,
    S.perDay > 15 ? 'Very loud class. Lovely, though.' : 'Quiet class. Suspiciously well behaved.',
  ].filter(Boolean).slice(0, 3);
  const nextYear = S.yearMode ? S.year + 1 : null;
  const html = `<div class="card report" style="background:#fdfbf3;color:#1f2a44">
    <div class="rp-head"><div class="rp-crest"><svg width="40" height="40" viewBox="0 0 64 64" aria-hidden="true"><path d="M32 4L58 14V32C58 46 46 56 32 60C18 56 6 46 6 32V14Z" fill="#1f2a44"/><path d="M22 30a10 10 0 1 0 20 0v-2H33" fill="none" stroke="#ffd23f" stroke-width="5" stroke-linecap="round"/></svg></div>
      <div><b>ACADEMY OF GROUP CHATS</b><span>Annual progress report · ${esc(S.label)}</span></div></div>
    <div class="rp-meta"><span>Class: <b>${esc(group)}</b></span><span>Attendance: <b>${fmt(S.days)} days</b></span></div>
    <div class="rp-t"><div class="rp-r rp-h"><span>Student</span>${subjects.map(([n]) => `<b>${n}</b>`).join('')}</div>${rows}</div>
    ${S.people.length > kids.length ? `<div class="rp-more">+${S.people.length - kids.length} more students, quietly present</div>` : ''}
    <div class="rp-rem"><small>Class teacher's remarks</small>${rem.map(r => `<p>${esc(r)}</p>`).join('')}</div>
    <div class="c-sp"></div>
    <div class="rp-bot"><div class="rp-stamp">${nextYear ? `PROMOTED<br>TO ${nextYear}` : 'ALL<br>PASSED'}</div><div class="rp-sign"><i>G. Chat</i><small>Principal</small></div></div>
    ${foot(host)}
  </div>`;
  return { key: 'report', bg: '#fdfbf3', fg: '#1f2a44', html };
}

/* ---------- movie poster style ---------- */
export function buildPoster(S, { group = 'Our group', blur = false, host = 'ChatAwards.lol', me = '' } = {}) {
  if (!S || !S.total) return null;
  const cast = S.people.slice(0, 8);
  const mine = me && S.people.find(p => p.n === me);
  if (mine && !cast.includes(mine)) cast[cast.length - 1] = mine;
  const [a, b, c] = cast;
  const subs = [`THE ${S.label.toUpperCase()} SAGA`, "THE DIRECTOR'S CUT", 'UNSCRIPTED', 'THE EXTENDED EDITION', 'BASED ON TRUE EVENTS'];
  const sub = subs[hash(group + 'poster') % subs.length];
  const title = group.replace(/\s*\p{Extended_Pictographic}\uFE0F?/gu, '').trim() || group;
  const PAL = [['#0d0b07', '#2340ff', '#ffe14d'], ['#1a0b05', '#ff4a1c', '#fff3c4'], ['#10163a', '#c77dff', '#ffd23f'], ['#06201c', '#00c2d1', '#c6f432'], ['#2a0718', '#ff6fb5', '#ffe14d']];
  const [pbg, spot, tcol] = PAL[hash(group + 'pal') % PAL.length];
  const billing = cast.map(p => `<b>${esc(nameOf(p, blur))}</b> as ${esc(ROLES[p.role].m)}`).join(' · ');
  const html = `<div class="card poster" style="background:${pbg};color:#fff3c4">
    <div class="pt-top">A CHAT AWARDS ORIGINAL · ${fmt(S.people.length)} PEOPLE · ${fmt(S.total)} MESSAGES</div>
    <div class="pt-stage"><div class="pt-spot" style="background:${spot}"></div>
      ${b ? `<div class="pt-m l">${mascot(b.role, 92)}</div>` : ''}${c ? `<div class="pt-m r">${mascot(c.role, 92)}</div>` : ''}<div class="pt-m c">${mascot(a.role, 140)}</div></div>
    <div class="pt-tag">“${esc(S.persona.replace(/\.$/, ''))}.”</div>
    <div class="pt-title" style="font-size:${Math.min(50, bigSize(title, 50))}px;color:${tcol}">${esc(title)}</div>
    <div class="pt-sub">${esc(sub)}</div>
    <div class="c-sp"></div>
    <div class="pt-bill">STARRING ${billing}</div>
    <div class="pt-row"><div class="pt-rate"><b>R</b><span>Rated R<br>for Roasting</span></div><div class="pt-now">IN GROUP CHATS<br>EVERYWHERE</div></div>
    ${foot(host)}
  </div>`;
  return { key: 'poster', bg: pbg, fg: '#fff3c4', html };
}

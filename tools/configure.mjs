// Points the site at your domain, contact address and links, everywhere they appear.
// Usage:
//   npm run configure -- --url https://your-domain.com --contact hello@your-domain.com --display YourDomain.com
//   npm run configure -- --github https://github.com/you/chatawards
//   npm run configure -- --brand-instagram chatawards.lol      (the site's own Instagram handle)
//   npm run configure -- --brand-youtube https://www.youtube.com/@handle   (the site's own YouTube channel)
//   npm run configure -- --author-photo /img/you.webp          (a small square photo by your name; '' for none)
// Every option is saved in site.config.json; run with no options to re-apply it.
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const cfgPath = root + 'site.config.json';
const cfg = JSON.parse(await readFile(cfgPath, 'utf8'));
const args = process.argv.slice(2);
const arg = k => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : null; };
const url = (arg('url') || cfg.url).replace(/\/+$/, '');
const contact = arg('contact') || cfg.contact;
if (!/^https:\/\/[^/]+$/.test(url)) { console.error('Give the site address like https://example.com (no path).'); process.exit(1); }
const github = arg('github') ?? cfg.github ?? '';
const brandInstagram = (arg('brand-instagram') ?? cfg.brandInstagram ?? '').replace(/^@/, '');
const brandYoutube = arg('brand-youtube') ?? cfg.brandYoutube ?? '';
const author = arg('author') || cfg.author || '';
const authorPhoto = arg('author-photo') ?? cfg.authorPhoto ?? ''; // a small square photo, shown as a circle next to the name
const display = arg('display') || cfg.display || '';
const authorLinks = { ...cfg.authorLinks };
for (const k of ['instagram', 'linkedin', 'x']) if (arg('author-' + k) != null) authorLinks[k] = arg('author-' + k);
const oldHost = new URL(cfg.url).host, newHost = new URL(url).host;

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const NAMES = { instagram: 'Instagram', linkedin: 'LinkedIn', x: 'X' };
const link = (href, text, rel = 'me noopener') => `<a href="${esc(href)}" target="_blank" rel="${rel}">${esc(text)}</a>`;
// The author's own links sit right after the name, so it is clear they are his.
// GitHub is the project's repository rather than a profile, so it is not rel="me".
const mine = [
  ...Object.entries(authorLinks).filter(([, v]) => v).map(([k, v]) => link(v, NAMES[k] || k)),
  ...(github ? [link(github, 'GitHub', 'noopener')] : []),
];
// Separators are real text, so the links read correctly even before the stylesheet loads.
const sep = t => `<span aria-hidden="true">${t}</span>`;
const social = mine.length ? `<span class="me"> ${sep('(')}${mine.join(sep(' | '))}${sep(')')}</span>` : '';
// The site's own Instagram: a clear call to follow, plus the ask for people posting their cards.
const ig = brandInstagram ? `https://www.instagram.com/${esc(brandInstagram)}` : '';
// YouTube is a quiet text link under it: Instagram is where people tag us and where the ads and reels point.
const yt = brandYoutube ? `<p class="small">Videos on <a href="${esc(brandYoutube)}" target="_blank" rel="noopener">YouTube</a></p>` : '';
// Contact sits on the tag line's row at the right edge, under Privacy and Terms. The envelope is an inline SVG, so no request.
const mail = `<p class="contact"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>Contact: <a href="mailto:${esc(contact)}">${esc(contact)}</a></p>`;
const brand = brandInstagram
  ? `<a class="btn sm" href="${ig}" target="_blank" rel="noopener">Follow @${esc(brandInstagram)} on Instagram</a><div class="reach"><p class="tag">Posting your cards or video? Tag <a href="${ig}" target="_blank" rel="noopener">@${esc(brandInstagram)}</a></p>${mail}</div>${yt}`
  : '<!-- TODO: the site\'s own Instagram. Set it with: npm run configure -- --brand-instagram handle -->';
// User first (the group is the star), and "built" so the author is clearly the builder.
// Open source: the strongest privacy proof there is, so say it where people finish reading.
const source = github
  ? `<p class="small"><b>Open source.</b> Nothing you add here is uploaded, and anyone can <a href="${esc(github)}" target="_blank" rel="noopener">read every line of the code</a>.</p>`
  : '';
// A face next to the name: a real person stands behind the site. Served from the site itself, like everything else.
const pic = author && authorPhoto ? `<img class="author-pic" src="${esc(authorPhoto)}" width="56" height="56" alt="" decoding="async">` : '';
const byline = `<span class="star">Starring your group.</span> ${pic}<span class="built">Built with ❤️${author ? ` by <b>${esc(author)}</b>` : ''}</span>`;

const files = ['public/index.html', 'public/privacy.html', 'public/terms.html', 'public/404.html', 'public/robots.txt', 'public/sitemap.xml', 'public/js/config.js'];
for (const f of files) {
  let s = await readFile(root + f, 'utf8');
  s = s.split(cfg.url).join(url).split(cfg.contact).join(contact).split(`host: '${oldHost}'`).join(`host: '${newHost}'`);
  s = s.replace(/<!-- social:start -->[\s\S]*?<!-- social:end -->/g, `<!-- social:start -->${social}<!-- social:end -->`);
  s = s.replace(/<!-- source:start -->[\s\S]*?<!-- source:end -->/g, `<!-- source:start -->${source}<!-- source:end -->`);
  s = s.replace(/<!-- brand:start -->[\s\S]*?<!-- brand:end -->/g, `<!-- brand:start -->${brand}<!-- brand:end -->`);
  s = s.replace(/(<p class="byline">)[\s\S]*?(<!-- social:start -->)/g, `$1${byline}$2`);
  s = s.replace(/instagram: '[^']*'/, `instagram: '${brandInstagram}'`);
  if (display) s = s.replace(/display: '[^']*'/, `display: '${display}'`);
  await writeFile(root + f, s);
}
await writeFile(cfgPath, JSON.stringify({ url, contact, display, author, authorPhoto, authorLinks, github, brandInstagram, brandYoutube }, null, 2) + '\n');
const todo = [!github && 'GitHub link', !brandInstagram && "the site's Instagram handle"].filter(Boolean);
console.log(`Site now points at ${url} (contact ${contact}).${todo.length ? ' Still to do: ' + todo.join(', ') + '.' : ''} Run "npm run assets" so the cards show the new address.`);

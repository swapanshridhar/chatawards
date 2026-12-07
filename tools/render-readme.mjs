// Retakes the three phone screenshots at the top of the README (docs/media/phone-*.png):
// the landing page, the export steps and the cards, on a 390px-wide phone at 2x, India region.
// Usage: node tools/render-readme.mjs   (after changing the page or the cards)
import { createRequire } from 'node:module';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { serve } from './serve.mjs';
import { makeChat, GROUPS } from '../public/js/sample.js';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const OUT = fileURLToPath(new URL('../docs/media/', import.meta.url));
await mkdir(OUT, { recursive: true });

// The sample group as a WhatsApp export, like a visitor would choose it.
const mod = { exports: {} };
new Function('module', 'exports', await readFile(new URL('../public/vendor/fflate-0.8.2.min.js', import.meta.url), 'utf8'))(mod, mod.exports);
const { zipSync, strToU8 } = mod.exports;
const zip = `${tmpdir()}/WhatsApp Chat - Hostel 4B.zip`;
await writeFile(zip, zipSync({ '_chat.txt': strToU8(makeChat(GROUPS.hostel, new Date().getFullYear())) }));

const server = await serve(0);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 664 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, timezoneId: 'Asia/Kolkata' });
await page.goto(`http://localhost:${server.address().port}/?region=in`);
await page.evaluate(() => document.fonts.ready);
// Puts an element a set distance below the top, under the sticky header.
const place = (sel, y) => page.evaluate(([s, y]) => { const e = document.querySelector(s); scrollTo({ top: e.getBoundingClientRect().top + scrollY - y, behavior: 'instant' }); }, [sel, y]);
const shot = async name => { await page.waitForTimeout(500); await page.screenshot({ path: OUT + name }); };

// The hero down to the privacy promise, which is the reason to trust the site.
await page.evaluate(() => { const b = document.querySelector('.promise').getBoundingClientRect(); scrollTo({ top: Math.max(0, b.bottom + scrollY + 24 - innerHeight), behavior: 'instant' }); });
await shot('phone-1-landing.png');
await place('#step1', 230); await shot('phone-2-export.png');
await page.setInputFiles('#file', zip);
await page.waitForFunction(() => !document.getElementById('step3').classList.contains('locked'), null, { timeout: 20000 });
await page.click('#step3done');
// A whole card, footer and all.
await place('#scroller', 84); await shot('phone-3-cards.png');

await browser.close(); server.close();
console.log('Saved docs/media/phone-1-landing.png, phone-2-export.png and phone-3-cards.png.');

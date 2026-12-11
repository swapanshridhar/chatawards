# Chat Awards (ChatAwards.lol): handoff notes for Claude Code

WhatsApp group chat awards website (started as "Groupie", a Wrapped-style idea). A static site, no build step, no backend, no AI model: everything runs in the visitor's browser. Owner: Swapan Shridhar.

## Status (December 6, 2026)
- Built and tested: 13 story cards, your own card, player cards, movie poster, report card, receipt, nutrition label, MP4 video export with generated music (`public/js/music.js`, made in the browser, no audio files), Android share target, offline support, footer credit.
- `npm test` passes 20 unit tests; `npm run e2e` passes 88 browser checks (including the video's music track). Nothing has been tried on a real iPhone or Android phone yet.
- Live on Cloudflare Pages (project `chatawards`) since 2026-12-06. Deploy with `npm run deploy`, using a gitignored `.env` with CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID.
- In git under the owner's name with a GitHub no-reply email. This repo is meant to be public: business plans, marketing and accounts stay out of it (`private/` and `marketing/` are gitignored; see `private/NOTES.md` on the owner's machine). Don't commit or push unless asked.

## Name and domain: decided
- Name: **Chat Awards**. Written as **ChatAwards.lol** wherever people read it (cards, videos, posters), lowercase in links and settings.
- Domain: chatawards.lol. Instagram: @chatawards.lol. Domain and account to-dos: `private/NOTES.md` (gitignored, never commit it).
- The old working name "Groupie" has been replaced everywhere.

## Next steps, in order
1. Point chatawards.lol at the Cloudflare Pages project (README has the steps).
2. The owner tests on real phones with 3 to 5 real groups. Fix anything broken or unfunny.
3. Set GitHub with `npm run configure -- --github URL` (TODO in the footer). The brand Instagram @chatawards.lol is already set.
4. Festival matching (agreed, not built): find the country from the device time zone (e.g. Asia/Kolkata) and +country-code numbers, never from names. Match the biggest day and spikes against a built-in calendar of festivals and holidays (Diwali, Holi, Eid, Christmas, New Year's Eve, Independence Day) within ±1 day. Check every lunar date before adding it. No news events.
5. Launch: the plan and marketing files are private (`marketing/`, gitignored). Wrapped season ends around January 10, so speed matters more than polish.

## Owner's preferences
- Tone: playful roast that always lifts members up. "Tease the habit, crown the person." No disgracing anyone. Report card grades go down to C at worst. Hinglish lines only in Hinglish chats.
- No real movie, game or superhero characters or logos. Use our own mascots and generic movie tropes.
- Wants a world-class, sticker-sheet design. Minimal friction, privacy first.
- Hosting: Cloudflare Pages (`public/` folder, no build command).
- Footer: "Made with ❤️ by Swapan Shridhar" with Instagram https://www.instagram.com/by.swapan and LinkedIn https://www.linkedin.com/in/shridharswapan (all in site.config.json).

## Rules for the code
- Cards are 360x640 HTML rendered by html2canvas: use hex colours and px sizes only in card styles. Don't add a global `img{display:block}` (it shifts text in exported images).
- Every content change: run `npm run release` (bumps the service worker version and checks the offline file list). If you add a file to `sw.js` SHELL, it must exist, or the offline install fails.
- Strict CSP (`connect-src 'self'`) in `public/_headers` and the `<meta>` tag: never add outside requests. That is the privacy promise.
- Usage counter: `functions/api/count.js` keeps anonymous daily totals in D1 (binding `COUNTS`, table `usage`) of seven words only: `visit`, `open`, `cards`, `video`, `video_saved`, `sample` (Watch a sample, or a globe pin's Watch their awards, tapped) and `leave` (a button out of Instagram's or Facebook's browser tapped; both once per page load), by country and two coarse labels the page works out on the device: kind of phone (`DEVICES`: android, iphone, laptop, other) and browser (`BROWSERS`: chrome, safari, samsung, firefox, instagram, facebook, other). The app sends them with `track()` in `app.js` as one line, e.g. `open android chrome` (never the user-agent string; nothing done with the sample counts; `visit` once per page load). The older `counts` table (before the labels) stays and reads as `unknown`. Never add another event, label or any field about the chat, the people or the device without the owner agreeing and the privacy page changing too. Owner totals, also by phone and browser: `functions/api/stats.js`, behind the `STATS_KEY` secret.
- Roast lines live in `public/js/roasts.js`, roles and mascots in `public/js/mascots.js`. Slang lines (`YOUNG`) only show when the chat itself uses slang; keep every other line plain English that 40+ readers know.
- Jokes match the group: `S.young` (slang) adds `YOUNG` lines, `S.grown` (good mornings, blessings, "noted") adds `GROWN` lines, otherwise plain lines for all ages. Hinglish (`S.hi`) adds the `…H` lines.
- Videos open with a title screen (`titleFrame` in `video.js`) so a forwarded video makes sense to strangers.
- Regions: `public/js/region.js` picks one of 7 regions from the device time zone (no network, no permission; `?region=us` to test). Example images live in `img/showcase/<region>/`, sample groups come from `groupsFor(region)` in `sample.js`. Group by region, never by religion. Adding a region: names and phrases in `REGIONS`, time zones in `region.js`, id in `REGION_IDS` (render-assets), then `npm run assets`.
- Tests for regions and age styles: `tests/regions.test.mjs` (time zones, names, no Hinglish or Indian names outside South Asia, slang vs grown-up jokes) and the "regions" part of `tests/e2e.mjs` (each region opened with a real time zone).
- Link previews: `functions/_middleware.js` (Cloudflare Pages edge script, home page only via `public/_routes.json`) points og:image at `img/og/<region>.png` using the visitor's country (`regionOfCountry` in `region.js`). Keep the country list in line with the time-zone rules; a test checks they agree. Free plan: 100k runs/day.
- Globe (`#globe` on the home page): 35 pins of made-up groups, five per region, in `public/js/places.js` (place, sample group, card shown). Each reuses its region's sample group with its own seed; the visitor's region keeps the hero sample's chat and faces them first. Drawn by `public/js/globe.js` on a canvas from `globe-points.js` + `globe-land.js` (made once by `tools/make-globe-land.mjs` from world-atlas land-50m; no map service). It must never look like real usage: no counts, and the "Made-up group" wording stays. Watch their awards borrows the player and puts your own cards back on close. Tests: `tests/globe.test.mjs` (pins at least 5° apart) and the globe part of `tests/e2e.mjs`.
- Names on cards stay on one line: `fitName()` in `cards.js` shrinks them, then uses the first name, then cuts with "…".
- After changing cards: `npm run assets` re-renders example images and marketing stories.
- Tests: `npm test`, then `npm run e2e` (needs Playwright with Chromium, and ffprobe for the video check), then `npm run journeys` (the whole workflow and every button on laptop Chrome, Firefox and Safari/WebKit, an Android phone and an iPhone; `npm run journeys -- firefox` runs one).

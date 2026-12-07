<p align="center">
  <img src="public/img/icon-192.png" alt="The Chat Awards logo: a trophy inside a speech bubble, on yellow" width="88">
</p>

<h1 align="center">Chat Awards</h1>

<p align="center"><b>Your group chat's awards. Everyone wins something.</b></p>

<p align="center">
  <a href="https://chatawards.lol"><b>Try it free at chatawards.lol</b></a><br>
  Nothing to install, no sign-up, and your chat never leaves your phone.
</p>

<p align="center">
  <img src="docs/media/phone-1-landing.png" width="31%" alt="The Chat Awards home page on a phone: Your group chat's 2026 awards, with Make your cards and Watch a sample">
  <img src="docs/media/phone-2-export.png" width="31%" alt="Step 1 on an iPhone: four short steps to export a chat from WhatsApp">
  <img src="docs/media/phone-3-cards.png" width="31%" alt="A group's cards after the upload: card styles to pick from, and the first story card, 6,150 messages in 2026">
</p>

<p align="center">
  <img src="public/img/showcase/in/hostel-talker.webp" width="23%" alt="The Heartbeat card: who sent the most messages, with everyone's share">
  <img src="public/img/showcase/in/family-ghost.webp" width="23%" alt="The Legend card: a crowned mascot for the quietest member, whose rare messages count most">
  <img src="public/img/showcase/in/hostel-player-1.webp" width="23%" alt="A player card: a rated trading card with six stats, a special move and a superpower">
  <img src="public/img/showcase/in/football-awards.webp" width="23%" alt="The awards card: every award with its icon and winner">
</p>

<p align="center"><sub>Every screen and card here shows a made-up group. No real chat is ever shown.</sub></p>

Drop in a WhatsApp chat export and get roast-ready cards: story cards (the Heartbeat, the Legend, peak hour, reply speed, "most likely to" and more), a trading-style player card for every member, your own card, and the whole year as a movie poster, report card, receipt or nutrition label. Any set saves as a vertical MP4 for Reels, Shorts and Status.

**Tone:** tease the habit, crown the person. Every role has a roast line and a superpower, report cards only go down to C, and Hinglish lines appear only in chats that are written in Hinglish.

Everything runs in the browser. There is no backend, no database, no AI model and no account. The chat never leaves the person's device, and the site's security policy makes that enforceable: the page cannot connect to any other address.

Prefer to run your own copy? It is a static site with no build step: see [Run it locally](#run-it-locally) and [Deploy to Cloudflare Pages](#deploy-to-cloudflare-pages).

## What's in the box

```
public/              the whole website, deploy this folder as is
  index.html         landing page and app
  privacy.html, terms.html, 404.html
  css/site.css       all styles, including the card designs
  js/
    app.js           page logic: viewer, story player, upload, sharing
    parser.js        WhatsApp export parser (iPhone, Android, any locale)
    analyze.js       stats: talker, ghost, reply speed, streaks, personality, each member's role and rating
    cards.js         story cards, your card, player cards, movie poster, report card, receipt, nutrition label
    roasts.js        all the roast lines, superpowers and "most likely to" lines (edit these freely)
    mascots.js       the SVG characters, one per role, and each role's colours and movie trope
    exporter.js      zip reading, card-to-image, share and download
    video.js         cards to MP4: WebCodecs H.264 + mp4-muxer, with a MediaRecorder fallback
    sample.js        made-up sample chats for the demo and marketing
    config.js        site name and address (set by npm run configure)
  vendor/            html2canvas, fflate, qrcode-generator, mp4-muxer (pinned, self-hosted)
  fonts/             Unbounded, Figtree, Space Mono, Caveat (self-hosted, OFL)
  img/               logo, favicons, app icons, og.png and og/<region>.png (link previews), showcase/<region>/*.webp (example cards, one set per region)
  sw.js              offline support and the Android share target
  manifest.webmanifest, _headers, robots.txt, sitemap.xml
tools/               dev server, asset renderer, configure and release scripts
docs/media/          the screenshots in this README
tests/               unit tests (parser, stats, cards) and a browser end-to-end test
marketing/           your own launch material (gitignored): npm run assets, carousels and reels write here
site.config.json     your domain and contact address
```

## Run it locally

Needs Node 20 or later.

```bash
npm run dev        # http://localhost:8080, with the same security headers as production
npm test           # unit tests
npm i -D playwright && npx playwright install chromium
npm run e2e        # full browser test: upload, story player, saving, offline, share target
```

## Launch checklist

1. **Domain:** buy one and add it to Cloudflare (free plan). Keep account details and renewal dates outside the repo, for example in `private/` (gitignored).
2. **Point the site at it:**
   ```bash
   npm run configure -- --url https://your-domain.com --contact hello@your-domain.com
   npm run assets     # re-renders og.png, example cards and story images with the new address
   ```
   The footer credits the author with Instagram and LinkedIn, plus a GitHub link. All three are set, along with the brand Instagram (@chatawards.lol). To change any of them:
   ```bash
   npm run configure -- --github https://github.com/you/chatawards
   ```
   Everything is stored in `site.config.json`.
3. **Set up the contact email.** Cloudflare Email Routing can forward `hello@your-domain.com` to your inbox for free.
4. **Deploy to Cloudflare Pages** (see below).
5. **Check the link preview** by pasting the URL into a WhatsApp chat with yourself. It should show the picture for your region (`img/og/<region>.png`, e.g. `in.png` from India).
6. **Test on real phones:** an iPhone with Safari (export, Save to Files, choose) and an Android phone with Chrome (install, then Export chat and pick Chat Awards).

## Deploy to Cloudflare Pages

**Option A, from GitHub (recommended):** push this repo, then in the Cloudflare dashboard go to Workers & Pages, Create, Pages, and connect the repo.
- Framework preset: None
- Build command: *(leave empty)*
- Build output directory: `public`

Every push to `main` then deploys automatically. Add your domain under the project's Custom domains.

**Option B, from your machine:**
```bash
npx wrangler login
npm run deploy     # runs tests, bumps the service worker version, uploads public/
```

Before each deploy, run `npm run release` (deploy does it for you). It checks the offline file list and gives the service worker a new version, so returning visitors get the new site.

### Regional link previews (the `functions/` folder)
When someone pastes the link in WhatsApp, the preview picture shows names from their part of the world (Tyler in the US, Santi in Brazil, Ahmed in Dubai). Preview apps don't run the page's scripts, so `functions/_middleware.js` picks the picture at Cloudflare's edge from the visitor's country. Cloudflare Pages finds the `functions/` folder by itself with both deploy options above (it must sit next to `public/`, not inside it).

- It runs only for the home page (`public/_routes.json`), never sees chat data and stores nothing. On any error it sends the page unchanged.
- Free plan: 100,000 runs a day, one per home page visit. Above that, Cloudflare's paid plan ($5 a month) covers 10 million. To switch the feature off, delete the `functions/` folder: the site then always shows `img/og.png`.
- Social sites that fetch previews from their own servers (Facebook, LinkedIn, X) usually get the US picture. WhatsApp and iMessage build the preview on the sender's phone, so they get the sender's region.

### Why Cloudflare Pages
- Free, with unlimited bandwidth. A viral spike costs nothing.
- `_headers` sets the strict security policy that backs the privacy promise. GitHub Pages can't send custom headers; the page's `<meta>` policy still covers most of it there.
- Fast in India, Brazil and Europe, where WhatsApp is biggest.
- Free, cookie-free Web Analytics if you want visit counts (see below).

## Analytics (optional, off by default)

The page has a `track()` stub in `js/app.js` that does nothing. To count visits, turn on Cloudflare Web Analytics for the Pages project. It needs these additions to the policy in `_headers` and in the `<meta>` tag in `index.html`:
`script-src 'self' https://static.cloudflareinsights.com; connect-src 'self' https://cloudflareinsights.com`.
Never send anything from a chat.

## How it works

- **Parsing:** `parser.js` reads both export formats, works out the date order from the data, handles 12- and 24-hour clocks (including the invisible narrow space iPhones put before AM/PM), multi-line messages, media placeholders, deleted and edited messages, and skips system lines.
- **Big zips:** `exporter.js` reads a "with media" zip's directory from the end of the file and pulls out only the chat text. A 2 GB export never gets loaded into memory.
- **Cards:** plain HTML at 360x640, rendered to 1080x1920 PNGs by html2canvas. Card styles use only hex colours and pixel sizes so the renderer reads them exactly.
- **Roles and ratings:** every member gets one role (awards first, then character types from their messages: laughing, long messages, questions, plans, emoji), six stats scored within the group, an overall rating and a rarity.
- **Video:** each card is rendered once, then animated on a canvas (slide-in, slow zoom, story progress bars, branded end frame) and encoded on the device to H.264 MP4 at 720x1280, about 300 KB a second. Browsers without WebCodecs record the canvas with MediaRecorder instead.
- **Sharing:** phones get the native share sheet (WhatsApp, Instagram and others). Desktops download a PNG, a zip of every card, or the video.
- **Android share target:** once installed, Chat Awards appears in WhatsApp's share menu when you export a chat. `sw.js` catches the file and the page opens straight into the cards.
- **Offline:** after the first visit, the whole site works with no connection.

## To do

Roughly in order of how much they matter.

- [ ] **Set up the contact address** `hello@chatawards.lol` with Cloudflare Email Routing (free), so the address already in `site.config.json` actually receives mail.
- [ ] **Test on real phones.** An iPhone (export, Save to Files, pick the file, then Share to get images into Photos) and an Android phone (install, then Export chat and pick Chat Awards). Nothing below the simulator and desktop browsers has been tried yet.
- [ ] **Show a placeholder instead of a phone number.** Members who are not saved as contacts appear in an export as `+91 98xxx xxxxx`, and the cards put that straight onto an image meant to be shared. They should read "Member 3" or similar.
- [ ] **Check the video's audio in every browser.** The encoder prefers AAC and falls back to Opus. Opus inside an MP4 can play silently, or be refused outright, by iPhone Photos, WhatsApp and Instagram.
- [ ] **Run the browser tests in WebKit and Firefox,** not only Chromium, with iPhone and Android device profiles.
- [ ] **Record the export how-to videos** for the iPhone and Android tabs in step 1. Not knowing how to export a chat is the biggest thing standing between someone and their cards.
- [ ] **Audit accessibility:** focus handling in the dialogs, screen-reader labels, and keyboard use in the card viewer.
- [ ] **Decide about analytics.** Cloudflare Web Analytics loads a script from Cloudflare's servers, which contradicts the `connect-src 'self'` promise this project makes. Leave it off unless that can be squared honestly.

## About

Chat Awards was built and shipped by **Swapan Shridhar** ([LinkedIn](https://www.linkedin.com/in/shridharswapan) · [GitHub](https://github.com/swapanshridhar) · [Instagram](https://www.instagram.com/by.swapan)) as a privacy-first consumer product, built and launched inside the few weeks of "Wrapped" season.

Built by Swapan Shridhar, with Claude Code as a coding assistant. He set the direction and made the calls on product, tone and privacy; much of the code was written under his direction.

What is worth a look if you are reading this as engineering rather than as a toy:

- **The privacy claim is enforced, not asserted.** The site is served with `Content-Security-Policy: connect-src 'self'`, so the browser itself refuses any connection to another address. It is checkable from the response headers in seconds, and it is why the whole thing still works in airplane mode.
- **Multi-gigabyte exports never load into memory.** A "with media" export can be several GB. The zip's central directory is read from the end of the file and only the chat text is sliced out.
- **The video is encoded on the device.** H.264 at 720x1280 via WebCodecs, with a MediaRecorder fallback, and a music track generated in the browser rather than shipped as an audio file.
- **The tone is a build constraint.** A unit test reads the visible text of every card in all seven regions and fails the build if any of them shows a word that puts someone down.

No backend, no database, no account, no analytics, no AI model.

## Licence

Code: MIT. Fonts: SIL Open Font License. Vendored libraries keep their own licences (html2canvas MIT, fflate MIT, qrcode-generator MIT, mp4-muxer MIT).

Chat Awards is not affiliated with WhatsApp, Meta or Spotify.

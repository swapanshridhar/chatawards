<p align="center">
  <img src="public/img/icon-192.png" alt="The Chat Awards logo: a trophy inside a speech bubble, on yellow" width="88">
</p>

<h1 align="center">Chat Awards</h1>

<p align="center"><b>Your WhatsApp group's awards. Everyone wins something.</b></p>

<h3 align="center"><a href="https://chatawards.lol">👉 Try it free at chatawards.lol</a></h3>

<p align="center">Runs in your browser, no sign-up, and your chat never leaves your phone.</p>

<p align="center">
  <img src="docs/media/phone-1-landing.png" width="31%" alt="The Chat Awards home page on a phone: Your group chat's 2026 awards, with Make your cards and Watch a sample">
  <img src="docs/media/phone-2-export.png" width="31%" alt="Step 1 on an iPhone: four short steps to export a chat from WhatsApp">
  <img src="docs/media/phone-3-cards.png" width="31%" alt="A group's cards after the upload: card styles to pick from, and the first story card, 6,150 messages in 2026">
</p>

<p align="center">
  <img src="public/img/showcase/in/hostel-talker.webp" width="18.5%" alt="The Heartbeat card from an Indian hostel group: Arjun sent the most messages, with everyone's share">
  <img src="public/img/showcase/us/goa-poster.webp" width="18.5%" alt="The movie poster for a US trip group, Cabo Crew: the year as a film, with every member cast in a role">
  <img src="public/img/showcase/latam/family-ghost.webp" width="18.5%" alt="The Legend card from a Latin American family group: Tío Carlos, the quietest member, whose rare messages count most">
  <img src="public/img/showcase/af/hostel-player-1.webp" width="18.5%" alt="A player card from an African dorm group: Sipho, rated 98, with six stats, a special move and a superpower">
  <img src="public/img/showcase/asia/football-awards.webp" width="18.5%" alt="The awards card from an Asian football group: every award with its icon and winner">
</p>

<p align="center"><sub>Every screen and card here shows a made-up group. Example groups and names change with the visitor's region: India, the US, Europe, Latin America, the Middle East, Africa and the rest of Asia.</sub></p>

Export a group chat from WhatsApp on a phone or a laptop (Windows and Mac), drop the file in, and get roast-ready cards: story cards (the Heartbeat, the Legend, peak hour, reply speed, "most likely to" and more), a trading-style player card for every member, your own card, and the whole year as a movie poster, report card, receipt or nutrition label. Any set saves as a vertical MP4 for Reels, Shorts and Status.

**Tone:** tease the habit, crown the person. Every role has a roast line and a superpower, report cards only go down to C, and Hinglish lines appear only in chats that are written in Hinglish.

Everything runs in the browser. There is no AI model and no account. The chat never leaves the person's device, and the site's security policy blocks the page from connecting to any other address. The only thing the site keeps is anonymous daily totals of visits, chats opened, card sets saved, and videos made and saved, by country, kind of phone and browser (`functions/api/count.js`): one word per event plus two coarse labels worked out on the device (for example `open android chrome`), with no names, chat content, IP address, browser string, ID or cookie.

## Project layout

```
public/              the whole website (static, no build step)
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
    sample.js        made-up sample chats for the demo and example cards
    config.js        site name and address (set by npm run configure)
  vendor/            html2canvas, fflate, qrcode-generator, mp4-muxer (pinned, self-hosted)
  fonts/             Unbounded, Figtree, Space Mono, Caveat (self-hosted, OFL)
  img/               logo, favicons, app icons, og.png and og/<region>.png (link previews), showcase/<region>/*.webp (example cards, one set per region)
  sw.js              offline support and the Android share target
  manifest.webmanifest, _headers, robots.txt, sitemap.xml
tools/               dev server, asset renderer, configure and release scripts
docs/media/          the screenshots in this README
tests/               unit tests (parser, stats, cards) and a browser end-to-end test
site.config.json     site address, contact address and footer links
functions/           edge scripts: the link-preview picture for the visitor's region, and the
                     anonymous usage counter (api/count.js) with its owner-only totals (api/stats.js)
```

## Run it locally

Needs Node 20 or later.

```bash
npm run dev        # http://localhost:8080, with the same security headers as production
npm test           # unit tests
npm i -D playwright && npx playwright install chromium firefox webkit
npm run e2e        # full browser test: upload, story player, saving, video, offline, share target
npm run journeys   # the whole workflow and every button in five browser and phone setups
```

## Testing

Every change runs three suites before it ships (December 2026 counts):

- **46 unit tests** (`npm test`): the parser on iPhone and Android exports from phones set to many languages (Arabic and Indian digits, localized system notes), the stats, every card in all seven regions, two-person chats, and a tone check that fails the build if any card shows a word that puts someone down.
- **107 browser checks** (`npm run e2e`, Chromium): upload, the story player, every card style, saving and sharing, offline use, the Android share target, and the video. The exported MP4 is checked with ffprobe for H.264 video and an audible music track.
- **269 checks across five setups** (`npm run journeys`): the whole workflow and every button on laptop Chrome, Firefox and Safari (WebKit), an Android phone (Chrome) and an iPhone (WebKit), each with its own screen size and touch input.

The workflow was also walked through by hand on the iPhone 17 Pro Simulator (iOS 26.3, real Mobile Safari): export steps, upload from Files, every card style, Save, Share and video. That run caught an iPhone-only bug where video encoding stalled forever; the site now tests each video format on a few frames before using it.

## How it works

- **Parsing:** `parser.js` reads both export formats, works out the date order from the data, handles 12- and 24-hour clocks (including the invisible narrow space iPhones put before AM/PM), multi-line messages, media placeholders, deleted and edited messages, and skips system lines.
- **Big zips:** `exporter.js` reads a "with media" zip's directory from the end of the file and pulls out only the chat text. A 2 GB export never gets loaded into memory.
- **Cards:** plain HTML at 360x640, rendered to 1080x1920 PNGs by html2canvas. Card styles use only hex colours and pixel sizes so the renderer reads them exactly.
- **Roles and ratings:** every member gets one role (awards first, then character types from their messages: laughing, long messages, questions, plans, emoji), six stats scored within the group, an overall rating and a rarity.
- **Video:** each card is rendered once, then animated on a canvas (slide-in, slow zoom, story progress bars, branded end frame) and encoded on the device to H.264 MP4 at 720x1280, about 300 KB a second. Browsers without WebCodecs record the canvas with MediaRecorder instead.
- **Sharing:** phones get the native share sheet (WhatsApp, Instagram and others). Desktops download a PNG, a zip of every card, or the video.
- **Android share target:** once installed, Chat Awards appears in WhatsApp's share menu when you export a chat. `sw.js` catches the file and the page opens straight into the cards.
- **Offline:** after the first visit, the whole site works with no connection.
- **Regional link previews:** when the link is pasted in WhatsApp, the preview picture shows names from the sender's part of the world. Preview apps don't run the page's scripts, so `functions/_middleware.js` picks the picture at the edge from the visitor's country. It runs only for the home page, never sees chat data and stores nothing.

## About

Chat Awards is built and run by **Swapan Shridhar** ([LinkedIn](https://www.linkedin.com/in/shridharswapan) · [GitHub](https://github.com/swapanshridhar) · [Instagram](https://www.instagram.com/by.swapan)). It launched in December 2026. It was made with Claude Code as a coding assistant, under the author's direction on product, tone and privacy.

Technical notes:

- **The browser enforces the privacy promise.** The site sends `Content-Security-Policy: connect-src 'self'`, so the page can't connect to any other address. Anyone can check this in the response headers.
- **Big exports stay out of memory.** A "with media" export can be several GB. The zip's directory is read from the end of the file, and only the chat text is pulled out.
- **Videos are made on the device.** H.264 at 720x1280 through WebCodecs, with a MediaRecorder fallback, and music generated in the browser instead of an audio file, in four styles (party beat, dhol, arcade, comedy) picked to suit the chat.
- **A test checks the tone.** It reads every card in all seven regions and fails if any card shows a word that puts someone down.

## Licence

Code: MIT. Fonts: SIL Open Font License. Vendored libraries keep their own licences (html2canvas MIT, fflate MIT, qrcode-generator MIT, mp4-muxer MIT).

Chat Awards is not affiliated with WhatsApp or Meta.

# UGC Bot

Drop a product URL in chat, get a 5–10s meme-style UGC video back. Built for the founding
engineer take-home.

## What it does

A chat interface that behaves like a normal assistant for greetings/small talk, and when it
sees a URL in your message, runs a full pipeline: scrape the page → have an LLM write a
creative brief (caption + asset search queries) → pull a real background clip, a real trending
GIF, and a real audio track → composite all four layers into an mp4 with Remotion → drop the
video back into the chat.

Nothing in the final video is AI-generated pixels — it's AI-*organized* real assets, per the brief.

## Pipeline

```
user message
   │
   ├─ no URL ─────────────────────────► Claude (persona reply) ─► chat
   │
   └─ URL ─► scrape page (cheerio)
              │
              ▼
        Claude: creative brief
        { caption, bgQuery, gifQuery, audioVibe, durationSeconds }
              │
        ┌─────┼──────────────┐
        ▼     ▼              ▼
     Pexels  Giphy      local audio bank
   (bg clip) (gif)      (picked by vibe)
        │     │              │
        └─────┴──────┬───────┘
                      ▼
              Remotion render (server-side)
                      │
                      ▼
            mp4 saved to /public/output
                      │
                      ▼
              video URL → chat reply
```

## Setup

```bash
npm install
cp .env.example .env.local
# fill in ANTHROPIC_API_KEY, PEXELS_API_KEY, GIPHY_API_KEY in .env.local
```

You also need audio files — see `public/audio/README.md` for exactly what to grab and from
where (5 short royalty-free tracks, one per mood). The app won't render without them.

```bash
npm run dev
```

Open `http://localhost:3000`. You can also preview/tweak the video composition in isolation:

```bash
npm run remotion:preview
```

## Key technical decisions (and why)

- **Remotion over raw ffmpeg scripting.** It's React-based programmatic video — perfect fit
  for "any JS stack," and gives layering, animation (spring/interpolate), and GIF compositing
  (`@remotion/gif`) for free instead of hand-rolling ffmpeg filter graphs.
- **No "real" trending-audio API.** There isn't a legally licensable one. Faking it with a
  scraped TikTok sound would be both fragile and a real licensing risk, not just a corner cut.
  Instead: a small curated, mood-tagged local audio bank, and the LLM picks the vibe that fits
  the product. Documented as a deliberate tradeoff, not hidden.
- **Giphy search (not just /trending) for the GIF query.** A generic trending feed isn't
  relevant to the product; a targeted reaction-style query (e.g. "mind blown reaction") ranked
  by Giphy's relevance is a better proxy for "a GIF that actually lands the joke" while still
  surfacing currently-popular content.
- **One combined LLM call for the creative brief.** Caption, background query, GIF query, and
  audio vibe all come from a single structured-JSON call instead of four separate calls —
  faster, and keeps the creative direction internally consistent (the caption and the GIF are
  reasoning about the same joke).
- **Stateless API, client holds history.** The chat route takes the full message history per
  request instead of a server-side session store — simplest thing that supports natural
  multi-turn conversation without adding a database for a take-home.

## Cost — designed to never charge you anything

Every service this app touches has a free tier that requires no card on file:
Anthropic (phone-verified trial credit, ~$5, no card), Pexels (free, no card,
no expiry), Giphy (free beta key, no card, no expiry), GitHub (free public
repo). **The rule that makes this airtight: never enter payment details
anywhere.** Without a card on file, none of these services can charge you —
the worst case is a quota/credit running out, which the app already treats
as a graceful chat fallback instead of a crash.

For hosting, that means **Render's free web-service tier**, not Railway —
Railway's free path is a 30-day trial that nudges you toward adding a card
once it expires, while Render's free tier has no expiry, just a 15-minute
idle spin-down and a slow (~30–60s) cold start on the next request. Neither
costs anything, but only one of them stays free indefinitely with zero
follow-up action required.

The real risk on Render's free tier isn't financial, it's RAM: free
instances get 512MB, and Remotion's headless-Chromium render step can
exceed that under default settings. Two things in this codebase exist
specifically to keep renders inside that budget: the composition renders at
720×1280 instead of 1080×1920 (roughly 44% of the pixel count), and
`renderMedia` is pinned to `concurrency: 1` in `lib/video/renderVideo.ts`,
which trades render speed for a much lower peak memory footprint. If a
render still OOMs on the free instance, the safety net costs nothing
either: run it locally (`npm run dev`) for the live interview walkthrough,
and only rely on the hosted Render URL for the static submission link.

## Known limitations / what I'd do next with more time

- Render is synchronous in the request — fine for a demo, but a real product would queue the
  render and poll/stream status back to the chat instead of holding the HTTP connection open.
- Audio bank is 5 tracks; a real version would have many per vibe and rotate them.
- No persistence — refreshing the page loses chat history. Would add a lightweight store
  (even just localStorage) for a real submission-grade demo.
- Background/GIF fetches are sequential-ish per request; could pre-warm Giphy/Pexels caches
  for common product categories to cut latency.

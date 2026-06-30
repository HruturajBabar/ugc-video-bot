# Audio bank

`lib/assets/audioBank.ts` expects 5 mp3 files here, one per vibe. There is no
API that legally hands you actual TikTok/Reels trending sounds, so this app
picks from a small curated, tagged set instead — the LLM just chooses the
vibe (hype / chill / comedic / dramatic / wholesome) that fits the product.

Grab royalty-free tracks (no attribution required) from:

- YouTube Audio Library (studio.youtube.com → Audio Library) — filter by mood
- Pixabay Audio (pixabay.com/music) — filter by mood, all CC0-style license
- Free Music Archive (freemusicarchive.org) — check license per track

Suggested mood search terms per vibe:

- hype-1.mp3 → "upbeat electronic hype" / "trap beat energetic"
- comedic-1.mp3 → "quirky comedic ukulele" / "meme bounce"
- chill-1.mp3 → "lofi chill beat"
- dramatic-1.mp3 → "cinematic tension build"
- wholesome-1.mp3 → "warm acoustic uplifting"

Drop each file in here with the exact filename `audioBank.ts` expects, trim
to ~10s if needed (Remotion will also hard-trim to the composition length).

# CITEX content tools

Scripts that produce the @citexrealty Instagram content: branded posts, carousels, stories, reel covers, animated reels and their original music.

## Brand
- Colours: navy `#0A2342`, steel blue `#3E6CB0`, silver `#a9bddd`, charcoal `#222222`, off-white `#F5F5F5`
- Fonts: Montserrat (headings), Inter (body), loaded from Google Fonts
- Logo: vector CITEX mark drawn in code (`MARK` in `src/build.js`)
- Tagline: "Beyond Properties. Better Decisions."
- Audience: Bengaluru home buyers with budgets of ₹1 Cr and above. Buyers pay CITEX nothing (no consultation fee, no brokerage).
- Never promote a project before it has a K-RERA registration number.

## Requirements
Node.js with Playwright and Chromium, Python 3 with numpy and Pillow, ffmpeg.

## Use
1. `./fetch-photos.sh` downloads the stock photos (Pexels licence, listed with credits in `photo-sources.csv`) into `photos/`.
2. `node src/build.js` renders every still (set `ONLY=w2-` to render one week) (1080x1350 posts, 1080x1920 stories and covers) into `images/`.
3. `node reels/make.js <commute|carpet|why|pov|truecost|north> preview 2,5,9` writes preview frames; `node reels/make.js <name> video` renders the silent MP4.
4. `python3 reels/music.py out.wav <seconds> <bpm> <key_shift> <drums_start> <drums_end> <whoosh_times>` composes original background music; mix it in with ffmpeg (`loudnorm=I=-16`).
5. Upload finished JPG/MP4 files to the repository root; Metricool schedules them from their `raw.githubusercontent.com` links.

`week1-kit.html` holds week 1's captions, first comments, alt text and hashtags.

## Launch kit (My Home project, East Bangalore)
Fill `launch/launch.json` (copy from tools/launch/launch.json next to src/), then `ONLY=launch- node src/build.js`.
While `rera` or `agentRera` is empty, every image carries a red DRAFT banner. **Never post before both K-RERA numbers exist** (RERA Act s.3 and s.10).

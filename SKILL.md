---
name: map-story
description: Make a viral-style vertical "history on a satellite map" short (60-80 s, 1080x1920) with Claude Code and HyperFrames - real satellite zooms from the globe down to a single field, 3D props and icons on the map, count-up stat cards, calendars, routes, an emotional narrator and karaoke captions. Use when someone wants a map story, a history short told on a map, "make a video like the Halifax one", or a new story in this style.
---

# Map story kit

One story = one folder. You write a script, record one emotional voice take, then describe the film in two files:
`story.json` (map tiles, voice, music, sound cues) and `assets/js/story.js` (places, camera moves, what appears when).
The engine (`assets/js/engine.js`) draws everything else: the satellite zoom ladder, captions, hook title, cards, vignette.

Two finished examples ship with the kit, code only (bring your own voice, music and props):
- `examples/halifax/`: the 1917 Halifax Explosion.
- `examples/christmas-truce/`: the 1914 Christmas Truce. It shows an opening card drawn in code (no text banner), the two sides marked with colours and flag rows, and an illustrated battlefield image laid on the map under the props.

Read one before you write a new story. Copy its patterns, not its places.

## What you need (all free)
- Claude Code, Node 18+, Python 3 with `numpy` and `Pillow`, `ffmpeg`, ImageMagick (`magick`)
- HyperFrames CLI (`npx hyperframes`), which renders the HTML film to MP4
- Google Flow (Nano Banana) for props and icons, a voice (ElevenLabs free tier or any TTS), music (Flow Music or any licensed bed)
- Satellite tiles are Esri World Imagery, fetched by `tools/fetch_plates.py` (run it first; the globe and world plates are not shipped). Credit "Imagery: Esri, Maxar, Earthstar Geographics" in the post.

## Steps

**1. Pick a story that has a place.** The best ones have a single spot on Earth where something surprising happened, a number
that shocks, a human moment, and a twist or payoff at the end. Hook = the surprising result first ("Every year Canada sends
Boston a free tree"), then go back and explain. 60-80 s, about 165-175 words.

**2. Check every fact.** Two sources minimum for each number. Write them in `SOURCES.md`. If a number is disputed, say "about"
or "they said". Never invent a number.

**3. New project:** `./new_story.sh m7-mystory` and then edit `m7-mystory/story.json` + `script.txt`.

**4. Voice: one continuous take, never trimmed.** Emotional delivery matched to the story (tags like `[softly]`, `[tense]`,
`[moved]` on ElevenLabs v3/v4). Make 2 takes and keep the better one. Put it in `voice/`.
Get word timings: run speech-to-text with word timestamps (ElevenLabs Speech to Text -> export JSON) and convert it to
`voice/<take>_words.json` as `[{"w": "word", "s": start, "e": end}, ...]`. Every beat in the film is timed to these words.

**5. Satellite plates.** In `story.json` -> `plates`, add one box per zoom level you will pass through:
`"name": [lat_min, lat_max, lon_min, lon_max, zoom]`. Use a ladder with no gaps, for example globe z3, world z5,
region z6-8, area z11, town z13, z15, z17, z18 at the hero spot. Keep each plate under ~150 tiles. Then run
`python3 tools/fetch_plates.py` (it skips plates you already have).

**6. Props and icons.** In Google Flow, Nano Banana 2.1 (free), one prompt per object, always ending with
`Plain flat pure green #00FF00 background, no shadow, no text, no ground, no frame.` Style line that works:
`Glossy stylised 3D render like a premium mobile game icon, soft studio lighting, bold clear silhouette that reads at small size`.
Turn the Flow agent switch OFF (agent mode rewrites prompts). Download, then cut:
`python3 tools/key_green.py raw.webp assets/props/name.png`. Never use emoji in the film; they look cheap.

**7. Music.** One bed per story (Flow Music: "Instrumental only, no vocals... leave space for a narrator"). Save it as
`assets/audio/music-raw.wav`. The timing tool levels it to one steady loudness, so a quiet start or a loud end is fixed for
you. Keep it ~16-17 dB under the voice (`"volume": 0.085`). Duck it under big beats with `dips`.

**8. Sound effects.** Real library sounds only (whooshes on camera moves, pops on cards, a thump on impacts, a harp on the
emotional turn). Keep them subtle: volumes 0.1-0.3, the biggest hit no more than ~0.7. List them in `story.json` -> `sfx`
as `[file, narration_seconds, duration, volume]`.

**9. Write `story.js`.** Start from an example. You give the engine:
- `plates` (draw order), `props`, `keys` (caption words to colour yellow), `hook` (two lines, the second on a red slab)
- `cam`: camera keys `K(v(word_time), lon, lat, zoom)`. Big zoom-ins travel first then dive, and big zoom-outs rise first then travel. The engine does that for you.
- `draw(x, t, cam)`: your acts. Time everything with `v(seconds)` from the word timings. Kit: `P(lon,lat)` -> screen point,
  `zs(z)` -> scale, `wash`, `label`, `pin`, `prop`, `icon3d`, `dashedArc`, `statCard` (counts up), `calendar`, `kt` (counter
  with bar), `tag`, `chip`, `blastGlow`, `pop`/`ss`/`ease` for motion.
Rules that make it look good: something new on screen every 2-3 s, and each picture lands on the word that names it. Never
put two things on top of each other or over a label. Every number counts up. Keep text inside the middle 80% of the frame.

**10. Time it and check it:** `python3 tools/timing.py`, then `npx hyperframes check`, then
`npx hyperframes snapshot --at 2,8,15,...`. Look at every frame: match each picture to its caption word, and check for
covered labels, tiny props or empty frames.

**11. Render:** `./render.sh`. You get `renders/<slug>-vN.mp4` plus a loudness-normalised copy (-14.5 LUFS) in `out/`.

**12. Have someone else review it.** Show it to a person (or a separate AI) next to the viral video you are copying, and ask for a
score out of 10 against it. Fix what they find, then post.

## Files
```
new_story.sh                 make a project from template/
template/
  story.json                 plates, voice, music, sfx
  index.html                 root composition (audio tags written by timing.py)
  compositions/map.html      the canvas host (imports assets/js/story.js)
  assets/js/engine.js        the engine; don't edit per story
  assets/js/story.js         your story
  tools/fetch_plates.py      satellite plates from story.json
  tools/timing.py            voice timing, music levelling, SFX tags, durations
  tools/key_green.py, cut.sh props on green -> transparent, trimmed
  render.sh                  render + loudness
examples/halifax/            story.js + story.json of the Halifax film
```

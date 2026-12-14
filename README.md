# Map Story — a free Claude skill for viral "history on a satellite map" shorts

Vertical 60–80 s videos that zoom from the globe down to one spot on Earth, with 3D props on the map, count-up stat cards, a narrator and captions. The Halifax Explosion and Christmas Truce videos on @PaulHonestly were made with this kit (both stories are in `examples/`).

## Use it with Claude Code
1. Download this repo (green **Code** button → **Download ZIP**) and unzip it.
2. Open the folder in Claude Code and say: *"Read SKILL.md and make me a map story about <your story>."*
   Or copy the folder to `~/.claude/skills/map-story/` so Claude can use it in any project.
3. Claude follows `SKILL.md` step by step: story → facts → voice → satellite plates → props → timing → render.

## What you need (all free)
Claude Code · Node 18+ · Python 3 (`numpy`, `Pillow`) · ffmpeg · ImageMagick · [HyperFrames](https://www.npmjs.com/package/hyperframes) (`npx hyperframes`) · a voice (ElevenLabs free tier or any TTS) · Google Flow for props and music.

Scripts are written for macOS (zsh).

## Credits
- Satellite imagery: Esri World Imagery (Esri, Maxar, Earthstar Geographics) — fetched on your machine, not included. Credit it in your post.
- Country shapes: Natural Earth (public domain). `topojson-client` (ISC licence).

Made by Paul — [@PaulHonestly](https://x.com/PaulHonestly) on X.

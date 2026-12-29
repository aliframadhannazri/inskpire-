---
name: clawd-animation
description: Make hand-painted 2D cartoons in code with p5.js and p5.brush, using the Claude Animation Base kit (Clawd the mascot, 31 emotions, hats, dances, brush-wipe transitions). Use for "Clawd cartoon", "hand-painted animation", "kartun" or a painted character animation, including one with a different character.
---

# Claude Animation Base

The kit is in `kit/` (by John Heibel, MIT code).

1. Copy `kit/` to a new project folder outside this repository's tracked files, and work there. Never build a film inside the skill folder.
2. Read `ANIMATION_GUIDE.md` in that copy first. It holds the rules, the workflow and the full API.
3. Run `npm install`, then write the film in `src/scenes/` and set its length in `src/config.js`.
4. Check it with contact sheets (`node render.mjs --sheet=0.5,1,2 --out=out/check/a.jpg`) before rendering `node render.mjs --clip --out=out/video.mp4`.

It needs Node.js, Chrome and ffmpeg. In a cloud container add `--chrome=/opt/pw-browsers/chromium --soft-gl` if that browser exists. Watercolour fills are slow without a graphics card, so prefer flat fills there and give the user a time estimate based on a few test frames.

**Clawd belongs to Anthropic.** The kit's MIT licence covers its code, not the character. For anything that promotes or sells INKSPIRE or SIRAT, replace Clawd with an original character, and tell the user why.

# Video production

- `promo/final/`: the 35-second SIRAT 01 promo, 16:9 and 9:16.
- `promo/STORYBOARD.md`, `promo/storyboard.json`: scenes, BM/EN lines, sound cues, optional voiceover text.
- `promo/film/`: animation source. `node build.js` writes a wide and a tall HyperFrames project.
- `promo/audio/mix.py`: the soundtrack, synthesised from scratch (no samples).
- `showcase/`: the 3D page. `node build.js` makes `index.html`; `capture.js` films it.
- `team-video/scenes/`: remade scenes for the 4:22 team video. `edit-map.json` says which frames each one replaces.
- `team-video/scenes-src/`: their source. `node render.js clip b` renders one.

Setup: `npm install` here, plus Playwright and ffmpeg. Some scripts still hold the paths of the machine they were made on (`/home/user/promo`, `/tmp/ph`); change them before running. Photos come from SIRAT 01.

## What each skill did

- **MotionSites**: scroll and depth patterns for the 3D showcase page. The page is hand-built with Three.js.
- **HyperFrames** (one of the five video skills): composition, motion rules, checks and rendering of the promo.
- **The other four video skills**: not used. OneTake is noncommercial only, Lemo-Opuscar's guides are noncommercial, Clawd is not a SIRAT character, and Collage's video step needs a paid key.
- **Cocodly**: not used. It is a website builder that needs a sign-in, so these animations were coded by hand.
- **invideo**: see the final note from Claude.

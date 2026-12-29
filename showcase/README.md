# SIRAT showcase website

The public site at https://sirat-inkspire.netlify.app. Vite, TypeScript, Three.js and Lenis; no UI framework.

```
npm install
npm run dev      # local preview
npm run build    # writes dist/, which is what Netlify serves
```

- `src/data` holds the copy, prices and stories. Every text is a `{ ms, en }` pair; in `index.html` it is `{{BM||EN}}`.
- `src/state/store.ts` is the single shared state (language, open page, active story, unlock).
- `src/three` draws the stage: the hero magazine, on one canvas and one loop.
- `src/ui` is everything in the page itself. Without WebGL the page falls back to stills (`.no-gl`).
- `tools` rebuilds the textures in `public/tex` from the original art.

## The 3D shop

`src/three/shop/` holds the pieces that can be turned: Issue 01, the unrevealed Issue 02, the free pin and the five collection items.

- `models.ts` builds each piece from real geometry; `relief.ts` raises the jacket and mirror from their outlines, with the edge cut as geometry so no photo fringe can show.
- `Vitrine.ts` draws them all with one renderer into a plain canvas per item, only while they are on screen. The `<img>` in each figure is the fallback when WebGL is missing.
- `inuse.ts` holds what each item needs to be shown in use (journal pages, flame, desk and handwriting, tailor's form, figures in the glass). A builder sets `group.userData.use(t, dt)`, where `t` runs from 0 (studio) to 1 (in use); `IN_USE` in `Vitrine.ts` sets the view and timing. The switch and the one-line tips are in `src/ui/merch.ts` and `src/data/content.ts`.
- `tools/merch.py <photo folder>` turns the product photos (kept in the team's Drive) into the textures in `public/tex/shop`.

## The shadow theatre behind the page

- `src/three/Backdrop.ts` draws one lit cloth behind every section on the fixed canvas. Each section names its set with `data-set`, and `src/three/backdrops.ts` holds the lamp, colours, motif and puppet positions for each one, with a `narrow` version for phones. No two sections share a motif (window light, batik, velvet, songket, lens, sound rings, rays, shadow stage, moon); the motifs are drawn in `src/three/shaders.ts`.
- `tools/shadows.py` draws the puppets (gunungan, prince, dancer) and the red, white and burgundy borders. Run it again after changing a shape.
- `src/three/houses` is the three shadow-screen houses. `src/data/houses.ts` lists the three picks for each culture, strongest first; each button (`data-watch`) opens that reel in Lensa.
- `src/three/lens/Lens.ts` is the 3D stage for the 25 reels. `src/ui/reels.ts` looks after the film, sound and caption, and falls back to `src/ui/strip.ts` where there is no WebGL.
- The site's own colours are crimson, burgundy, white and black only (`src/styles/base.css`). Pictures, products and the houses' lamplight keep theirs.
- The written stories are not listed on the public page: only the lead story is previewed, and full pages open in the reading room after checkout.
- Without WebGL, the `[data-set]::before` rules in `sections.css` show a still version.
- `public/audio` holds the two podcast episodes as sound only, taken from the app's videos. `src/ui/podcast.ts` plays them and feeds the 3D wave.

## Trust and navigation

The brand order (INKSPIRE, SIRAT, companion collectibles), the INKSPIRE App section, the FAQ and the footer are plain HTML in `index.html`. The FAQ uses `<details>`, so it works without script. Keep prices there in step with `src/data/content.ts`. `public/img/app-qr.png` is the printed QR code: don't redraw it.

## Accessibility (Mod OKU)

Everything lives in `src/a11y/` and `src/styles/a11y.css`.

- `prefs.ts` keeps the settings in `localStorage` (`inkspire-oku`) and puts them on `<html>` as classes. A small script in `index.html` does the same before first paint.
- `panel.ts` is the drawer behind the OKU button. `cues.ts` shows the sound badges and the edge pulse, `ruler.ts` the reading ruler, `listen.ts` the Listen bars (any element with `data-listen`).
- `sound.ts` is how a player says it can be heard. Call `sounding()` when a new one starts, and `giveWay()` so it stops for the others.
- **Flat view** (also used by high contrast, 150% text and the system's reduced motion) is the `no-gl` page: three.js isn't fetched, the hero becomes cards (`pages.ts`), Lensa a strip, and the reading room a page beside its text.
- **Captions**: `node tools/captions/make.mjs` writes `public/captions/*.vtt` from the sources beside it. The transcripts on the page are read from the same files. The podcast text is a cleaned-up machine transcript and still needs checking by the speakers.
- **Sayings** explained in Deaf-Friendly View are in `src/data/idioms.ts`.
- **BIM interpreter videos**: none yet. Put a file in `public/bim/` and list it in `src/data/bim.ts`.

## The reading room

- `src/room/` opens after the (demo) checkout: `Book.ts` is the 72-page book, `Narrator.ts` reads aloud with the device's own voices, `Room.ts` ties them to the controls and `chapters.ts` lists the chapter drawer.
- `public/issue/pN.webp` are the pages, made by `tools/pages.py`. They are plain files, so anyone with the address can open them; put them behind a real login when payments are real.
- `public/issue/narration.json` is the text that is read and marked on the page. It is built from the PDF and `tools/narration/script.txt`, which also holds the English translation: `python tools/narration/build.py issue.pdf`.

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
- `tools/merch.py <photo folder>` turns the product photos (kept in the team's Drive) into the textures in `public/tex/shop`.

## The shadow theatre behind the page

- `src/three/Backdrop.ts` draws one lit cloth behind every section on the fixed canvas. Each section names its set with `data-set`, and `src/three/backdrops.ts` holds the lamp, colours and puppet positions for each one, with a `narrow` version for phones.
- `tools/shadows.py` draws the puppets (gunungan, prince, dancer) and the gold borders. Run it again after changing a shape.
- Without WebGL, the `[data-set]::before` rules in `sections.css` show a still version.
- `public/audio` holds the two podcast episodes as sound only, taken from the app's videos. `src/ui/podcast.ts` plays them and feeds the 3D wave.

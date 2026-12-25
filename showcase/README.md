# SIRAT showcase website

The public site at https://sirat-inkspire.netlify.app. Vite, TypeScript, Three.js and Lenis; no UI framework.

```
npm install
npm run dev      # local preview
npm run build    # writes dist/, which is what Netlify serves
```

- `src/data` holds the copy, prices and stories. Every text is a `{ ms, en }` pair; in `index.html` it is `{{BM||EN}}`.
- `src/state/store.ts` is the single shared state (language, open page, active story, merch item, unlock).
- `src/three` draws the stage: the magazine, the three houses and the turntable, all on one canvas and one loop.
- `src/ui` is everything in the page itself. Without WebGL the page falls back to stills (`.no-gl`).
- `tools` rebuilds the textures in `public/tex` from the original art.

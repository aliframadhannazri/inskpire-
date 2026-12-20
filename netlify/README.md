# Netlify copies

Ready-made static copies for Netlify (no build step):

- `netlify/website` : the Inkspire / SIRAT website (from `concept-site/`, PR 11).
- `netlify/app` : the web version of the app (Expo web export from PR 10). It talks to Supabase directly.

In Netlify, each one is its own site, linked to this branch, with **Base directory** set to the folder
above, **Build command** empty and **Publish directory** the same folder.
To refresh them, rebuild (app: `npx expo export -p web`, then add `_redirects` with `/*  /index.html  200`)
and push to this branch; Netlify redeploys by itself.

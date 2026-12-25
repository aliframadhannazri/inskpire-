import { defineConfig } from 'vite';

/**
 * Turns {{Bahasa||English}} in index.html into a stacked pair. Both languages
 * share one grid cell, so switching never moves the layout.
 */
const bilingual = () => ({
  name: 'bilingual-html',
  transformIndexHtml: {
    order: 'pre',
    handler: (html) =>
      html.replace(
        /\{\{([\s\S]*?)\|\|([\s\S]*?)\}\}/g,
        (_, ms, en) =>
          `<span class="bi"><span lang="ms">${ms.trim()}</span><span lang="en">${en.trim()}</span></span>`,
      ),
  },
});

export default defineConfig({
  base: './',
  plugins: [bilingual()],
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 900,
  },
});

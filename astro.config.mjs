import { defineConfig } from 'astro/config';

// Static site. Pages are written as index.html, kn.html, hi.html so the
// language links work on any free host (Netlify, Cloudflare Pages, GitHub Pages).
// `site` is the live address, used for the sitemap, canonical links and social previews.
export default defineConfig({
  site: 'https://nandakumarkurudi.com',
  output: 'static',
  build: { format: 'file', inlineStylesheets: 'always' },
});

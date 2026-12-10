import { defineConfig } from 'astro/config';

// Static site. Pages are written as index.html, kn.html, hi.html so the
// language links work on any free host (Netlify, Cloudflare Pages, GitHub Pages).
export default defineConfig({
  output: 'static',
  build: { format: 'file', inlineStylesheets: 'always' },
});

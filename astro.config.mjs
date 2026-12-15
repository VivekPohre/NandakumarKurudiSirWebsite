import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// The live address. Used for the sitemap, canonical links and social previews.
export const SITE = 'https://nandakumarkurudi.com';

// Static site. Pages are written as index.html, kn.html, hi.html so the
// language links work on any free host (Netlify, Cloudflare Pages, GitHub Pages).
// Cloudflare serves them at /, /kn and /hi, so the sitemap uses those addresses.
export default defineConfig({
  site: SITE,
  output: 'static',
  build: { format: 'file', inlineStylesheets: 'always' },
  integrations: [
    sitemap({
      serialize(item) {
        item.url = item.url.replace(/\.html$/, '').replace(/\/index$/, '/');
        return item;
      },
      i18n: {
        defaultLocale: 'en',
        locales: { en: 'en', kn: 'kn', hi: 'hi' },
      },
    }),
  ],
});

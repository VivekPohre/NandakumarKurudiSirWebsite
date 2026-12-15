// Builds /sitemap.xml for search engines. Cloudflare serves the pages at /, /kn and /hi,
// so those are the addresses listed, each with links to its other-language versions.
import { languages } from '../i18n/index.js';

export function GET({ site }) {
  const origin = site.origin;
  const urlFor = (l) => (l === 'en' ? `${origin}/` : `${origin}/${l}`);
  const today = new Date().toISOString().slice(0, 10);
  const alternates = [
    ...languages.map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${urlFor(l)}"/>`),
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${urlFor('en')}"/>`,
  ].join('\n');
  const urls = languages
    .map((l) => `  <url>\n    <loc>${urlFor(l)}</loc>\n    <lastmod>${today}</lastmod>\n${alternates}\n  </url>`)
    .join('\n');
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}

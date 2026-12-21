import { settings, hiddenFromSearch } from '../lib/content.js';

export function GET({ site }) {
  const body = hiddenFromSearch(settings())
    ? 'User-agent: *\nDisallow: /\n'
    : `User-agent: *\nDisallow: /admin/\nSitemap: ${new URL('/sitemap.xml', site).href}\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain' } });
}

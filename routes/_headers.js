// Cloudflare headers file. While the site is hidden from search, every response
// carries a noindex header too (covers images and files, not only pages).
import { settings, hiddenFromSearch } from '../lib/content.js';

export function GET() {
  const body = hiddenFromSearch(settings()) ? '/*\n  X-Robots-Tag: noindex, nofollow\n' : '';
  return new Response(body, { headers: { 'Content-Type': 'text/plain' } });
}

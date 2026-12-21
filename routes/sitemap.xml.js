import { locales, pathFor } from '../lib/content.js';

export function GET({ site }) {
  const langs = locales();
  const urls = langs.map((l) => {
    const alts = langs.length > 1
      ? langs.map((a) => `<xhtml:link rel="alternate" hreflang="${a}" href="${new URL(pathFor(a), site).href}"/>`).join('')
      : '';
    return `<url><loc>${new URL(pathFor(l), site).href}</loc>${alts}</url>`;
  }).join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${urls}</urlset>`, { headers: { 'Content-Type': 'application/xml' } });
}

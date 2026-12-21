import { settings, page, DEFAULT_LOCALE } from '../lib/content.js';
import { bookingFor } from '../lib/booking.js';

export function GET({ site }) {
  const s = settings();
  const p = page(DEFAULT_LOCALE);
  const body = `# ${s.site_name}

> ${p.seo.description}

- Location: ${s.address_locality}
- Sleeps: ${s.max_guests} guests, ${p.facts.bedrooms} bedrooms (${p.facts.beds}), ${p.facts.bathrooms}
${p.rules?.check_in ? `- Check-in ${p.rules.check_in}, check-out ${p.rules.check_out}\n` : ''}- Book: ${bookingFor(s, DEFAULT_LOCALE).url || new URL('/#book', site).href}
- Website: ${new URL('/', site).href}
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}

// Cloudflare Worker for sites that show live availability (live_availability: true).
// It relays the booking app's public, read-only data, so guests' browsers never call the
// app directly, and keeps each answer for a while, so visits don't wake the app's database.
// Everything else is the static site.
//
//   GET /api/calendar                                   taken nights, prices, minimum stay
//   GET /api/quote?checkIn=…&checkOut=…&adults=…        the total for one stay
//
// Site setup, in wrangler.jsonc:
//   "main": "src/worker.js"                 (export { default } from '@agcreative/host-site-theme/worker')
//   "assets": { …, "binding": "ASSETS", "run_worker_first": ["/api/*"] }
//   "vars": { "BOOKING_API": "https://book.example.com/api/properties/<slug>" }
//
// The booking page checks dates and price again before anyone pays: this is only a preview.
const CALENDAR_TTL = 900; // seconds
const QUOTE_TTL = 300;
const DAYS = 395; // the app allows 400
const MAX_NIGHTS = 90;
const DAY = 864e5;

const iso = (ms) => new Date(ms).toISOString().slice(0, 10);
const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && !Number.isNaN(Date.parse(s)) && iso(Date.parse(s)) === s;
const add = (s, n) => iso(Date.parse(s) + n * DAY);

const json = (body, status, maxAge) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': maxAge ? `public, max-age=${maxAge}` : 'no-store',
      'X-Robots-Tag': 'noindex',
    },
  });

async function read(url, ttl) {
  const res = await fetch(url, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(10000),
    cf: { cacheEverything: true, cacheTtlByStatus: { '200-299': ttl, '300-599': 0 } },
  });
  if (!res.ok) throw new Error(`Booking app answered ${res.status}`);
  return res.json();
}

export async function calendar(api, now = Date.now()) {
  const from = iso(now - DAY); // yesterday in UTC covers "today" in every time zone
  const { days } = await read(`${api}/availability?from=${from}&to=${add(from, DAYS)}`, CALENDAR_TTL);

  // Prices come from the quote for each unbroken run of days that have a rate.
  const runs = [];
  for (const d of days) {
    if (d.minNights == null) continue;
    const last = runs.at(-1);
    if (last && last.to === d.date) last.to = add(d.date, 1);
    else runs.push({ from: d.date, to: add(d.date, 1) });
  }
  const prices = new Map();
  let cleaning = null;
  let guests = 2;
  await Promise.all(runs.slice(0, 6).map(async (r) => {
    try {
      const q = await read(`${api}/quote?checkIn=${r.from}&checkOut=${r.to}&adults=2`, CALENDAR_TTL);
      const p = q.rates?.flexible?.price;
      if (!p?.ok) return;
      p.nightly.forEach((n) => prices.set(n.date, n.amount));
      cleaning = p.cleaningFee;
      guests = q.guests.adults;
    } catch { /* taken nights are still worth showing without prices */ }
  }));

  return {
    guests,
    cleaning,
    days: days.map((d) => ({
      date: d.date,
      free: d.bookableNight,
      in: d.canCheckIn,
      out: d.canCheckOut,
      min: d.minNights ?? 1,
      ...(d.bookableNight && prices.has(d.date) && { price: prices.get(d.date) }),
    })),
  };
}

export async function quote(api, params, now = Date.now()) {
  const checkIn = params.get('checkIn');
  const checkOut = params.get('checkOut');
  const adults = Number(params.get('adults') || 2);
  const nights = isDate(checkIn) && isDate(checkOut) ? (Date.parse(checkOut) - Date.parse(checkIn)) / DAY : 0;
  if (nights < 1 || nights > MAX_NIGHTS || checkIn < iso(now - DAY) || checkOut > iso(now + DAYS * DAY) || !Number.isInteger(adults) || adults < 1 || adults > 20) return null;
  const q = await read(`${api}/quote?checkIn=${checkIn}&checkOut=${checkOut}&adults=${adults}`, QUOTE_TTL);
  const p = q.rates?.flexible?.price;
  if (!q.bookable || !p?.ok) return { bookable: false };
  return {
    bookable: true,
    nights: p.nights,
    accommodation: p.accommodation,
    extraGuests: p.extraGuests?.amount || 0,
    cleaning: p.cleaningFee,
    taxOnTop: p.touristTax && p.touristTax.collect !== 'included' ? p.touristTax.amount : 0,
    taxIncluded: p.touristTax?.collect === 'included',
    total: p.total,
    freeCancellationUntil: q.freeCancellationAvailable ? q.freeCancellationUntil : null,
  };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const route = { '/api/calendar': 'calendar', '/api/quote': 'quote' }[url.pathname.replace(/\/$/, '')];
    if (!route) return env.ASSETS.fetch(request);
    if (request.method !== 'GET') return json({ error: 'Method not allowed' }, 405);
    if (!env.BOOKING_API) return json({ error: 'Not set up' }, 404);
    try {
      if (route === 'calendar') return json(await calendar(env.BOOKING_API), 200, 300);
      const q = await quote(env.BOOKING_API, url.searchParams);
      return q ? json(q, 200, 120) : json({ error: 'Check the dates and guests' }, 400);
    } catch (err) {
      console.error(err);
      return json({ error: 'Availability is not reachable right now' }, 502);
    }
  },
};

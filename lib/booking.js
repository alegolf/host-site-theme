// Where the "Check availability" box sends guests. Set in src/content/settings.yaml:
//
//   booking_provider: airbnb | booking-app | embed      (default: airbnb)
//   booking_overrides:                                  (optional, per language)
//     - { locale: it, provider: embed }
//
// airbnb       Form opens the Airbnb listing with dates and guests filled in.
// booking-app  Form opens your own booking app (booking_app_url) with dates and guests filled in
//              (?checkIn=…&checkOut=…&adults=…). Change the names with booking_app_params if needed.
// embed        Any engine's widget (Your.Rentals, Smoobu, Lodgify...): paste its snippet into
//              booking_embed_html. {{locale}} in the snippet becomes the page language,
//              e.g. data-yrlang="{{locale}}".

export const bookingProviderFor = (s, locale) =>
  (s.booking_overrides || []).find((o) => o.locale === locale)?.provider || s.booking_provider || 'airbnb';

export const airbnbUrl = (s) =>
  s.airbnb_listing_id ? `${s.airbnb_base_url || 'https://www.airbnb.com/rooms/'}${s.airbnb_listing_id}` : null;

export function bookingFor(s, locale) {
  const provider = bookingProviderFor(s, locale);
  if (provider === 'airbnb') {
    return { provider, type: 'link', url: airbnbUrl(s), params: { check_in: 'check_in', check_out: 'check_out', guests: 'adults' } };
  }
  if (provider === 'booking-app') {
    return {
      provider,
      type: 'link',
      // {{locale}} in the address becomes the page language, e.g. https://book.example.com/{{locale}}
      url: s.booking_app_url?.replaceAll('{{locale}}', locale),
      // Names the AG Creative booking app reads (book.<domain>/?checkIn=…&checkOut=…&adults=…).
      params: { check_in: 'checkIn', check_out: 'checkOut', guests: 'adults', ...(s.booking_app_params || {}) },
    };
  }
  if (provider === 'embed') {
    return { provider, type: 'embed', html: (s.booking_embed_html || '').replaceAll('{{locale}}', locale) };
  }
  throw new Error(`Unknown booking_provider "${provider}" in settings.yaml`);
}

// Where the "Check availability" buttons (header, book-direct section) go: straight to the
// booking app or the Airbnb listing. A widget (embed) lives on the page itself, so there
// they scroll to it.
export const bookingLinkFor = (s, locale) => {
  const b = bookingFor(s, locale);
  return (b.type === 'link' && b.url) || '#book';
};

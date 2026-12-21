// Structured data (schema.org) for the homepage, shared by every theme.
// The postal address comes from `address` in settings.yaml (only the parts filled in are used).
import { pathFor } from './content.js';
import { airbnbUrl } from './booking.js';

export function vacationRentalSchema({ s, p, t, locale, site }) {
  const gallery = p.gallery || [];
  const listingUrl = airbnbUrl(s);
  const a = s.address || {};
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'VacationRental',
      name: s.site_name,
      description: p.seo.description,
      url: new URL(pathFor(locale), site).href,
      image: [p.hero.image, ...gallery.map((g) => g.image)].map((i) => new URL(i, site).href),
      address: {
        '@type': 'PostalAddress',
        ...(a.street && { streetAddress: a.street }),
        addressLocality: a.locality,
        ...(a.region && { addressRegion: a.region }),
        ...(a.postal_code && { postalCode: a.postal_code }),
        addressCountry: a.country,
      },
      ...(s.latitude && s.longitude && { geo: { '@type': 'GeoCoordinates', latitude: s.latitude, longitude: s.longitude } }),
      containsPlace: {
        '@type': 'Accommodation',
        additionalType: 'EntirePlace',
        occupancy: { '@type': 'QuantitativeValue', value: s.max_guests },
        numberOfBedrooms: p.facts.bedrooms,
        numberOfBathroomsTotal: s.bathrooms_total ?? 1,
        amenityFeature: (p.amenities || []).map((a) => ({ '@type': 'LocationFeatureSpecification', name: t.amenity_names[a] || a, value: true })),
      },
      checkinTime: p.rules?.check_in,
      checkoutTime: p.rules?.check_out,
      sameAs: listingUrl ? [listingUrl] : [],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: (p.faq || []).map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
    },
  ];
}

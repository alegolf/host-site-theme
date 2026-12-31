# Host site theme

Shared Astro theme for short-term rental host websites by AG Creative Shapes.
Each site installs it from this repo, pinned to a version tag:

    "@agcreative/host-site-theme": "git+https://github.com/alegolf/host-site-theme.git#v1.0.0"

and adds it in `astro.config.mjs`:

    import hostSiteTheme, { discoverLocales } from '@agcreative/host-site-theme';
    integrations: [hostSiteTheme()]

This repo is public, so sites install it without any token.

## Releasing a version

1. Change the theme here, bump `version` in package.json, commit.
2. Tag it: `git tag v1.1.0 && git push --tags`.
3. In each site, change the `#v1.0.0` in package.json to the new tag, run `npm install`,
   check with `npm run dev`, commit and push. (Dependabot can open these pull requests.)

Versioning: patch = fixes for every site; minor = new optional sections or settings;
major = visible design changes, which each site takes on when ready.

## What a site must provide

- `src/content/settings.yaml`, `home.<lang>.yaml`, `ui.<lang>.yaml`
- `public/images/`, `public/admin/config.yml`
- optional `src/styles/overrides.css`
- `astro.config.mjs` with `integrations: [hostSiteTheme()]`

## Themes

- `made-in-bow`: blue-and-white porcelain, matchbox-label frames (The Matchbox)
- `editorial`: magazine layout, big photos, Cormorant Garamond + Inter, one accent colour (Casa Fiera, design A).
  A site changes the accent in `overrides.css`: `:root { --accent: #8a3b24; --accent-deep: #6d2c1a; }`

- `bold`: huge tight headlines, white space, one strong accent, thin line icons, Inter Tight (Casa Fiera, design D).
  Its softer and darker tints follow a custom accent by themselves.

Every theme offers the same preset names (colours: default, terracotta, green, navy; fonts: classic, modern, friendly) so the CMS shows one list; each theme defines its own version in `themes/meta.js`, with the CSS variables a custom accent replaces. `lib/look.js` writes the choice into the page head as `html:root { ... }`.

Only the chosen theme is built into a site: the integration points `host-theme/Home` at it.

## Adding a theme

1. `themes/<name>/Home.astro` (import `./theme.css` before `Base`; use `BookingBox`, `PageScripts` and `vacationRentalSchema`) and `themes/<name>/theme.css`
2. Add it to `themes/meta.js` (label, accent variables, colour presets, font pairings); don't load fonts in Home.astro, the layout does
3. Add it to the `theme` select in each site's CMS config

## Content the themes understand

Required: `seo`, `hero` (headline, tagline, image, image_alt), `facts`, `booking`, `about`.
Optional, shown only when filled in: `hero.subheading` (an h2 under the name), `hero.badge`,
`intro`, `direct` (with `points`: a "why book direct" section; without: a returning-guests note),
`about.subheading`, `rooms`, `amenities`, `photos` (heading, intro), `gallery`, `story`,
`location` (with `directions`: one card per way of getting there), `reviews.items` (written
reviews; otherwise the Airbnb card), `rules`, `faq`.

Laid out by `bold` (other themes ignore them, or show the story parts as text):
`direct.points` as `{ icon, title, text }` instead of plain text (every theme takes both);
`booking.intro`; `highlights` (heading, intro, `items`: icon, value, label);
`story.items` (icon, title, text), `story.routes` (distance, name, url) with `routes_heading`,
`story.note`, `story.link` (label, url), `story.image`; `reviews.items[].rating` (1 to 5 stars,
only what the guest really gave); `cta` (heading, body); `closing` (text, image, image_alt);
and the branded map: `location.map_image`, `map_alt`, `map_route` (an SVG path) and `map_labels`
(type home | poi | area | water, label, note, x, y, angle, side) on a 1350 x 880 grid
(or `map_width` x `map_height`). The map picture is drawn from OpenStreetMap data, so the
credit shown on it must stay.

Small labels a site's ui files don't have come from `lib/labels.js` (en, it, de, fr).
`icon` on `location.transport`, `location.directions` and `reviews.items` takes a name from
`lib/icons.js` (Lucide line icons); amenities get theirs automatically.
Text fields accept paragraphs and links written as `[text](address)`.

Settings: `theme`, `colours`, `fonts`, `accent_custom`, `hide_from_search`, `booking_*`,
`licence`, `phone`, `email`, `logo`, `logo_footer` (light version for the dark footer),
`logo_with_name` (true when the logo is only a symbol), `address_street`, `address`, `map_url`, `latitude`/`longitude`.

## Taken nights and prices in the calendar (`bold`)

`live_availability: true` in settings.yaml, for sites on the AG Creative booking app. The site
then needs its Worker (`worker/index.js` explains the three lines of setup). It relays the app's
public availability and prices, kept for 15 minutes. Without it, or when the app can't be
reached, the calendar is a plain date picker.

## Hiding a site from search engines

`hide_from_search: true` in settings.yaml: robots.txt blocks everything, every page gets a
noindex tag and every response a noindex header (`_headers`). Remove it at launch.

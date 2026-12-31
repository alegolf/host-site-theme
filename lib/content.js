import { readFileSync, readdirSync } from 'node:fs';
import { parse } from 'yaml';
import { LABELS } from './labels.js';

const dir = './src/content';
const load = (file) => parse(readFileSync(`${dir}/${file}`, 'utf8'));

export const DEFAULT_LOCALE = 'en';

export const locales = () =>
  readdirSync(dir)
    .map((f) => f.match(/^home\.([a-z]{2})\.yaml$/)?.[1])
    .filter(Boolean)
    .sort((a, b) => (a === DEFAULT_LOCALE ? -1 : b === DEFAULT_LOCALE ? 1 : a.localeCompare(b)));

export const settings = () => load('settings.yaml');

export const page = (locale) => load(`home.${locale}.yaml`);

// UI labels fall back to English for any missing key. Labels a theme added later than the
// site's own ui files come from lib/labels.js, in the page's language where there is one.
export const ui = (locale) => ({ ...LABELS.en, ...LABELS[locale], ...siteUi(locale) });

const siteUi = (locale) => {
  const en = load(`ui.${DEFAULT_LOCALE}.yaml`);
  if (locale === DEFAULT_LOCALE) return en;
  try {
    const t = load(`ui.${locale}.yaml`);
    return { ...en, ...LABELS[locale], ...t, amenity_names: { ...en.amenity_names, ...(t.amenity_names || {}) } };
  } catch {
    return en;
  }
};

// Short text with paragraphs (blank line) and links written as [text](address).
// Everything else is escaped, so content can never inject HTML.
export const md = (text = '') =>
  String(text)
    .trim()
    .split(/\n\s*\n/)
    .filter(Boolean)
    .map((para) => {
      const safe = para.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const linked = safe.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, href) => {
        const external = /^https?:/.test(href);
        return `<a href="${href.replace(/"/g, '&quot;')}"${external ? ' rel="noopener" target="_blank"' : ''}>${label}</a>`;
      });
      return `<p>${linked}</p>`;
    })
    .join('');

// A "why book direct" point is either plain text or { icon, title, text }.
export const directPoint = (pt) => (typeof pt === 'string' ? { title: pt } : pt || {});

// The story as running text, for themes that don't lay out its optional parts
// (`items`, `routes`, `note`, `link`) themselves. Nothing gets lost when a site changes theme.
export const storyText = (story) => {
  const routes = (story.routes || []).map((r) => `[${[r.distance, r.name].filter(Boolean).join(': ')}](${r.url})`).join(' · ');
  return [
    story.body,
    ...(story.items || []).map((x) => `${x.title}: ${x.text}`),
    routes && [story.routes_heading, routes].filter(Boolean).join(': '),
    [story.note, story.link?.url && `[${story.link.label}](${story.link.url})`].filter(Boolean).join(' '),
  ].filter(Boolean).join('\n\n');
};

// While a site is being built: `hide_from_search: true` in settings.yaml keeps it out of
// Google and Bing (robots.txt, a noindex tag on every page and a noindex header).
export const hiddenFromSearch = (s) => s.hide_from_search === true;

export const pathFor = (locale) => (locale === DEFAULT_LOCALE ? '/' : `/${locale}/`);

export const LANGUAGE_NAMES = { en: 'English', fr: 'Français', it: 'Italiano', de: 'Deutsch', es: 'Español' };

// Licence or registration number shown in the footer: CIN in Italy, the short-let
// registration number in England, etc. `licence: { label, number }` in settings.yaml;
// the older `registration_number` field still works.
export const licenceFor = (s, t) => {
  if (s.licence?.number) return { label: s.licence.label || t.registration, number: s.licence.number };
  if (s.registration_number) return { label: t.registration, number: s.registration_number };
  return null;
};

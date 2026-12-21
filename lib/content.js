import { readFileSync, readdirSync } from 'node:fs';
import { parse } from 'yaml';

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

// UI labels fall back to English for any missing key.
export const ui = (locale) => {
  const en = load(`ui.${DEFAULT_LOCALE}.yaml`);
  if (locale === DEFAULT_LOCALE) return en;
  try {
    const t = load(`ui.${locale}.yaml`);
    return { ...en, ...t, amenity_names: { ...en.amenity_names, ...(t.amenity_names || {}) } };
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

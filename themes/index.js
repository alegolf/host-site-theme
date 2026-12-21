// Theme registry. A site picks one with `theme:` in src/content/settings.yaml.
// Every theme reads the same content files, so switching theme never touches content.
//
// Only the chosen theme is built into the site: the integration (../index.js) points the
// import "host-theme/Home" at that theme's Home.astro, so no other theme's CSS is shipped.
// To add a theme: a folder with Home.astro + theme.css, and an entry in meta.js.
import { fileURLToPath } from 'node:url';
import { themeName } from './meta.js';

export const themeHomePath = (settings) =>
  fileURLToPath(new URL(`./${themeName(settings)}/Home.astro`, import.meta.url));

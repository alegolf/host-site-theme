// Turns the look settings into CSS variables and a fonts link:
//   colours: default | terracotta | green | navy   (preset, per theme)
//   fonts:   classic | modern | friendly           (preset, per theme)
//   accent_custom: '#8a3b24'                       (optional, beats the colour preset)
// The result is written into the page <head> as `html:root { ... }`, so it beats the
// theme's own :root values. A site's overrides.css can still beat it with `html:root`.
import { themeMeta, themeName } from '../themes/meta.js';

const hex = (h) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(h || '').trim());
  return m ? m[1].toLowerCase() : null;
};
const channel = (v) => {
  const c = v / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const luminance = (h) => {
  const n = parseInt(h, 16);
  return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255);
};
export const contrast = (a, b) => {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
const darken = (h, amount) => {
  const n = parseInt(h, 16);
  const f = (v) => Math.round(v * (1 - amount)).toString(16).padStart(2, '0');
  return `#${f((n >> 16) & 255)}${f((n >> 8) & 255)}${f(n & 255)}`;
};

export function lookFor(s) {
  const theme = themeName(s);
  const meta = themeMeta(s);
  const warn = (msg) => console.warn(`[host-site-theme] ${msg}`);

  let colours = meta.colours[s.colours || 'default'];
  if (!colours) { warn(`Unknown colours "${s.colours}" for theme ${theme}; using default.`); colours = meta.colours.default; }
  let fonts = meta.fonts[s.fonts || 'classic'];
  if (!fonts) { warn(`Unknown fonts "${s.fonts}" for theme ${theme}; using classic.`); fonts = meta.fonts.classic; }

  const vars = { ...colours.vars, ...fonts.vars };
  let themeColor = colours.vars[meta.accent.main] || meta.themeColor;

  const custom = hex(s.accent_custom);
  if (s.accent_custom && !custom) warn(`accent_custom "${s.accent_custom}" is not a 6-digit hex colour; ignored.`);
  if (custom) {
    const main = `#${custom}`;
    vars[meta.accent.main] = main;
    vars[meta.accent.deep] = darken(custom, 0.22);
    Object.assign(vars, meta.accent.derived);
    themeColor = main;
    if (meta.accent.textOn === 'on-accent') {
      // Buttons and the accent band carry text: use white or dark text, whichever reads better.
      const white = contrast(custom, 'ffffff');
      const dark = contrast(custom, '1c1b19');
      vars['--on-accent'] = white >= dark ? '#ffffff' : '#1c1b19';
      if (Math.max(white, dark) < 4.5) warn(`accent_custom ${main} is hard to read text on (contrast ${Math.max(white, dark).toFixed(1)}:1). Pick a darker or lighter shade.`);
    } else {
      // The accent is used as text on the page background.
      const c = contrast(custom, hex(meta.paper));
      if (c < 4.5) warn(`accent_custom ${main} is too light to read on the background (contrast ${c.toFixed(1)}:1). Pick a darker shade.`);
    }
  }

  const css = Object.keys(vars).length
    ? `html:root{${Object.entries(vars).map(([k, v]) => `${k}:${v}`).join(';')}}`
    : '';
  const fontsUrl = `https://fonts.googleapis.com/css2?${fonts.families.map((f) => `family=${f}`).join('&')}&display=swap`;
  return { css, fontsUrl, themeColor };
}

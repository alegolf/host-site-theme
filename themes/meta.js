// Theme names, colour presets and font pairings. Kept apart from the page components
// so the shared layout can read them without a circular import.
//
// Every theme offers the same preset names, so the CMS can show one simple list:
//   colours: default | terracotta | green | navy
//   fonts:   classic | modern | friendly
// Each theme decides what those names mean in its own style.

// Google Fonts families, written as the css2 API expects them.
const GF = {
  cormorant: 'Cormorant+Garamond:ital,wght@0,500;0,600;1,500',
  inter: 'Inter:wght@400;500;600',
  fraunces: 'Fraunces:ital,wght@0,500;0,600;1,500',
  lora: 'Lora:ital,wght@0,500;0,600;1,500',
  nunito: 'Nunito+Sans:wght@400;600;700',
  playfair: 'Playfair+Display:ital,wght@0,500;1,500',
  interTight: 'Inter+Tight:wght@400;500;600;700',
  workSans: 'Work+Sans:wght@400;500;600',
};
const SERIF = "'Iowan Old Style', Georgia, serif";
const SANS = "system-ui, -apple-system, 'Segoe UI', sans-serif";

export const THEME_META = {
  'made-in-bow': {
    label: 'Made in Bow (blue and white, matchbox labels)',
    // The CSS variables a custom accent colour replaces, and the background it sits on.
    accent: { main: '--ink', deep: '--ink-deep', textOn: 'paper' },
    paper: '#f7f4ec',
    colours: {
      default: { label: 'Bow blue', vars: {} },
      terracotta: { label: 'Brick red', vars: { '--ink': '#9b3326', '--ink-deep': '#5e1f17', '--ink-soft': '#6b4a44', '--line': '#e3cfc9' } },
      green: { label: 'Canal green', vars: { '--ink': '#2f5a48', '--ink-deep': '#1d3a2e', '--ink-soft': '#4a5f55', '--line': '#c9d8d0' } },
      navy: { label: 'Night navy', vars: { '--ink': '#1f2d4d', '--ink-deep': '#141c31', '--ink-soft': '#3f4760', '--line': '#c9cdd8' } },
    },
    fonts: {
      classic: { label: 'Playfair Display + Work Sans', families: [GF.playfair, GF.workSans], vars: {} },
      modern: { label: 'Fraunces + Work Sans', families: [GF.fraunces, GF.workSans], vars: { '--font-display': `'Fraunces', ${SERIF}` } },
      friendly: { label: 'Lora + Nunito Sans', families: [GF.lora, GF.nunito], vars: { '--font-display': `'Lora', ${SERIF}`, '--font-body': `'Nunito Sans', ${SANS}` } },
    },
  },
  editorial: {
    label: 'Editorial (magazine style, serif headings, one accent colour)',
    accent: { main: '--accent', deep: '--accent-deep', textOn: 'on-accent' },
    paper: '#ffffff',
    colours: {
      default: { label: 'Deep teal', vars: {} },
      terracotta: { label: 'Terracotta', vars: { '--accent': '#a8472a', '--accent-deep': '#86361e', '--paper-alt': '#f7f1ec' } },
      green: { label: 'Olive', vars: { '--accent': '#55622f', '--accent-deep': '#3f4a22', '--paper-alt': '#f3f3ec' } },
      navy: { label: 'Navy', vars: { '--accent': '#1f3a5f', '--accent-deep': '#152a46', '--paper-alt': '#f2f4f7' } },
    },
    fonts: {
      classic: { label: 'Cormorant Garamond + Inter', families: [GF.cormorant, GF.inter], vars: {} },
      modern: { label: 'Fraunces + Inter', families: [GF.fraunces, GF.inter], vars: { '--font-display': `'Fraunces', ${SERIF}` } },
      friendly: { label: 'Lora + Nunito Sans', families: [GF.lora, GF.nunito], vars: { '--font-display': `'Lora', ${SERIF}`, '--font-body': `'Nunito Sans', ${SANS}` } },
    },
  },
  bold: {
    label: 'Bold (big tight headlines, white space, river teal)',
    // `derived`: softer and darker tints worked out from a custom accent colour.
    accent: {
      main: '--accent',
      deep: '--accent-deep',
      textOn: 'on-accent',
      derived: {
        '--mist': 'color-mix(in srgb, var(--accent) 16%, #fff)',
        '--dark': 'color-mix(in srgb, var(--accent) 38%, #111416)',
      },
    },
    paper: '#ffffff',
    colours: {
      default: { label: 'River teal', vars: {} },
      terracotta: { label: 'Terracotta', vars: { '--accent': '#a0452b', '--accent-deep': '#7c3420', '--mist': '#f5e6e0', '--light': '#f8f5f3', '--dark': '#3a211a' } },
      green: { label: 'Olive', vars: { '--accent': '#55622f', '--accent-deep': '#3f4a22', '--mist': '#e8ebdd', '--light': '#f5f6f2', '--dark': '#262c18' } },
      navy: { label: 'Navy', vars: { '--accent': '#24456f', '--accent-deep': '#183252', '--mist': '#dfe7f1', '--light': '#f3f5f8', '--dark': '#15233a' } },
    },
    fonts: {
      classic: { label: 'Inter Tight', families: [GF.interTight], vars: {} },
      modern: { label: 'Fraunces + Inter Tight', families: [GF.fraunces, GF.interTight], vars: { '--font-display': `'Fraunces', ${SERIF}` } },
      friendly: { label: 'Lora + Nunito Sans', families: [GF.lora, GF.nunito], vars: { '--font-display': `'Lora', ${SERIF}`, '--font-body': `'Nunito Sans', ${SANS}` } },
    },
  },
};

// Default accent per theme, used for the browser bar colour.
const ACCENT_DEFAULT = { 'made-in-bow': '#23408e', editorial: '#1f4b4f', bold: '#2f6b70' };

export const DEFAULT_THEME = 'made-in-bow';

export const themeName = (settings) => {
  const name = settings.theme || DEFAULT_THEME;
  if (!THEME_META[name]) throw new Error(`Unknown theme "${name}" in settings.yaml. Available: ${Object.keys(THEME_META).join(', ')}`);
  return name;
};

export const themeMeta = (settings) => {
  const name = themeName(settings);
  return { ...THEME_META[name], themeColor: ACCENT_DEFAULT[name] };
};

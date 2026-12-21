// Host site theme: an Astro integration that adds every page of a host website.
// The site itself only holds content (src/content), photos (public/images),
// small style overrides (src/styles/overrides.css) and its config.
//
// Installed in each site as a versioned package from the private repo
// github.com/alegolf/host-site-theme (see README).
import { fileURLToPath } from 'node:url';
import { locales, settings } from './lib/content.js';
import { themeHomePath } from './themes/index.js';

const route = (file) => fileURLToPath(new URL(`./routes/${file}`, import.meta.url));

// Languages are discovered from the content files (home.en.yaml, home.it.yaml...),
// so adding a language in the CMS is enough: no code change needed.
export const discoverLocales = () => locales();

export default function hostSiteTheme() {
  return {
    name: 'host-site-theme',
    hooks: {
      'astro:config:setup': ({ injectRoute, updateConfig }) => {
        // Point "host-theme/Home" at the chosen theme's page (theme: in settings.yaml).
        // The theme is installed as a package: let Vite compile its .astro files.
        updateConfig({
          vite: {
            resolve: { alias: { 'host-theme/Home': themeHomePath(settings()) } },
            ssr: { noExternal: ['@agcreative/host-site-theme'] },
          },
        });
        injectRoute({ pattern: '/', entrypoint: route('index.astro') });
        injectRoute({ pattern: '/[lang]', entrypoint: route('[lang].astro') });
        injectRoute({ pattern: '/404', entrypoint: route('404.astro') });
        injectRoute({ pattern: '/llms.txt', entrypoint: route('llms.txt.js') });
        injectRoute({ pattern: '/robots.txt', entrypoint: route('robots.txt.js') });
        injectRoute({ pattern: '/sitemap.xml', entrypoint: route('sitemap.xml.js') });
        injectRoute({ pattern: '/_headers', entrypoint: route('_headers.js') });
      },
    },
  };
}

import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {defineConfig, Plugin} from 'vite';

// One codebase, two websites. See sites/README.md.
//   ODT_SITE=socials  the standalone socials site
//   ODT_SITE=classes  the standalone classes site
//   not set           follows "splitIsLive" in sites/config.json:
//                     false = today's combined site, true = classes site
const config = JSON.parse(readFileSync(resolve(__dirname, 'sites/config.json'), 'utf8'));
const site = process.env.ODT_SITE || (config.splitIsLive ? 'classes' : 'both');
if (!['both', 'classes', 'socials'].includes(site)) throw new Error(`Unknown ODT_SITE "${site}"`);

// The socials site has its own page title, share preview and Google info.
const socialsHtml = (): Plugin => ({
  name: 'odt-socials-html',
  transformIndexHtml: {
    order: 'pre',
    handler: () => readFileSync(resolve(__dirname, 'sites/socials/index.html'), 'utf8')
      .replaceAll('%SOCIALS_URL%', config.socialsUrl),
  },
});

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), ...(site === 'socials' ? [socialsHtml()] : [])],
    define: {
      __ODT_SITE__: JSON.stringify(site),
      __CLASSES_URL__: JSON.stringify(config.classesUrl),
      __SOCIALS_URL__: JSON.stringify(config.socialsUrl),
    },
    publicDir: site === 'socials' ? 'sites/socials/public' : 'public',
    build: {
      outDir: site === 'socials' ? 'sites/socials/dist' : 'dist',
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify: file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});

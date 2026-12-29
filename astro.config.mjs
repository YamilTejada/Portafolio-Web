import { cp } from 'node:fs/promises';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://yamiltejada.github.io',
  base: '/Portafolio-Web',
  integrations: [{
    name: 'legacy-assets',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        // Keep the original asset paths available during the incremental migration.
        await cp(new URL('./assets/', import.meta.url), new URL('assets/', dir), { recursive: true });
      },
    },
  }],
});

// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  site: 'https://www.icon-gmbh.de',
  i18n: {
    locales: ['de', 'en'],
    defaultLocale: 'de',
    routing: {
      prefixDefaultLocale: false
    }
  },
  // Standard image optimisation plus the ICON watermark.
  image: {
    service: { entrypoint: './src/image-service.mjs' }
  },
  vite: {
    plugins: [tailwindcss()]
  }
});
import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import removeUnusedImages from './scripts/remove-unused-images.mjs';

export default defineConfig({
  integrations: [tailwind(), removeUnusedImages()],
  markdown: { shikiConfig: { theme: 'github-light-high-contrast' } },
  // Used by the feed, sitemap, canonical links and share cards.
  site: 'https://marc4data.netlify.app',
});

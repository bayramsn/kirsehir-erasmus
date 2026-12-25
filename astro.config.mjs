import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Yayına almadan önce `site` değerini gerçek adresle değiştirin: canonical, OG ve site haritası buna bağlı.
export default defineConfig({
  site: 'https://example.com',
  integrations: [sitemap()],
  prefetch: { defaultStrategy: 'hover' },
  build: { inlineStylesheets: 'auto' },
});

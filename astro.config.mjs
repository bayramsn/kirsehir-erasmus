import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Canonical, OG ve site haritası bu adresi kullanır. Vercel kendi alan adını derlemede verir; özel alan adı bağlanınca kendiliğinden değişir.
const alan = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? 'example.com';

export default defineConfig({
  site: `https://${alan}`,
  integrations: [sitemap()],
  prefetch: { defaultStrategy: 'hover' },
  build: { inlineStylesheets: 'auto' },
});

import { defineConfig } from 'astro/config';

export default defineConfig({
  // Dominio final. Sin SITE_URL se omiten la URL canónica y la imagen para compartir.
  site: process.env.SITE_URL || undefined,
  // Todo el CSS y JS sale en archivos propios: así la CSP no necesita 'unsafe-inline'.
  build: { inlineStylesheets: 'never' },
  vite: { build: { assetsInlineLimit: 0 } },
});

import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { seo } from './tools/seo.mjs';

// Çok sayfalı site: her bölüm kendi HTML dosyası, ortak kod src/ altında.
export default defineConfig({
  base: './',
  plugins: [{ name: 'core8tech-seo', apply: 'build', closeBundle: () => seo('dist') }],
  build: {
    outDir: 'dist',
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        technology: resolve(import.meta.dirname, 'technology.html'),
        games: resolve(import.meta.dirname, 'games.html'),
        advertising: resolve(import.meta.dirname, 'advertising.html'),
        privacy: resolve(import.meta.dirname, 'privacy/castle-conquest.html'),
        privacyView: resolve(import.meta.dirname, 'privacy/view.html'),
        admin: resolve(import.meta.dirname, 'admin.html'),
      },
    },
  },
});

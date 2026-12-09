// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import { AstroPWAIntegration } from '@vite-pwa/astro';
import { PWA_BACKGROUND_COLOR, PWA_THEME_COLOR } from './src/lib/pwaThemeNode';

// https://astro.build/config
export default defineConfig({
  integrations: [react(), AstroPWAIntegration({
    strategies: 'buildSW',
    // SW non minifie : l'injection de self.__WB_MANIFEST est elaguee a la minification (voir ADR buildSW).
    minify: false,
    registerType: 'autoUpdate',
    injectRegister: false,
    buildSW: {
      swSrc: 'src/pwa/sw.ts',
      // Precache restreint (ADR precache-restreint) : JS/CSS applicatifs, manifeste,
      // icones, sprites. JAMAIS agadir.pmtiles, ni les glyphes (a la demande), ni les pages.
      // Le manifeste et les icones du manifeste sont ajoutes par le plugin : ne pas les repeter ici (doublons).
      globPatterns: ['_astro/**/*.{js,css}', 'map-assets/sprites/**/*.{png,json}', 'icons/apple-touch-icon.png', 'icons/pictogramme-v9-1*.svg', '*/hors-ligne/index.html'],
      globIgnores: ['**/agadir.pmtiles', 'map-assets/fonts/**', 'fr/lieu/**', 'ar/lieu/**', 'de/lieu/**', 'en/lieu/**', 'pl/lieu/**', 'ru/lieu/**', 'zgh/lieu/**'],
    },
    manifest: {
      name: 'Carte Agadir',
      short_name: 'Agadir',
      id: '/',
      lang: 'fr',
      start_url: '/',
      display: 'standalone',
      background_color: PWA_BACKGROUND_COLOR,
      theme_color: PWA_THEME_COLOR,
      icons: [
        { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
        { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
      ]
    }
  })],

  vite: {
    plugins: [tailwindcss()]
  }
});

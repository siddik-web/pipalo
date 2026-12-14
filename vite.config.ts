import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: process.env.BASE_PATH ?? '/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Pipalo',
        short_name: 'Pipalo',
        description: 'Gentle learning games for ages 2 to 8',
        theme_color: '#7CC4FF',
        background_color: '#EAF6FF',
        display: 'standalone',
        orientation: 'any',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }
        ]
      },
      workbox: {
        // The animal and piano sounds are small, so they are stored at install for offline play.
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}', 'sounds/**/*.mp3'],
        runtimeCaching: [
          // Voice clips: cache on first play, then serve from the device (instant, and works offline).
          { urlPattern: ({ url }) => /\/audio\/.+\.mp3$/.test(url.pathname), handler: 'CacheFirst',
            options: { cacheName: 'pipalo-voice', rangeRequests: true, cacheableResponse: { statuses: [0, 200] }, expiration: { maxEntries: 900, maxAgeSeconds: 60 * 60 * 24 * 90 } } },
          { urlPattern: ({ url }) => /\/audio\/manifest\.json$/.test(url.pathname), handler: 'StaleWhileRevalidate', options: { cacheName: 'pipalo-voice-manifest' } }
        ]
      }
    })
  ]
});

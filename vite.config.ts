import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      // Prompt strategy: a new service worker waits until the player chooses
      // to reload, so an update never interrupts an active game session.
      registerType: 'prompt',
      manifest: {
        name: 'MazeVerse 3D',
        short_name: 'MazeVerse',
        description:
          'An immersive 3D maze exploration and algorithm visualization game.',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'any',
        theme_color: '#050814',
        background_color: '#050814',
        icons: [
          {
            src: '/icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/icons/icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        // Precache the full application shell (HTML/JS/CSS/icons/manifest).
        globPatterns: ['**/*.{js,css,html,svg,png,webmanifest}'],
        // The main JS bundle is ~1.24 MB; keep it safely under the limit.
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        // Offline navigations fall back to the cached shell.
        navigateFallback: '/index.html',
        cleanupOutdatedCaches: true,
      },
      // No service worker in development.
      devOptions: {
        enabled: false,
      },
    }),
  ],
})

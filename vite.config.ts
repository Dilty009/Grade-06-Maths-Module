import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import { viteSingleFile } from 'vite-plugin-singlefile'

// `--mode single` packs everything into one HTML file for sharing a preview.
export default defineConfig(({ mode }) => {
  const single = mode === 'single'
  return {
    base: './',
    build: { outDir: single ? 'dist-single' : 'dist', chunkSizeWarningLimit: 1200 },
    plugins: [
      react(),
      single
        ? viteSingleFile()
        : VitePWA({
            registerType: 'autoUpdate',
            includeAssets: ['icon.svg'],
            workbox: { globPatterns: ['**/*.{js,css,html,svg,woff2}'] },
            manifest: {
              name: '6 ශ්‍රේණිය ගණිතය',
              short_name: 'ගණිතය 6',
              lang: 'si',
              display: 'standalone',
              background_color: '#bfe6ee',
              theme_color: '#0d5c63',
              icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }],
            },
          }),
    ],
  }
})

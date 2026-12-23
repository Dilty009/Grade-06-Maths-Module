import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { FULL, MARK, MARK_BOX } from './src/brand/paths'

/** Writes the logo into the welcome in index.html, from the same lines that the app uses. */
const brand = {
  name: 'brand',
  transformIndexHtml: (html: string) => html
    .replace('<!--brand:mark-->', `<svg viewBox="0 0 ${MARK_BOX.join(' ')}" aria-hidden="true">${MARK.map((d) => `<path d="${d}"/>`).join('')}</svg>`)
    // Only the name out of the full logo, without the line below it.
    .replace('<!--brand:name-->', `<svg class="name" viewBox="410 54 1637 175" role="img" aria-label="The Maths Class"><path fill-rule="evenodd" d="${FULL.name}"/></svg>`),
}

// `--mode single` packs everything into one HTML file for sharing a preview.
export default defineConfig(({ mode }) => {
  const single = mode === 'single'
  return {
    base: './',
    build: {
      outDir: single ? 'dist-single' : 'dist', chunkSizeWarningLimit: 1200,
      // The pictures of the welcome are written into index.html, so that it is whole while the app still loads.
      assetsInlineLimit: (file) => file.includes('/welcome-') && file.endsWith('.webp') ? true : undefined,
    },
    plugins: [
      react(),
      brand,
      single
        ? viteSingleFile()
        : VitePWA({
            registerType: 'autoUpdate',
            includeAssets: ['icon.svg', 'apple-touch-icon.png'],
            workbox: { globPatterns: ['**/*.{js,css,html,svg,woff2}'] },
            manifest: {
              name: 'The Maths Class · 6 ශ්‍රේණිය ගණිතය',
              short_name: 'The Maths Class',
              lang: 'si',
              display: 'standalone',
              background_color: '#14114a',
              theme_color: '#14114a',
              icons: [
                { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
                { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
                { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
              ],
            },
          }),
    ],
  }
})

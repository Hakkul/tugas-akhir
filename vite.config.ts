import { fileURLToPath, URL } from 'node:url' //default node js untuk mengubah lokasi file/folder menjadi jalur pasth
import vue from '@vitejs/plugin-vue' // plugin agar vite membaca file .vue
import { defineConfig } from 'vite' // konfigurasi vite dengan aturan typscript
import { cloudflare } from '@cloudflare/vite-plugin' // plugin yang menyatukan backend dan frontend

// https://vite.dev/config/
export default defineConfig({
  //mengaktifkan plugin frontend (vue) dengan backend(cloudflare) secara bersamaan
  plugins: [vue(), cloudflare()
  ],

  resolve: {
    alias: {
      // membuat jalan simbol '@' otomatis mengarah ke '/src'
      '@': fileURLToPath(new URL('/src', import.meta.url))
    }
  }
})

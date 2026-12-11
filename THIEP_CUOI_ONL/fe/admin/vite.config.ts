import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: true,
    port: 5184,
    strictPort: true,
    proxy: {
      '/api/v1': { target: 'http://127.0.0.1:8093', changeOrigin: true },
    },
  },
  preview: {
    port: 5184,
    strictPort: true,
    proxy: {
      '/api/v1': { target: 'http://127.0.0.1:8093', changeOrigin: true },
    },
  },
})

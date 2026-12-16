import { catalogChunks } from './tooling/catalogChunks.js'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'
import { legacyTemplatesMiddlewarePlugin } from './tooling/legacyTemplatesPlugin.js'
import { editorManifestPlugin } from './tooling/editorManifestPlugin.js'
import { invitationSharePlugin } from './tooling/invitationSharePlugin.js'

const projectRoot = fileURLToPath(new URL('.', import.meta.url))

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, projectRoot, '')
  const publicOrigin = process.env.LOVEA_PUBLIC_ORIGIN || env.LOVEA_PUBLIC_ORIGIN || env.VITE_PUBLIC_ORIGIN || ''
  return {
  plugins: [catalogChunks(), invitationSharePlugin(projectRoot, publicOrigin), legacyTemplatesMiddlewarePlugin(projectRoot), editorManifestPlugin(projectRoot), react(), tailwindcss()],
  server: {
    host: true,
    port: 5183,
    strictPort: true,
    fs: {
      // Preserve Vite 8's defaults when extending this array.
      deny: ['.env', '.env.*', '*.{crt,pem,key,p12,pfx,cer,der}', '.npmrc', '.yarnrc.yml', '**/.git/**', '**/client_secret*.json', '**/.jwt-local-secret', '**/uploads-private/**', '**/.tmp-*/**'],
    },
    proxy: {
      // Keep OAuth authorization, callback and its HttpOnly session on the
      // public frontend origin. The registered redirect URI uses port5183.
      '/oauth2': { target: 'http://127.0.0.1:8093', changeOrigin: false },
      '/login/oauth2': { target: 'http://127.0.0.1:8093', changeOrigin: false },
      '/api/v1': {
        target: 'http://127.0.0.1:8093',
        changeOrigin: true,
      },
      '/uploads': {
        target: 'http://127.0.0.1:8093',
        changeOrigin: true,
      },
    },
  },
  preview: {
    port: 5183,
    strictPort: true,
  },
  }
})

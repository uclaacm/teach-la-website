import react from '@vitejs/plugin-react'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

const projectRoot = path.dirname(fileURLToPath(import.meta.url))
const sharedDir = path.resolve(projectRoot, '../shared')

export default defineConfig({
  plugins: [react()],
  base: '/auth/',
  resolve: {
    alias: {
      '@shared': sharedDir,
    },
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    allowedHosts: true,
    fs: {
      allow: [projectRoot, sharedDir, '/usr/src/shared'],
    },
    hmr: {
      protocol: 'ws',
      host: 'localhost',
      clientPort: 80,
    },
  },
})

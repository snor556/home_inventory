import { defineConfig } from 'vite'
import fs from 'node:fs'

// Read PORT from backend/.env so the dev proxy points at the right backend port.
function getBackendPort() {
  try {
    const envFile = fs.readFileSync(new URL('../backend/.env', import.meta.url), 'utf8')
    const match = envFile.match(/^\s*PORT\s*=\s*(\d+)/m)
    if (match) return match[1]
  } catch {
    // Fall back to a sensible default if backend/.env is missing.
  }
  return '5000'
}

export default defineConfig({
  server: {
    proxy: {
      '/api': {
        target: `http://localhost:${getBackendPort()}`,
        changeOrigin: true,
      },
    },
  },
})

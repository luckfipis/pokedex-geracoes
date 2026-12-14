import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  // No GitHub Pages o site fica em uma subpasta; no computador, na raiz.
  base: process.env.BASE_PATH ?? '/',
  plugins: [react()],
  test: { setupFiles: './src/test-setup.ts', testTimeout: 20000 },
})

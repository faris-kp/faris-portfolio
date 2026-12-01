import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Production build disables source maps so original .tsx files are not exposed in DevTools.
export default defineConfig({
  plugins: [react()],
  base: process.env.VITE_BASE_PATH || '/',
  build: {
    sourcemap: false,
  },
})

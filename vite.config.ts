import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The API lives on :4000. We proxy /api (and /uploads) through the Vite dev
// server so the browser talks to a single origin — this keeps auth cookies
// first-party and avoids CORS entirely in development.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:4000',
      '/uploads': 'http://localhost:4000',
    },
  },
})

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Dev-only: proxy /api to the local Go server so `npm run dev` works.
// In the container the Go server serves both the build and /api, so no proxy is used.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:8080',
    },
  },
})

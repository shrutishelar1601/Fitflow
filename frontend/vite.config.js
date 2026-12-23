import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // While developing, send /api requests to the FitFlow server (FastAPI).
    proxy: { '/api': 'http://127.0.0.1:8000' },
  },
})

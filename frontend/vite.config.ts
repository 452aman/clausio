import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 5200, proxy: { '/api': { target: process.env.API_TARGET ?? 'http://localhost:8002', changeOrigin: true, secure: true } } },
})

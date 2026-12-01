import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

const apiProxy = {
  '/api': {
    target: 'http://127.0.0.1:8000',
    changeOrigin: true,
  },
}

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Pre-bundle the PDF engine at server start instead of on first click, so a
  // slow link never waits on an on-demand dependency transform.
  optimizeDeps: {
    include: ['pdf-lib'],
  },
  server: {
    proxy: apiProxy,
  },
  preview: {
    proxy: apiProxy,
  },
  build: {
    // pdf-lib stays in its own lazily-loaded chunk; raise the warning ceiling so
    // the build log stays readable.
    chunkSizeWarningLimit: 900,
  },
})

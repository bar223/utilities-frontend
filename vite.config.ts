import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const proxy = {
  '/api': { target: 'http://127.0.0.1:8090', changeOrigin: true },
  '/s3': { target: 'http://127.0.0.1:9000', changeOrigin: true, rewrite: (path: string) => path.slice(3) },
}

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  base: mode === 'pages' ? '/utilities-frontend/' : '/',
  build: { outDir: mode === 'pages' ? 'dist-pages' : 'dist' },
  server: {
    host: '127.0.0.1', port: 3000, strictPort: true,
    proxy,
  },
  preview: { proxy: mode === 'pages' ? {} : proxy },
}))

import { defineConfig } from 'vite'
import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  base: process.env.VITE_BASE_PATH || './',
  build: {
    rollupOptions: {
      output: {
        // Disable code splitting（維持單檔輸出，相容 GitHub Pages 相對路徑部署；
        // 代價：pptxgenjs 進主包，20261229 實測 782KB / gzip 239KB，可接受）
        codeSplitting: false,
      },
    },
  },
})

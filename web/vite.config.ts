import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// dev 时 /api 代理到本机 NestJS（端口 3001），生产环境由 Nginx 转发
// base: './' + hash 路由 + iife 输出，配合 npm run inline 可以产出可双击的单文件
export default defineConfig({
  base: './',
  plugins: [vue()],
  server: {
    port: 5177,
    host: '127.0.0.1',
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:3001',
        changeOrigin: false
      }
    }
  },
  build: {
    outDir: 'dist',
    assetsInlineLimit: 8192,
    rollupOptions: {
      output: {
        format: 'iife',
        inlineDynamicImports: true
      }
    }
  }
})

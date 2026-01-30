import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // base 配置：使用相对路径 './' 确保 COS 静态托管兼容性
  // 如果配置了自定义 CDN 域名，则使用 CDN 域名
  base: process.env.VITE_CDN_URL || './',
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@components': path.resolve(__dirname, './src/components'),
      '@pages': path.resolve(__dirname, './src/pages'),
      '@hooks': path.resolve(__dirname, './src/hooks'),
      '@services': path.resolve(__dirname, './src/services'),
      '@store': path.resolve(__dirname, './src/store'),
      '@utils': path.resolve(__dirname, './src/utils'),
      '@styles': path.resolve(__dirname, './src/styles'),
    },
  },
  server: {
    port: 3000,
    open: true,
  },
  build: {
    // 构建输出目录
    outDir: 'dist',
    // 生成源码映射文件（便于调试）
    sourcemap: false,
    // 构建时压缩代码
    minify: 'terser',
    // 分包策略
    rollupOptions: {
      output: {
        // 手动分包
        manualChunks: {
          // React 相关库
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          // UI 组件库
          'ui-vendor': ['framer-motion'],
          // 编辑器
          'editor-vendor': ['@tiptap/react', '@tiptap/starter-kit'],
          // 其他第三方库
          'vendor': ['axios', '@supabase/supabase-js', 'zustand'],
        },
        // 资源文件命名（带 hash，便于缓存）
        chunkFileNames: 'assets/js/[name]-[hash].js',
        entryFileNames: 'assets/js/[name]-[hash].js',
        assetFileNames: 'assets/[ext]/[name]-[hash].[ext]',
      },
    },
    // chunk 大小警告限制（KB）
    chunkSizeWarningLimit: 1000,
  },
})

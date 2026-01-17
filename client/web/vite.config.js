import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  base: "./", 
  plugins: [react()],
  resolve: {
    alias: {
      // Add these specific aliases
      'react-router': path.resolve(__dirname, 'node_modules/react-router'),
      'react-router-dom': path.resolve(__dirname, 'node_modules/react-router-dom'),
      'react-router/dom': path.resolve(__dirname, 'node_modules/react-router-dom') // Critical fix
    }
  },
  optimizeDeps: {
    include: [
      'react-router',
      'react-router-dom',
      'react-router-dom/client'
    ]
  },
  build: {
    commonjsOptions: {
      include: [/node_modules/], // Process CJS deps in node_modules
      transformMixedEsModules: true
    },
    outDir: './dist',
    emptyOutDir: true,
    rollupOptions: {
      input: path.resolve(__dirname, 'index.html'),
      output: {
        manualChunks: {
          react: ['react', 'react-dom'],
          router: ['react-router-dom']
        }
      }
    },
  },
  preview: {
    allowedHosts: ['cms-frontend-vy64.onrender.com'],
    headers: {
      'Cache-Control': 'no-cache',
    },
    port: process.env.PORT || 4173,
    host: true,
    strictPort: true
  }
})
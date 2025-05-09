import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: './dist',
    emptyOutDir: true,
    copyPublicDir: true, // Ensures public/_redirects is copied
    rollupOptions: {
      // 1. Ensure it's not accidentally externalized
      external: [
        // Don't include react-router-dom here
      ],
      
      // 2. Explicit dependency handling
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom'],
          'router-vendor': ['react-router-dom']
        }
      }
    },
  },
  resolve: {
    alias: {
      "@shared": path.resolve(__dirname, "../../shared"),
      react: path.resolve("./node_modules/react"), // ✅ Ensure only one React instance
    },
    extensions: [".js", ".jsx"], // ✅ Ensure JSX is processed
    preserveSymlinks: true, // ✅ Important for shared components
  },
  server: {
    fs: {
      strict: false, // ✅ Allow access to files outside project root
      allow: [path.resolve(__dirname, "../../shared")], // ✅ Explicitly allow shared folder
    },
    historyApiFallback: true
  },
  optimizeDeps: {
    include: ["react", "react-dom", "react-router-dom"], // ✅ Ensure dependencies are optimized
  },
});

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

export default defineConfig({
  base: '/',
  plugins: [react()],
  build: {
    rollupOptions: {
      // 1. Ensure it's not accidentally externalized
      external: [
        "react-router-dom"
      ],
    }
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
  },
  optimizeDeps: {
    include: ["react", "react-dom", "react-router-dom"], // ✅ Ensure dependencies are optimized
  },
});

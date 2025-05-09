import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

export default defineConfig({
  root: path.resolve(__dirname, './'),
  plugins: [react()],
  build: {
    outDir: './dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, 'index.html'),
        // Add other HTML entries if needed
      }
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
    historyApiFallback: true
  },
  optimizeDeps: {
    include: ["react", "react-dom"], // ✅ Ensure dependencies are optimized
  },
});

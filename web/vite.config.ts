import path from "path";
import { createRequire } from "node:module";
import { defineConfig, normalizePath } from "vite";
import react from "@vitejs/plugin-react";
import { viteStaticCopy } from "vite-plugin-static-copy";

const require = createRequire(import.meta.url);
const pdfjsDistPath = path.dirname(require.resolve("pdfjs-dist/package.json"));

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    viteStaticCopy({
      targets: [
        {
          src: normalizePath(path.join(pdfjsDistPath, "cmaps", "*")),
          dest: "cmaps",
        },
        {
          src: normalizePath(path.join(pdfjsDistPath, "standard_fonts", "*")),
          dest: "standard_fonts",
        },
      ],
    }),
  ],
  server: {
    port: 8001,
    proxy: {
      "/api": {
        target: "http://127.0.0.1:2000",
        changeOrigin: true,
        secure: false,
      },
      "/static": {
        target: "http://127.0.0.1:2002",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/static/, "/resource"),
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
    },
  },
});

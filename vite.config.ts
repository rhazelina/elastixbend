import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

export default defineConfig({
  root: "playground",
  server: {
    port: 5173,
    fs: { allow: [".."] },
  },
  resolve: {
    alias: {
      elastixbend: fileURLToPath(new URL("./src/index.ts", import.meta.url)),
    },
  },
  build: {
    outDir: "../playground-dist",
    emptyOutDir: true,
    rollupOptions: {
      input: {
        index: fileURLToPath(new URL("./playground/index.html", import.meta.url)),
        edge: fileURLToPath(new URL("./playground/edge.html", import.meta.url)),
        edgeX: fileURLToPath(new URL("./playground/edge-x.html", import.meta.url)),
        drag: fileURLToPath(new URL("./playground/drag.html", import.meta.url)),
        nested: fileURLToPath(new URL("./playground/nested.html", import.meta.url)),
        lenis: fileURLToPath(new URL("./playground/interop-lenis.html", import.meta.url)),
        framer: fileURLToPath(new URL("./playground/interop-framer.html", import.meta.url)),
        gsap: fileURLToPath(new URL("./playground/interop-gsap.html", import.meta.url)),
        surface: fileURLToPath(new URL("./playground/surface.html", import.meta.url)),
        scrollIndicator: fileURLToPath(new URL("./playground/scroll-indicator.html", import.meta.url)),
      },
    },
  },
});

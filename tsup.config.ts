import { defineConfig } from "tsup";

export default defineConfig({
  entry: {
    index: "src/index.ts",
    react: "src/react.tsx",
    debug: "src/debug.ts",
    "scroll-indicator": "src/scroll-indicator.ts",
  },
  format: ["esm"],
  target: "es2020",
  dts: true,
  clean: true,
  treeshake: true,
  sourcemap: true,
  external: ["react", "react-dom"],
});

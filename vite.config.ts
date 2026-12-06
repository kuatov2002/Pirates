import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  server: { port: 5173, strictPort: true },
  build: { target: "es2022", assetsInlineLimit: 0 },
  worker: { format: "es" }, // (the music worker loads ZzFX with a top-level await)
  test: { include: ["tests/**/*.test.ts"] },
} as never);

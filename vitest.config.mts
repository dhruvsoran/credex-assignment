import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
      // Guards against client imports at build time. It has nothing to check in tests.
      "server-only": path.resolve(import.meta.dirname, "tests/empty.ts"),
    },
  },
  // Starting Postgres in WebAssembly can be slow on a busy CI machine.
  test: { include: ["tests/**/*.test.ts"], testTimeout: 20_000, hookTimeout: 20_000 },
});

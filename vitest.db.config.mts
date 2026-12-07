import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Integration tests against a real local PostgreSQL. Run with `npm run test:db`.
export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    include: ["src/**/*.db.test.ts"],
    environment: "node",
    globalSetup: ["./src/db/test/global-setup.ts"],
    fileParallelism: false,
    testTimeout: 20_000,
    hookTimeout: 60_000,
  },
});

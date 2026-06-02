import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    globals: true,
    exclude: ["tests/visual/**", "node_modules/**", "dist/**"]
  }
});

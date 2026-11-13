import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    globalSetup: ["./tests/integration/global-setup.js"],
    setupFiles: ["./tests/integration/setup.js"],
    include: ["tests/integration/**/*.test.js"],
    // Todas las pruebas comparten el mismo proyecto Supabase de pruebas
    // (ver .env.test.example): corren en serie para no pisarse entre sí.
    fileParallelism: false,
    testTimeout: 15000,
    hookTimeout: 20000,
  },
});

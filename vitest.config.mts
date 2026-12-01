import { configDefaults, defineConfig } from "vitest/config";

const integrationTests = "tests/integration/**/*.test.{ts,tsx}";

export default defineConfig({
  test: {
    environment: "node",
    projects: [
      {
        resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
        test: {
          name: "unitarios",
          include: ["src/**/*.test.{ts,tsx}", "tests/**/*.test.{ts,tsx}"],
          exclude: [...configDefaults.exclude, integrationTests],
        },
      },
      {
        test: {
          name: "integracao",
          include: [integrationTests],
          fileParallelism: false,
          testTimeout: 30000,
        },
      },
    ],
  },
});
import { fileURLToPath } from "node:url";

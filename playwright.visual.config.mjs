import { defineConfig } from "@playwright/test";
import journeys from "./playwright.config.mjs";

// Executar separadamente, com as mesmas contas e os mesmos perfis da regressão.
export default defineConfig({
  ...journeys,
  testMatch: "design-review.mjs",
  outputDir: "test-results/visual",
  retries: 0,
});

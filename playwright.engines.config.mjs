import {defineConfig,devices} from "@playwright/test";
import journeys from "./playwright.config.mjs";

export default defineConfig({
  ...journeys,timeout:90000,retries:0,
  outputDir:"test-results/engines",
  projects:[
    {name:"firefox-desktop",use:{...devices["Desktop Firefox"],viewport:{width:1440,height:900}}},
    {name:"webkit-mobile",use:{...devices["iPhone 13"],browserName:"webkit"}},
  ],
});

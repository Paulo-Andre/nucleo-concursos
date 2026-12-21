import { defineConfig } from "@playwright/test";
import journeys from "./playwright.config.mjs";

export default defineConfig({
  ...journeys,
  testMatch:"devices.mjs",
  outputDir:"test-results/devices",
  retries:0,
  projects:[
    ...journeys.projects,
    {name:"chromium-tablet",use:{browserName:"chromium",hasTouch:true,isMobile:true,viewport:{width:768,height:1024}}},
  ],
});

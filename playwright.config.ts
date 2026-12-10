import { defineConfig, devices } from "@playwright/test";

// Browser tests against the real static build (npm run build first, or npm run check).
// Runs in the installed Microsoft Edge (channel "msedge"), so no browser download is needed.
// The GPU flags let the dive's WebGL scene run headless; the reduced-motion project covers the still fallback.
const gpu = { launchOptions: { args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] } };

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 60_000,
  fullyParallel: true,
  retries: 1,
  reporter: [["list"]],
  use: { baseURL: "http://localhost:4174", channel: "msedge", trace: "off", ...gpu },
  webServer: { command: "npx serve out -l 4174 --no-request-logging", url: "http://localhost:4174", reuseExistingServer: true, timeout: 60_000 },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Edge"], viewport: { width: 1440, height: 900 }, channel: "msedge", ...gpu } },
    { name: "phone", use: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1, channel: "msedge", ...gpu } },
    { name: "reduced-motion", use: { viewport: { width: 1280, height: 800 }, reducedMotion: "reduce", channel: "msedge" } },
  ],
});

import { defineConfig } from "@playwright/test"

/** E2E sur dist/ (build statique), servi par un serveur local. Chrome systeme : CHROME_PATH pour changer. */
export default defineConfig({
  testDir: "e2e",
  timeout: 90_000,
  retries: 0,
  reporter: [["list"]],
  use: {
    baseURL: "http://localhost:4175",
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    launchOptions: {
      executablePath: process.env.CHROME_PATH ?? "/usr/bin/google-chrome",
      args: ["--no-sandbox", "--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--ignore-gpu-blocklist"],
    },
  },
  webServer: { command: "node tests-e2e/serve-dist.mjs 4175", url: "http://localhost:4175/fr/", reuseExistingServer: false, timeout: 30_000 },
})

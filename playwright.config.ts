import { defineConfig } from '@playwright/test';

const PORT = 4174;

// Testerna körs mot den byggda sidan, så att även CSP:n och produktionsbygget testas.
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  timeout: 30_000,
  expect: { timeout: 5_000 },
  reporter: 'list',
  use: {
    baseURL: `http://localhost:${PORT}/D365MockupTool/`,
    browserName: 'chromium',
    viewport: { width: 1600, height: 900 },
    locale: 'en-US',
    screenshot: 'only-on-failure',
    trace: 'off',
  },
  webServer: {
    command: `npm run build && node node_modules/vite/bin/vite.js preview --port ${PORT} --strictPort`,
    port: PORT,
    reuseExistingServer: false,
  },
});

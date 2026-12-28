import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  timeout: 40000,
  fullyParallel: true,
  workers: 4, // each page draws 3D; more at once starve each other
  use: { baseURL: 'http://localhost:4173' },
  webServer: { command: 'npm run build && npm run preview', url: 'http://localhost:4173', reuseExistingServer: false, timeout: 60000 },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 }, launchOptions: { args: ['--use-angle=metal', '--ignore-gpu-blocklist'] } } },
    { name: 'phone', use: { ...devices['iPhone 14'] } },
  ],
});

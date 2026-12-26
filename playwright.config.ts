import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  timeout: 120000,
  expect: { timeout: 18000 },
  workers: 1,
  use: {
    actionTimeout: 10000,
    baseURL: 'http://127.0.0.1:4173/Portfolio/',
    launchOptions: { args: ['--enable-unsafe-swiftshader'], executablePath: process.env.CHROMIUM_PATH },
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --base=/Portfolio/ --strictPort',
    url: 'http://127.0.0.1:4173/Portfolio/',
    reuseExistingServer: !process.env.CI,
  },
})

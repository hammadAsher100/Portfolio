import { defineConfig } from '@playwright/test'
import base from './playwright.config'
export default defineConfig({
  ...base,
  testMatch: '**/compat.spec.ts',
  use: { baseURL: base.use?.baseURL },
  projects: [
    { name: 'firefox', use: { browserName: 'firefox' } },
    { name: 'webkit', use: { browserName: 'webkit' } },
    ...(process.platform === 'win32'
      ? ['chrome', 'msedge'].map((channel) => ({
          name: channel,
          use: { channel, browserName: 'chromium' as const },
        }))
      : []),
  ],
})

import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  // El runner conserva el resultado y sus adjuntos aunque falle una aserción.
  reporter: [['list'], ['html', { open: 'never' }]],
  timeout: 45_000,
  expect: { timeout: 10_000 },
  projects: [
    {
      name: 'e2e',
      testMatch: '**/*.e2e.spec.ts',
      use: {
        browserName: 'chromium',
        baseURL: 'https://www.saucedemo.com',
        screenshot: 'only-on-failure',
        trace: 'retain-on-failure',
      },
    },
    {
      name: 'api',
      testMatch: '**/*.api.spec.ts',
      use: { baseURL: 'https://api.demoblaze.com' },
    },
  ],
});


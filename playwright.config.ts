import { defineConfig, devices } from '@playwright/test';
import { withBase } from './src/i18n/routing';

const PORT = 4390;
const LIVE_ORIGIN = process.env['PLAYWRIGHT_ORIGIN']?.replace(/\/+$/, '');
const LOCAL_ORIGIN = `http://127.0.0.1:${PORT}`;
const ORIGIN = LIVE_ORIGIN ?? LOCAL_ORIGIN;

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env['CI']),
  retries: 0,
  reporter: 'list',
  use: {
    baseURL: ORIGIN,
    trace: 'off',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
  ],
  ...(LIVE_ORIGIN
    ? {}
    : {
        webServer: {
          command: `npm run preview -- --no-background --ignore-lock --host 127.0.0.1 --port ${PORT}`,
          url: `${LOCAL_ORIGIN}${withBase('/')}`,
          reuseExistingServer: !process.env['CI'],
        },
      }),
});

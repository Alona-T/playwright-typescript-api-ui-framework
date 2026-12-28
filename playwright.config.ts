import { defineConfig, devices } from '@playwright/test';
import { environments } from './config/environments';
import { selectedEnvName } from './core/environment';

const envName = selectedEnvName();
const onCi = Boolean(process.env.CI);

export default defineConfig({
  fullyParallel: true,
  forbidOnly: onCi,
  // Two workers and one retry on CI: the demo shop is a shared public site.
  workers: 2,
  retries: onCi ? 1 : 0,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [
    ['list'],
    [
      'allure-playwright',
      {
        resultsDir: 'allure-results',
        // Only named steps and API calls. Playwright's own steps are in the trace of a failed test,
        // and would show typed passwords in the report.
        detail: false,
        environmentInfo: {
          Environment: envName,
          UI: environments[envName].uiUrl,
          API: environments[envName].apiUrl,
          Node: process.version,
        },
      },
    ],
  ],
  use: {
    testIdAttribute: 'data-test',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'api', testDir: 'api/tests' },
    { name: 'ui', testDir: 'ui/tests', use: devices['Desktop Chrome'] },
  ],
});

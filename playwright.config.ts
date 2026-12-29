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
    ['./core/contract-reporter.ts', { strict: process.env.CONTRACT_STRICT === 'true' }],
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
    // When a health check fails, the tests that need that part of the shop do not start.
    { name: 'api-health', testDir: 'health', testMatch: 'api.setup.ts' },
    { name: 'ui-health', testDir: 'health', testMatch: 'ui.setup.ts' },
    { name: 'api', testDir: 'api/tests', dependencies: ['api-health'] },
    {
      name: 'ui',
      testDir: 'ui/tests',
      use: devices['Desktop Chrome'],
      dependencies: ['api-health', 'ui-health'],
    },
  ],
});

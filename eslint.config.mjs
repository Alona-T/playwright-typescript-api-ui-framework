import playwright from 'eslint-plugin-playwright';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

export default defineConfig(
  {
    ignores: [
      'api/contract',
      'allure-report',
      'allure-results',
      'playwright-report',
      'test-results',
    ],
  },
  {
    files: ['**/*.ts'],
    extends: [tseslint.configs.recommendedTypeChecked],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
  },
  {
    files: ['**/tests/**/*.ts'],
    extends: [playwright.configs['flat/recommended']],
    rules: {
      'playwright/expect-expect': ['error', { assertFunctionNames: ['confirmPayment'] }],
      // Skips here depend on the environment and always give a reason.
      'playwright/no-skipped-test': ['error', { allowConditional: true }],
    },
  },
  {
    // Also for page objects and fixtures, where most of the selectors and waits are.
    files: ['**/tests/**/*.ts', '**/fixtures/**/*.ts', 'ui/pages/**/*.ts', 'health/**/*.ts'],
    plugins: playwright.configs['flat/recommended'].plugins,
    rules: {
      // Unreliable waits and clicks: wait for a state with a web-first assertion instead.
      'playwright/no-wait-for-timeout': 'error',
      'playwright/no-wait-for-selector': 'error',
      'playwright/no-networkidle': 'error',
      'playwright/no-force-option': 'error',
      'playwright/no-element-handle': 'error',
      'playwright/no-page-pause': 'error',
      'playwright/missing-playwright-await': 'error',
      // Fragile selectors: prefer getByRole and getByTestId.
      'playwright/prefer-native-locators': ['error', { testIdAttribute: 'data-test' }],
      'playwright/no-raw-locators': 'warn',
      'playwright/no-nth-methods': 'warn',
    },
  },
);

/** Saved copy of the published specification. Refresh it with `npm run contract:update`. */
const file = 'api/contract/openapi.json';

/**
 * The environments that the tests can run against. Add a new one here and choose it with TEST_ENV.
 * No secrets: the admin login comes from .env or GitHub secrets.
 */
export const environments = {
  /** The application on your own computer. */
  local: {
    uiUrl: 'http://localhost:4200',
    apiUrl: 'http://localhost:8091',
    apiSpec: { file, url: 'http://localhost:8091/docs?api-docs.json' },
  },
  /** The public Toolshop. */
  qa: {
    uiUrl: 'https://practicesoftwaretesting.com',
    apiUrl: 'https://api.practicesoftwaretesting.com',
    apiSpec: { file, url: 'https://api.practicesoftwaretesting.com/docs?api-docs.json' },
  },
} as const;

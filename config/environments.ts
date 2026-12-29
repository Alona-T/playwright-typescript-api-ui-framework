/** Saved copy of the published specification. Refresh it with `npm run contract:update`. */
const file = 'api/contract/openapi.json';

/** No secrets here: the admin login comes from .env or GitHub secrets. */
export const environments = {
  /** Toolshop in Docker, see https://github.com/testsmith-io/practice-software-testing */
  local: {
    uiUrl: 'http://localhost:4200',
    apiUrl: 'http://localhost:8091',
    apiSpec: { file, url: 'http://localhost:8091/docs?api-docs.json' },
  },
  qa: {
    uiUrl: 'https://practicesoftwaretesting.com',
    apiUrl: 'https://api.practicesoftwaretesting.com',
    apiSpec: { file, url: 'https://api.practicesoftwaretesting.com/docs?api-docs.json' },
  },
  /** A second public copy of the shop, with extra features for a training and its own specification. */
  training: {
    uiUrl: 'https://holtesting.practicesoftwaretesting.com',
    apiUrl: 'https://api-holtesting.practicesoftwaretesting.com',
  },
} as const;

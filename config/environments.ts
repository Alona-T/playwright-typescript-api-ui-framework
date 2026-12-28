/** No secrets here: the admin login comes from .env or GitHub secrets. */
export const environments = {
  /** Toolshop in Docker, see https://github.com/testsmith-io/practice-software-testing */
  local: {
    uiUrl: 'http://localhost:4200',
    apiUrl: 'http://localhost:8091',
  },
  qa: {
    uiUrl: 'https://practicesoftwaretesting.com',
    apiUrl: 'https://api.practicesoftwaretesting.com',
  },
  /** A second public copy of the shop, with extra features for a training. */
  training: {
    uiUrl: 'https://holtesting.practicesoftwaretesting.com',
    apiUrl: 'https://api-holtesting.practicesoftwaretesting.com',
  },
} as const;

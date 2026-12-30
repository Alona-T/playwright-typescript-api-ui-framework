# Playwright API and UI test framework in TypeScript

[![Tests](https://github.com/Alona-T/playwright-typescript-api-ui-framework/actions/workflows/tests.yml/badge.svg?branch=main)](https://github.com/Alona-T/playwright-typescript-api-ui-framework/actions/workflows/tests.yml)

**[See the latest Allure report](https://alona-t.github.io/playwright-typescript-api-ui-framework/)**, published by CI after each run on `main`.

API and UI tests for [Toolshop](https://practicesoftwaretesting.com), a public demo shop built for
test automation practice. Every API call lands in the Allure report with its request, response and
a cURL command, for API tests and for the calls the browser makes in UI tests.

**Stack:** TypeScript, Playwright Test, OpenAPI with Ajv and generated types, Faker, Allure 3, GitHub Actions.

## Structure

```
api/
  services/          one class per API resource, one method per request
  contract/          OpenAPI specification of the shop, types generated from it
  schemas/           short names for those types
  fixtures/          test-setup.ts: guest, admin and customer clients, test data, cleanup
  tests/functional/  one resource at a time
  tests/e2e/         journeys across several resources
ui/
  pages/             page objects
  fixtures/          test-setup.ts: shop as guest or logged-in customer; api-recorder.ts
  tests/functional/
  tests/e2e/
health/              checks that run before the tests
core/                environment, API client, API log for Allure, contract check
utils/               calculations and conversions that tests share, one class per topic
test-data/           factories.ts for generated data, cases.ts for fixed cases
config/              environments.ts
docs/                screenshots for this README
```

## Run it

Needs Node 22.22.1 or newer.

```bash
npm ci
npx playwright install chromium
cp .env.example .env

npm test                       # everything
npm run test:api               # API only
npm run test:ui -- --headed    # UI only, in a visible browser
npm run test:smoke             # short check
npx playwright test --ui       # Playwright's interactive mode

npm run report                 # build and open the Allure report
```

Allure adds each run to `allure-results`. Delete that folder to start a clean report.

Before the tests, the `api-health` and `ui-health` projects check that the shop responds. When it is
down, the run stops there with one clear reason instead of a failure in every test.

`npm ci` also installs a pre-commit hook: ESLint and Prettier on the staged files, then a type check.

## Environments

| Name           | What it is                       |
| -------------- | -------------------------------- |
| `qa` (default) | The public Toolshop              |
| `local`        | The application on your computer |

Choose one with `TEST_ENV=local npm test`.

To run the application on your computer, with Docker installed:

```bash
npm run shop:start             # starts Toolshop and loads its demo data
TEST_ENV=local npm run test:ui
npm run shop:stop              # stops it and deletes its data
```

`docker-compose.yml` has the setup. The Toolshop license allows private, non-commercial use only.

To add an environment, add its name and URLs to `config/environments.ts`. To run the API tests
against it by hand in CI, also add the name to the `env` options in `.github/workflows/tests.yml`.

`envName` is a fixture option, so a group of tests can be pinned to one environment or skipped in it:

```ts
test.use({ envName: 'qa' }); // always runs against this one
test.skip(({ envName }) => envName === 'local', 'Reason');
```

## Test data

- **Generated per test.** Factories build customers, addresses and brands with unique values. The
  `customer` fixture registers one through the API, logs in, and deletes it after the test, so tests
  do not share state and can run in parallel. The shop refuses to delete customers with orders, so
  those stay until the demo site resets its data.
- **Fixed cases** for parametrized tests, such as invalid card numbers, are typed objects in
  `test-data/cases.ts`.
- **Secrets** are only in `.env` (git-ignored) and in GitHub secrets. The only one is the admin login.

## Example

```ts
test('brand can be renamed', async ({ adminApi, brand }) => {
  const updated = await adminApi.brands.update(brand.id, { name: 'QA auto renamed' });
  expect(updated).toHaveStatus(200);

  const renamed = await adminApi.brands.get(brand.id);
  expect(renamed).toHaveStatus(200);
  expect(renamed.body.name).toBe('QA auto renamed');
});
```

`toHaveStatus` shows the response body when it fails. `body` has its type from the specification, and
the contract check compares the real content, see below.

## API contract

The OpenAPI specification of the shop is the only source for types and response checks. Nothing is
described by hand: `api/contract/` has a saved copy and the types generated from it, and
`api/schemas/toolshop.ts` gives those types short names.

| What changed in the API                           | How it shows                                |
| ------------------------------------------------- | ------------------------------------------- |
| The published specification, in any part          | Listed at the end of every run              |
| A response has a new, missing or changed field    | Listed at the end of a run that calls it    |
| A field that the tests use left the specification | Type errors after `npm run contract:update` |

```
API specification changed: Review the changes, then accept them with `npm run contract:update`.
  - added: schema ProductResponse/co2_rating (string)

API contract: 22 of 81 documented operations called, differences: 1
  - GET /products → 200: /data/*/co2_rating is not documented
```

- `npm run contract:update` downloads the current specification and generates the types again. Commit
  the result, so the change shows up in review.
- By default this only reports, because the public shop does not fully match its own specification.
  In a project where they match, set `CONTRACT_STRICT=true` in CI: the run then fails on any difference.
- Calls made by the browser are not compared.
- An environment without `apiSpec` in `config/environments.ts` has no contract check.

## Allure report

- Each API call is a step such as `POST /users/login → 200 (85 ms)`, with the request, the response
  and a cURL command. Passwords, tokens and card data are masked.
- UI tests list the API calls made by the browser, under "After Hooks". A failed UI test also gets a
  screenshot and a Playwright trace. Traces are not masked, so use only test accounts.

The tests of one run, grouped by suite:

![Allure report with the list of passed tests](docs/allure-overview.png)

One API call inside a test, with its request and response:

![Allure step of a PATCH request with a masked Authorization header](docs/allure-api-call.png)

## CI

`.github/workflows/tests.yml` runs on pushes to `main`, on pull requests, every day, and by hand with
a choice of environment for the API tests. It checks lint, format and types, runs the API and UI suites as separate
jobs, and merges both into one report: the `allure-report` artifact, a single HTML file.

The API tests run against the public shop. The UI tests run against a copy that CI starts with Docker,
because the public shop shows a bot check to browsers on GitHub's servers. The `environment` label of
each test in the report says which one it used.

The contract differences of each suite are on the summary page of the run.

**Set up:** add the repository secrets `TOOLSHOP_ADMIN_EMAIL` and `TOOLSHOP_ADMIN_PASSWORD` with the
values from `.env.example`.

**Publish the report (optional):** set Settings > Pages > Source to "GitHub Actions" and add the
repository variable `PUBLISH_REPORT` with the value `true`. The report is then public.

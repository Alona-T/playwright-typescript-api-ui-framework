# Playwright API and UI test framework in TypeScript

API and UI tests for [Toolshop](https://practicesoftwaretesting.com), a public demo shop built for
test automation practice. Every API call lands in the Allure report with its request, response and
a cURL command, for API tests and for the calls the browser makes in UI tests.

**Stack:** TypeScript, Playwright Test, Zod, Faker, Allure 3, GitHub Actions.

## Structure

```
api/
  services/          one class per API resource, one method per request
  schemas/           Zod schemas of the responses, types of the request bodies
  fixtures/          test-setup.ts: guest, admin and customer clients, test data, cleanup
  tests/functional/  one resource at a time
  tests/e2e/         journeys across several resources
ui/
  pages/             page objects
  fixtures/          test-setup.ts: shop as guest or logged-in customer; api-recorder.ts
  tests/functional/
  tests/e2e/
core/                environment, API client, API log for Allure
test-data/           factories.ts for generated data, cases.ts for fixed cases
config/              environments.ts
```

## Run it

Needs Node 22.18 or newer.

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

## Environments

| Name           | What it is                                                                                                       |
| -------------- | ---------------------------------------------------------------------------------------------------------------- |
| `qa` (default) | The public Toolshop                                                                                              |
| `training`     | A second public copy of Toolshop, with extra features such as delivery options                                   |
| `local`        | Toolshop in Docker, started from its [own repository](https://github.com/testsmith-io/practice-software-testing) |

Choose one with `TEST_ENV=training npm test`. URLs are in `config/environments.ts`.

`envName` is a fixture option, so a group of tests can be pinned to one environment or skipped in it:

```ts
test.use({ envName: 'training' }); // always runs against this one
test.skip(({ envName }) => envName === 'training', 'Reason');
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
test('quantity can be replaced', async ({ api, cartId, product }) => {
  (await api.carts.addItem(cartId, product.id, 5)).expectStatus(200);
  (await api.carts.setQuantity(cartId, product.id, 2)).expectStatus(200);

  expect(await itemsIn(api, cartId)).toEqual([{ product_id: product.id, quantity: 2 }]);
});
```

`expectStatus` puts the response body in the failure message. `as(Product)` validates the body with
Zod and returns it typed, so a changed contract fails the test.

## Allure report

- Each API call is a step such as `POST /users/login → 200 (85 ms)`, with the request, the response
  and a cURL command. Passwords, tokens and card data are masked.
- UI tests list the API calls made by the browser, under "After Hooks". A failed UI test also gets a
  screenshot and a Playwright trace. Traces are not masked, so use only test accounts.

## CI

`.github/workflows/tests.yml` runs on pushes to `main`, on pull requests, every day, and by hand with
a choice of environment. It checks lint, format and types, runs the API and UI suites as separate
jobs, and merges both into one report: the `allure-report` artifact, a single HTML file.

**Set up:** add the repository secrets `TOOLSHOP_ADMIN_EMAIL` and `TOOLSHOP_ADMIN_PASSWORD` with the
values from `.env.example`.

**Publish the report (optional):** set Settings > Pages > Source to "GitHub Actions" and add the
repository variable `PUBLISH_REPORT` with the value `true`. The report is then public.

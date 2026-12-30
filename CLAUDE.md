# Working in this repository

API and UI tests for Toolshop, a public demo shop. The README explains the structure, environments,
test data and reports. This file has the rules for changing the code.

The project is a portfolio piece and a possible starting point for a real project. Prefer simple,
readable code over more features.

## Commands

- `npm run lint`: ESLint, Prettier and types. Run it after every change.
- `npm run test:api`, `npm run test:ui`, `npm run test:smoke`
- `npx playwright test <file>`: one file
- `npm run format`: fixes lint and formatting

Tests need a `.env` file, copied from `.env.example`.

## Where code goes

- `core/` knows nothing about products, carts or pages. Shop code belongs in `api/`, `ui/`,
  `utils/` and `test-data/`.
- **New endpoint:** a method in the service of its resource, with one request and no assertions. A new
  service is also added to `api/services/toolshop-api.ts`.
- **New response or request body:** a short name in `api/schemas/toolshop.ts` for the generated type. Do not
  write fields by hand. When the specification leaves something out, assert on `body` instead.
- **New page:** a class in `ui/pages/` that extends `BasePage`, also added to
  `ui/pages/toolshop-ui.ts`. Pages hold locators and actions; assertions stay in the tests.
- **New calculation or conversion:** a class in `utils/`, one topic per file. It works with data it is
  given and sends no requests.
- **New setup:** a fixture, when more than one test needs it. The fixture also cleans up.

## Tests

- Import `test` and `expect` from the `fixtures/test-setup` of the suite, not from Playwright.
- `tests/functional` covers one resource or page. `tests/e2e` covers a journey.
- Each test creates its own data and passes alone, in any order and in parallel. Never depend on
  another test or on data that someone else can change in the public shop.
- UI tests prepare data through the API. Only the behaviour under test goes through the browser.
- API tests send the request, check `expect(response).toHaveStatus(...)`, then check `response.body`.
  `expectStatus` is only for fixtures.
- The type of `body` is set in the service and is not validated, so assert the values that matter.
  Compare the fields you mean, not whole objects.
- No helper functions in test files. Use `utils/`, a fixture, a page object or a service.
- Titles say what the shop does: "brand can be renamed", not "test PATCH brand".
- Tag only short, critical checks with `@smoke`.
- Prefer `getByRole` and `getByTestId` (the attribute is `data-test`) over CSS selectors.
- Wait for a state with a web-first assertion. No fixed waits.
- ESLint enforces the last two rules, also in page objects. Do not disable a rule without a reason in
  the comment.
- Do not make a failing test pass by weakening it. If the shop is wrong, say so.

## Safety

- Secrets are only in `.env` and GitHub secrets.
- New fields with passwords, tokens or card data go into `SENSITIVE_KEYS` in `core/api-log.ts`.
- The shop is a shared public site: keep two workers, and do not run load tests against it.
- Do not edit `openapi.json` or `types.ts` in `api/contract/` by hand. Use `npm run contract:update`.
- Do not accept contract changes without showing them to the user first.

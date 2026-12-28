/** Test setup for UI tests: a shop opened as a guest or as a customer already logged in. */
import { expect, test as base } from '../../api/fixtures/test-setup';
import { ToolshopUi } from '../pages/toolshop-ui';
import { ApiRecorder } from './api-recorder';

interface UiFixtures {
  /** The shop, opened by a guest. */
  shop: ToolshopUi;
  /** The shop, opened by a new customer. The API token replaces the login form. */
  customerShop: ToolshopUi;
}

export const test = base.extend<UiFixtures>({
  baseURL: async ({ env }, use) => {
    await use(env.uiUrl);
  },

  shop: async ({ page, env }, use) => {
    const recorder = new ApiRecorder(page.context(), env.apiUrl);
    await use(new ToolshopUi(page));
    await recorder.report();
  },

  customerShop: async ({ browser, contextOptions, baseURL, env, customer }, use) => {
    const context = await browser.newContext({
      ...contextOptions,
      baseURL,
      storageState: {
        cookies: [],
        origins: [
          { origin: env.uiUrl, localStorage: [{ name: 'auth-token', value: customer.token }] },
        ],
      },
    });
    const recorder = new ApiRecorder(context, env.apiUrl);
    await use(new ToolshopUi(await context.newPage()));
    await recorder.report();
    await context.close();
  },
});

export { expect };

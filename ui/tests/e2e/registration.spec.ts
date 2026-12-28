import { type CustomerPayload, Token, User } from '../../../api/schemas/toolshop';
import { buildCustomer } from '../../../test-data/factories';
import { expect, test as base } from '../../fixtures/test-setup';

const test = base.extend<{ newCustomer: CustomerPayload }>({
  /** Data for a customer that the test registers in the browser. Deleted after the test. */
  newCustomer: async ({ api, adminApi }, use) => {
    const customer = buildCustomer();
    await use(customer);

    const login = await api.users.login(customer.email, customer.password);
    if (login.status !== 200) return; // The test failed before the customer was created.
    const session = api.withToken(login.as(Token).access_token);
    const { id } = (await session.users.me()).expectStatus(200).as(User);
    await adminApi.users.delete(id);
  },
});

test.describe('Registration', () => {
  test('new customer registers and logs in', async ({ shop, newCustomer }) => {
    await shop.register.open();
    await shop.register.register(newCustomer);

    await expect(shop.login.submit).toBeVisible();
    await shop.login.logIn(newCustomer.email, newCustomer.password);
    await expect(shop.account.title).toHaveText('My account');
  });
});

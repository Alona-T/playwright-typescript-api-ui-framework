import { expect, test } from '../../fixtures/test-setup';

test.describe('Login', () => {
  test('customer logs in', { tag: '@smoke' }, async ({ shop, customer }) => {
    const { email, password, first_name } = customer.profile;

    await shop.login.open();
    await shop.login.logIn(email, password);

    await expect(shop.account.title).toHaveText('My account');
    await expect(shop.header.userMenu).toContainText(first_name);
  });

  test('wrong password shows an error', async ({ shop, customer }) => {
    await shop.login.open();
    await shop.login.logIn(customer.profile.email, 'Wrong-password-1');

    await expect(shop.login.loginError).toHaveText('Invalid email or password');
  });
});

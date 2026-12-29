import { expect, test } from '../../fixtures/test-setup';

test.describe('Users', () => {
  test('token belongs to the customer', { tag: '@smoke' }, async ({ customer }) => {
    const response = await customer.api.users.me();

    expect(response).toHaveStatus(200);
    expect(response.body).toMatchObject({ id: customer.id, email: customer.profile.email });
  });

  test('wrong password is rejected', async ({ api, customer }) => {
    const response = await api.users.login(customer.profile.email, 'Wrong-password-1');

    expect(response).toHaveStatus(401);
    expect(response.body).not.toHaveProperty('access_token');
  });

  test('customer cannot list users', async ({ customer }) => {
    const response = await customer.api.users.list();

    expect(response).toHaveStatus(403);
  });
});

import { invalidRegistrations } from '../../../test-data/cases';
import { buildCustomer } from '../../../test-data/factories';
import { expect, test } from '../../fixtures/test-setup';
import { FieldErrors, User } from '../../schemas/toolshop';

const WRONG_PASSWORD = 'Wrong-password-1';

test.describe('Login', () => {
  test('token belongs to the customer', { tag: '@smoke' }, async ({ customer }) => {
    const me = (await customer.api.users.me()).expectStatus(200).as(User);

    expect(me).toMatchObject({ id: customer.id, email: customer.profile.email });
  });

  test('wrong password is rejected', async ({ api, customer }) => {
    const response = await api.users.login(customer.profile.email, WRONG_PASSWORD);

    expect(response.expectStatus(401).body).not.toHaveProperty('access_token');
  });

  test('unknown email is rejected', async ({ api }) => {
    (await api.users.login('nobody@example.com', WRONG_PASSWORD)).expectStatus(401);
  });

  test('account locks after three wrong passwords', async ({ api, customer }) => {
    const { email, password } = customer.profile;
    for (let attempt = 1; attempt <= 3; attempt++) {
      (await api.users.login(email, WRONG_PASSWORD)).expectStatus(401);
    }

    (await api.users.login(email, password)).expectStatus(423);
  });

  test('logout ends the token', async ({ customer }) => {
    (await customer.api.users.logout()).expectStatus(200);

    (await customer.api.users.me()).expectStatus(401);
  });
});

test.describe('Registration', () => {
  test('new customer is created', async ({ registerCustomer }) => {
    const payload = buildCustomer();

    const user = await registerCustomer(payload);

    const { first_name, last_name, email } = payload;
    expect(user).toMatchObject({ first_name, last_name, email });
  });

  test('email must be unique', async ({ api, customer }) => {
    const response = await api.users.register(customer.profile);

    expect(response.expectStatus(409).as(FieldErrors)).toHaveProperty('email');
  });

  for (const { name, changes, errorField } of invalidRegistrations) {
    test(`invalid data is rejected: ${name}`, async ({ api }) => {
      const response = await api.users.register({ ...buildCustomer(), ...changes });

      expect(Object.keys(response.expectStatus(422).as(FieldErrors))).toEqual([errorField]);
    });
  }
});

test.describe('User access', () => {
  test('profile needs a token', async ({ api }) => {
    (await api.users.me()).expectStatus(401);
  });

  test('customer cannot list users', async ({ customer }) => {
    (await customer.api.users.list()).expectStatus(403);
  });

  test('customer cannot delete users', async ({ customer }) => {
    (await customer.api.users.delete(customer.id)).expectStatus(403);
  });

  test('customer can change own name', async ({ customer }) => {
    (await customer.api.users.update(customer.id, { first_name: 'Renamed' })).expectStatus(200);

    const me = (await customer.api.users.me()).expectStatus(200).as(User);
    expect(me.first_name).toBe('Renamed');
  });
});

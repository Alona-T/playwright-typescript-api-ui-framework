import { invalidPayments, validPayments } from '../../../test-data/cases';
import { expect, test } from '../../fixtures/test-setup';

test.describe('Payment check', () => {
  for (const { name, method, details } of validPayments) {
    test(`valid payment is accepted: ${name}`, async ({ api }) => {
      const response = await api.payments.check(method, details);

      expect(response).toHaveStatus(200);
      expect(response.body.message).toBe('Payment was successful');
    });
  }

  for (const { name, method, details, errorField } of invalidPayments) {
    test(`invalid payment is rejected: ${name}`, async ({ api }) => {
      const response = await api.payments.check(method, details);

      expect(response).toHaveStatus(422);
      expect(response.body).toHaveProperty(['errors', errorField]);
    });
  }
});

import { invalidPayments, validPayments } from '../../../test-data/cases';
import { expect, test } from '../../fixtures/test-setup';
import { Message, ValidationErrors } from '../../schemas/toolshop';

test.describe('Payment check', () => {
  for (const { name, method, details } of validPayments) {
    test(`valid payment is accepted: ${name}`, async ({ api }) => {
      const response = await api.payments.check(method, details);

      expect(response.expectStatus(200).as(Message).message).toBe('Payment was successful');
    });
  }

  for (const { name, method, details, errorField } of invalidPayments) {
    test(`invalid payment is rejected: ${name}`, async ({ api }) => {
      const response = await api.payments.check(method, details);

      const { errors } = response.expectStatus(422).as(ValidationErrors);
      expect(Object.keys(errors)).toContain(errorField);
    });
  }
});

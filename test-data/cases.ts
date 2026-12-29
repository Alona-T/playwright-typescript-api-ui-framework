/** Fixed cases for parametrized tests. `name` becomes the test title. */
import type { PaymentDetails, PaymentMethod } from '../api/schemas/toolshop';

interface PaymentCase {
  name: string;
  method: PaymentMethod;
  details: PaymentDetails;
}

const validCard = {
  credit_card_number: '1111-2222-3333-4444',
  expiration_date: '12/2090',
  cvv: '123',
  card_holder_name: 'Jane Doe',
};

export const validPayments: PaymentCase[] = [
  { name: 'credit card', method: 'credit-card', details: validCard },
  {
    name: 'buy now pay later',
    method: 'buy-now-pay-later',
    details: { monthly_installments: '3' },
  },
];

export const invalidPayments: (PaymentCase & { errorField: string })[] = [
  {
    name: 'expired credit card',
    method: 'credit-card',
    details: { ...validCard, expiration_date: '01/2020' },
    errorField: 'payment_details.expiration_date',
  },
  {
    name: 'installments missing',
    method: 'buy-now-pay-later',
    details: {},
    errorField: 'payment_details.monthly_installments',
  },
];

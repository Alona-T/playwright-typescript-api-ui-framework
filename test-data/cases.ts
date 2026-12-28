/** Fixed cases for parametrized tests. `name` becomes the test title. */
import type { CustomerPayload, PaymentDetails, PaymentMethod } from '../api/schemas/toolshop';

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

const validBankAccount = {
  bank_name: 'Test Bank',
  account_name: 'Jane Doe',
  account_number: '123456789',
};

export const validPayments: PaymentCase[] = [
  { name: 'bank transfer', method: 'bank-transfer', details: validBankAccount },
  { name: 'cash on delivery', method: 'cash-on-delivery', details: {} },
  { name: 'credit card', method: 'credit-card', details: validCard },
  {
    name: 'buy now pay later',
    method: 'buy-now-pay-later',
    details: { monthly_installments: '3' },
  },
];

export const invalidPayments: (PaymentCase & { errorField: string })[] = [
  {
    name: 'bank account with letters',
    method: 'bank-transfer',
    details: { ...validBankAccount, account_number: '12AB' },
    errorField: 'payment_details.account_number',
  },
  {
    name: 'expired credit card',
    method: 'credit-card',
    details: { ...validCard, expiration_date: '01/2020' },
    errorField: 'payment_details.expiration_date',
  },
  {
    name: 'card number without dashes',
    method: 'credit-card',
    details: { ...validCard, credit_card_number: '1111222233334444' },
    errorField: 'payment_details.credit_card_number',
  },
  {
    name: 'installments missing',
    method: 'buy-now-pay-later',
    details: {},
    errorField: 'payment_details.monthly_installments',
  },
];

interface RegistrationCase {
  name: string;
  /** Applied on top of a valid generated customer. `undefined` removes the field. */
  changes: Partial<CustomerPayload>;
  errorField: keyof CustomerPayload;
}

export const invalidRegistrations: RegistrationCase[] = [
  { name: 'no email', changes: { email: undefined }, errorField: 'email' },
  { name: 'no last name', changes: { last_name: undefined }, errorField: 'last_name' },
  { name: 'password too short', changes: { password: 'Qa1!' }, errorField: 'password' },
  {
    name: 'password without symbols',
    changes: { password: 'Zk93hdQm27Lp' },
    errorField: 'password',
  },
  { name: 'under 18', changes: { dob: '2020-01-01' }, errorField: 'dob' },
];

/** Data that must be unique per test is generated here. Fixed cases live in cases.ts. */
import { randomUUID } from 'node:crypto';
import { fakerEN_US as faker } from '@faker-js/faker';
import type { Address, BrandPayload, CustomerPayload } from '../api/schemas/toolshop';

const uniqueId = () => randomUUID().replaceAll('-', '').slice(0, 12);

export function buildAddress(overrides: Partial<Address> = {}): Address {
  return {
    street: faker.location.street(),
    city: faker.location.city(),
    state: faker.location.state(),
    country: 'US',
    postal_code: faker.string.numeric(5),
    ...overrides,
  };
}

export function buildCustomer(overrides: Partial<CustomerPayload> = {}): CustomerPayload {
  const birthdate = faker.date.birthdate({ mode: 'age', min: 25, max: 70 });
  return {
    first_name: faker.person.firstName(),
    last_name: faker.person.lastName(),
    address: buildAddress(),
    phone: faker.string.numeric(10),
    dob: birthdate.toISOString().slice(0, 10),
    email: `qa-auto-${uniqueId()}@example.com`,
    password: `Qa1!${uniqueId()}`,
    ...overrides,
  };
}

export function buildBrand(overrides: Partial<BrandPayload> = {}): BrandPayload {
  return {
    name: `QA auto ${faker.person.lastName()}`,
    slug: `qa-auto-${uniqueId()}`,
    ...overrides,
  };
}

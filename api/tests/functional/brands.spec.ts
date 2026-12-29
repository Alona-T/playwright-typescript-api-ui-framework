import { buildBrand } from '../../../test-data/factories';
import { expect, test as base } from '../../fixtures/test-setup';
import type { Brand } from '../../schemas/toolshop';

const test = base.extend<{ brand: Brand }>({
  brand: async ({ adminApi }, use) => {
    const brand = (await adminApi.brands.create(buildBrand())).expectStatus(201).body;
    await use(brand);
    await adminApi.brands.delete(brand.id);
  },
});

test.describe('Brands', () => {
  test('created brand can be read', async ({ api, brand }) => {
    const response = await api.brands.get(brand.id);

    expect(response).toHaveStatus(200);
    expect(response.body).toEqual(brand);
  });

  test('brand can be renamed', async ({ adminApi, brand }) => {
    const updated = await adminApi.brands.update(brand.id, { name: 'QA auto renamed' });
    expect(updated).toHaveStatus(200);

    const renamed = await adminApi.brands.get(brand.id);
    expect(renamed).toHaveStatus(200);
    expect(renamed.body.name).toBe('QA auto renamed');
  });

  test('only admin can delete a brand', async ({ api, customer, brand }) => {
    const asGuest = await api.brands.delete(brand.id);
    expect(asGuest).toHaveStatus(401);

    const asCustomer = await customer.api.brands.delete(brand.id);
    expect(asCustomer).toHaveStatus(403);
  });
});

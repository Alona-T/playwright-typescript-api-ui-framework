import { buildBrand } from '../../../test-data/factories';
import { expect, test as base } from '../../fixtures/test-setup';
import { Brand } from '../../schemas/toolshop';

const test = base.extend<{ brand: Brand }>({
  brand: async ({ adminApi }, use) => {
    const brand = (await adminApi.brands.create(buildBrand())).expectStatus(201).as(Brand);
    await use(brand);
    await adminApi.brands.delete(brand.id);
  },
});

test.describe('Brands', () => {
  test('created brand can be read', async ({ api, brand }) => {
    const found = (await api.brands.get(brand.id)).expectStatus(200).as(Brand);

    expect(found).toEqual(brand);
  });

  test('brand can be renamed', async ({ adminApi, brand }) => {
    (await adminApi.brands.update(brand.id, { name: 'QA auto renamed' })).expectStatus(200);

    const renamed = (await adminApi.brands.get(brand.id)).expectStatus(200).as(Brand);
    expect(renamed.name).toBe('QA auto renamed');
  });

  test('slug must be unique', async ({ adminApi, brand }) => {
    (await adminApi.brands.create(buildBrand({ slug: brand.slug }))).expectStatus(409);
  });

  test('admin can delete a brand', async ({ adminApi, brand }) => {
    (await adminApi.brands.delete(brand.id)).expectStatus(204);

    (await adminApi.brands.get(brand.id)).expectStatus(404);
  });

  test('only admin can delete a brand', async ({ api, customer, brand }) => {
    (await api.brands.delete(brand.id)).expectStatus(401);
    (await customer.api.brands.delete(brand.id)).expectStatus(403);
  });
});

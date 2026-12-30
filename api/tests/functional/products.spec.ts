import { ProductList } from '../../../utils/product-list';
import { expect, test } from '../../fixtures/test-setup';

test.describe('Products', () => {
  test('catalog is paginated', { tag: '@smoke' }, async ({ api }) => {
    const first = await api.products.list({ page: 1 });
    expect(first).toHaveStatus(200);
    expect(first.body.data).toHaveLength(first.body.per_page);
    expect(first.body.total).toBeGreaterThan(first.body.per_page);

    const second = await api.products.list({ page: 2 });
    expect(second).toHaveStatus(200);

    const { ids } = new ProductList([...first.body.data, ...second.body.data]);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test('product details match the catalog', async ({ api, product }) => {
    const response = await api.products.get(product.id);

    const { id, name, description, price, in_stock, brand, category } = product;
    expect(response).toHaveStatus(200);
    expect(response.body).toMatchObject({ id, name, description, price, in_stock });
    expect(response.body.brand.id).toBe(brand.id);
    expect(response.body.category.id).toBe(category.id);
  });

  for (const direction of ['asc', 'desc'] as const) {
    test(`sort by price ${direction}`, async ({ api }) => {
      const response = await api.products.list({ sort: `price,${direction}` });

      expect(response).toHaveStatus(200);
      const products = new ProductList(response.body.data);
      expect(products.prices).not.toHaveLength(0);
      expect(products.prices).toEqual(products.pricesSorted(direction));
    });
  }
});

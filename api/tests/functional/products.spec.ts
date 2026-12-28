import { expect, test } from '../../fixtures/test-setup';
import { pageOf, Product } from '../../schemas/toolshop';

const ProductPage = pageOf(Product);

test.describe('Products', () => {
  test('catalog is paginated', { tag: '@smoke' }, async ({ api }) => {
    const first = (await api.products.list({ page: 1 })).expectStatus(200).as(ProductPage);
    const second = (await api.products.list({ page: 2 })).expectStatus(200).as(ProductPage);

    expect(first.data).toHaveLength(first.per_page);
    expect(first.total).toBeGreaterThan(first.per_page);
    const ids = [...first.data, ...second.data].map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test('product details match the catalog', async ({ api, product }) => {
    const details = (await api.products.get(product.id)).expectStatus(200).as(Product);

    expect(details).toEqual(product);
  });

  test('unknown product is not found', async ({ api }) => {
    (await api.products.get('does-not-exist')).expectStatus(404);
  });

  test('search returns only matching names', async ({ api }) => {
    const { data } = (await api.products.search('pliers')).expectStatus(200).as(ProductPage);

    expect(data).not.toHaveLength(0);
    for (const { name } of data) expect(name).toMatch(/pliers/i);
  });

  for (const direction of ['asc', 'desc'] as const) {
    test(`sort by price ${direction}`, async ({ api }) => {
      const response = await api.products.list({ sort: `price,${direction}` });

      const prices = response
        .expectStatus(200)
        .as(ProductPage)
        .data.map((item) => item.price);
      const sorted = prices.toSorted((a, b) => (direction === 'asc' ? a - b : b - a));
      expect(prices).not.toHaveLength(0);
      expect(prices).toEqual(sorted);
    });
  }

  test('filter by price range', async ({ api }) => {
    const response = await api.products.list({ priceBetween: [10, 20] });

    const { data } = response.expectStatus(200).as(ProductPage);
    expect(data).not.toHaveLength(0);
    for (const { price } of data) {
      expect(price).toBeGreaterThanOrEqual(10);
      expect(price).toBeLessThanOrEqual(20);
    }
  });
});

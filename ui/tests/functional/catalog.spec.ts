import { expect, test } from '../../fixtures/test-setup';

test.describe('Catalog', () => {
  test('search shows what the API finds', { tag: '@smoke' }, async ({ shop, api }) => {
    const found = await api.products.search('pliers');
    expect(found).toHaveStatus(200);

    await shop.catalog.open();
    await shop.catalog.search('pliers');

    await expect(shop.catalog.searchTerm).toHaveText('pliers');
    await expect(shop.catalog.productNames).toHaveText(found.body.data.map((item) => item.name));
  });

  test('sort by price', async ({ shop, api }) => {
    // The page also applies its price range filter, so compare with the same request.
    const response = await api.products.list({ sort: 'price,asc', priceBetween: [1, 100] });
    expect(response).toHaveStatus(200);

    await shop.catalog.open();
    await shop.catalog.sortBy('price,asc');

    const prices = response.body.data.map((item) => `$${item.price.toFixed(2)}`);
    await expect(shop.catalog.productPrices).toHaveText(prices);
  });
});

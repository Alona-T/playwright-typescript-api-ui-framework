import { ProductList } from '../../../utils/product-list';
import { expect, test } from '../../fixtures/test-setup';

test.describe('Catalog', () => {
  test('search shows what the API finds', { tag: '@smoke' }, async ({ shop, api }) => {
    const found = await api.products.search('pliers');
    expect(found).toHaveStatus(200);

    await shop.catalog.open();
    await shop.catalog.search('pliers');

    await expect(shop.catalog.searchTerm).toHaveText('pliers');
    await expect(shop.catalog.productNames).toHaveText(new ProductList(found.body.data).names);
  });

  test('sort by price', async ({ shop, api }) => {
    // The page also applies its price range filter, so compare with the same request.
    const response = await api.products.list({ sort: 'price,asc', priceBetween: [1, 100] });
    expect(response).toHaveStatus(200);

    await shop.catalog.open();
    await shop.catalog.sortBy('price,asc');

    const { priceLabels } = new ProductList(response.body.data);
    await expect(shop.catalog.productPrices).toHaveText(priceLabels);
  });
});

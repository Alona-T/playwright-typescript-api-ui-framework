import { expect, test } from '../../fixtures/test-setup';

test.describe('Favorites', () => {
  test('customer removes a favorite', async ({ customerShop, customer, product }) => {
    const { favorites } = customerShop;

    await test.step('Add a favorite through the API', async () => {
      (await customer.api.favorites.add(product.id)).expectStatus(201);
    });

    await favorites.open();
    await expect(favorites.productNames).toHaveText([product.name]);

    await favorites.deleteButtons.click();
    await expect(favorites.productNames).toHaveCount(0);
  });

  test('guest cannot add a favorite', async ({ shop, product }) => {
    await shop.product.open(product.id);
    await shop.product.addToFavorites.click();

    await expect(shop.product.message).toContainText('Unauthorized');
  });
});

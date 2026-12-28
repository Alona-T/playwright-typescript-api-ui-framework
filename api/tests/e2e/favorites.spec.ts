import { z } from 'zod';
import { type Customer, expect, test } from '../../fixtures/test-setup';
import { Favorite } from '../../schemas/toolshop';

async function favoritesOf(customer: Customer) {
  const favorites = (await customer.api.favorites.list()).expectStatus(200).as(z.array(Favorite));
  return favorites.map((item) => item.product_id);
}

test.describe('Favorites', () => {
  test('customer keeps a list of favorites', async ({ customer, product }) => {
    const { favorites } = customer.api;

    const added = await test.step('Add a favorite', async () => {
      const favorite = (await favorites.add(product.id)).expectStatus(201).as(Favorite);
      expect(await favoritesOf(customer)).toEqual([product.id]);
      return favorite;
    });

    await test.step('The same product cannot be added twice', async () => {
      (await favorites.add(product.id)).expectStatus(409);
    });

    await test.step('Remove the favorite', async () => {
      (await favorites.delete(added.id)).expectStatus(204);
      expect(await favoritesOf(customer)).toEqual([]);
    });
  });
});

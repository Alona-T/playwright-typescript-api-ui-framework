import { expect, test } from '../../fixtures/test-setup';
import { Cart } from '../../schemas/toolshop';
import type { ToolshopApi } from '../../services/toolshop-api';

async function itemsIn(api: ToolshopApi, cartId: string) {
  const { cart_items } = (await api.carts.get(cartId)).expectStatus(200).as(Cart);
  return cart_items;
}

test.describe('Cart', () => {
  test('new cart is empty', async ({ api, cartId }) => {
    expect(await itemsIn(api, cartId)).toEqual([]);
  });

  test('adding the same product adds up', async ({ api, cartId, product }) => {
    (await api.carts.addItem(cartId, product.id, 1)).expectStatus(200);
    (await api.carts.addItem(cartId, product.id, 2)).expectStatus(200);

    expect(await itemsIn(api, cartId)).toEqual([{ product_id: product.id, quantity: 3 }]);
  });

  test('quantity can be replaced', async ({ api, cartId, product }) => {
    (await api.carts.addItem(cartId, product.id, 5)).expectStatus(200);
    (await api.carts.setQuantity(cartId, product.id, 2)).expectStatus(200);

    expect(await itemsIn(api, cartId)).toEqual([{ product_id: product.id, quantity: 2 }]);
  });

  test('product can be removed', async ({ api, cartId, product }) => {
    (await api.carts.addItem(cartId, product.id)).expectStatus(200);
    (await api.carts.removeItem(cartId, product.id)).expectStatus(204);

    expect(await itemsIn(api, cartId)).toEqual([]);
  });

  for (const quantity of [-1, 0, 100]) {
    test(`quantity outside 1 to 99 is rejected: ${quantity}`, async ({ api, cartId, product }) => {
      (await api.carts.addItem(cartId, product.id, quantity)).expectStatus(422);

      expect(await itemsIn(api, cartId)).toEqual([]);
    });
  }

  test('unknown cart is not found', async ({ api }) => {
    (await api.carts.get('does-not-exist')).expectStatus(404);
  });
});

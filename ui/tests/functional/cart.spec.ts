import { expect, test } from '../../fixtures/test-setup';

test.describe('Cart', () => {
  test('product page adds the chosen quantity', async ({ shop, product }) => {
    await shop.product.open(product.id);
    await shop.product.addToCart(3);

    await expect(shop.product.message).toHaveText('Product added to shopping cart.');
    await expect(shop.header.cartQuantity).toHaveText('3');
  });

  test('quantity change updates the price', async ({ shop, product }) => {
    await shop.product.open(product.id);
    await shop.product.addToCart();
    await shop.header.openCart();
    await expect(shop.checkout.linePrice).toHaveText(`$${product.price.toFixed(2)}`);

    await shop.checkout.productQuantity.fill('4');
    await shop.checkout.productQuantity.blur();

    await expect(shop.checkout.linePrice).toHaveText(`$${(4 * product.price).toFixed(2)}`);
  });

  test('removing the last product empties the cart', async ({ shop, product }) => {
    await shop.product.open(product.id);
    await shop.product.addToCart();
    await shop.header.openCart();

    await shop.checkout.removeProduct.click();

    await expect(shop.checkout.emptyCart).toBeVisible();
  });
});

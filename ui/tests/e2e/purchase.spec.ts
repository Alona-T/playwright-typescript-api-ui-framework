import { expect, test } from '../../fixtures/test-setup';

test.describe('Purchase', () => {
  test(
    'customer buys a product',
    { tag: '@smoke' },
    async ({ customerShop: shop, customer, product }) => {
      await test.step('Fill the cart', async () => {
        await shop.product.open(product.id);
        await shop.product.addToCart(2);
        await expect(shop.header.cartQuantity).toHaveText('2');
        await shop.header.openCart();
        await expect(shop.checkout.productTitles).toContainText(product.name);
      });

      await test.step('Sign in and confirm the address', async () => {
        await shop.checkout.continueAsCustomer();
        await shop.checkout.confirmAddress();
      });

      await test.step('Pay', async () => {
        await shop.checkout.choosePayment('cash-on-delivery');
        await shop.checkout.confirmPayment();
        await expect(shop.checkout.orderConfirmation).toContainText('Thanks for your order!');
      });

      await test.step('The API has the invoice from the confirmation message', async () => {
        const response = await customer.api.invoices.list();
        expect(response).toHaveStatus(200);
        const { data } = response.body;
        expect(data).toHaveLength(1);
        await expect(shop.checkout.orderConfirmation).toContainText(data[0]!.invoice_number);
      });
    },
  );
});

import { Invoice, pageOf } from '../../../api/schemas/toolshop';
import { buildCustomer } from '../../../test-data/factories';
import { expect, test } from '../../fixtures/test-setup';
import type { ToolshopUi } from '../../pages/toolshop-ui';

/** The first click checks the payment, the second one places the order. */
async function confirmPayment({ checkout }: ToolshopUi): Promise<void> {
  await checkout.confirm.click();
  await expect(checkout.paymentSuccess).toHaveText('Payment was successful');
  await checkout.confirm.click();
  await expect(checkout.orderConfirmation).toContainText('Thanks for your order!');
}

test.describe('Purchase', () => {
  test.skip(
    ({ envName }) => envName === 'training',
    'The training shop also asks for a delivery option',
  );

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
        await confirmPayment(shop);
      });

      await test.step('The API has the invoice from the confirmation message', async () => {
        const response = await customer.api.invoices.list();
        const { data } = response.expectStatus(200).as(pageOf(Invoice));
        expect(data).toHaveLength(1);
        await expect(shop.checkout.orderConfirmation).toContainText(data[0]!.invoice_number);
      });
    },
  );

  test('guest buys a product', async ({ shop, product }) => {
    const guest = buildCustomer();
    await shop.product.open(product.id);
    await shop.product.addToCart();
    await shop.header.openCart();
    await shop.checkout.continueAsGuest({
      email: guest.email,
      firstName: guest.first_name,
      lastName: guest.last_name,
    });
    await shop.checkout.fillAddress(guest.address);
    await shop.checkout.choosePayment('buy-now-pay-later');
    await shop.checkout.monthlyInstallments.selectOption('6');

    await confirmPayment(shop);
  });
});

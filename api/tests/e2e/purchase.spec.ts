import { expect, test } from '../../fixtures/test-setup';
import { Invoice, pageOf, type Product } from '../../schemas/toolshop';

const ECO_DISCOUNT = 0.05;

function expectedTotals({ price, is_eco_friendly }: Product, quantity: number) {
  const subtotal = quantity * price;
  return { subtotal, total: subtotal * (is_eco_friendly ? 1 - ECO_DISCOUNT : 1) };
}

test.describe('Purchase', () => {
  test(
    'customer buys a product',
    { tag: '@smoke' },
    async ({ customer, product, cartId, billingAddress }) => {
      const shop = customer.api;
      const details = { monthly_installments: '3' };

      await test.step('Fill the cart', async () => {
        (await shop.carts.addItem(cartId, product.id, 2)).expectStatus(200);
      });

      const invoice = await test.step('Check the payment and place the order', async () => {
        (await shop.payments.check('buy-now-pay-later', details)).expectStatus(200);
        const response = await shop.invoices.create({
          cart_id: cartId,
          billing_street: billingAddress.street,
          billing_city: billingAddress.city,
          billing_state: billingAddress.state,
          billing_country: billingAddress.country,
          billing_postal_code: billingAddress.postal_code,
          payment_method: 'buy-now-pay-later',
          payment_details: details,
        });
        return response.expectStatus(201).as(Invoice);
      });

      await test.step('The invoice has the right total', () => {
        const expected = expectedTotals(product, 2);
        expect(Math.abs(invoice.subtotal - expected.subtotal)).toBeLessThanOrEqual(0.01);
        expect(Math.abs(invoice.total - expected.total)).toBeLessThanOrEqual(0.01);
      });

      await test.step('The customer sees the invoice in their account', async () => {
        const { data } = (await shop.invoices.list()).expectStatus(200).as(pageOf(Invoice));
        expect(data.map((item) => item.invoice_number)).toEqual([invoice.invoice_number]);
        (await shop.invoices.get(invoice.id)).expectStatus(200);
      });
    },
  );
});

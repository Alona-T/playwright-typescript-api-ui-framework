import { expect, test } from '../../fixtures/test-setup';
import type { Product } from '../../schemas/toolshop';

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
        const added = await shop.carts.addItem(cartId, product.id, 2);
        expect(added).toHaveStatus(200);
      });

      const invoice = await test.step('Check the payment and place the order', async () => {
        const payment = await shop.payments.check('buy-now-pay-later', details);
        expect(payment).toHaveStatus(200);

        const order = await shop.invoices.create({
          cart_id: cartId,
          billing_street: billingAddress.street,
          billing_city: billingAddress.city,
          billing_state: billingAddress.state,
          billing_country: billingAddress.country,
          billing_postal_code: billingAddress.postal_code,
          payment_method: 'buy-now-pay-later',
          payment_details: details,
        });
        expect(order).toHaveStatus(201);
        return order.body;
      });

      await test.step('The invoice has the right total', () => {
        const expected = expectedTotals(product, 2);
        expect(Math.abs(invoice.subtotal - expected.subtotal)).toBeLessThanOrEqual(0.01);
        expect(Math.abs(invoice.total - expected.total)).toBeLessThanOrEqual(0.01);
      });

      await test.step('The customer sees the invoice in their account', async () => {
        const invoices = await shop.invoices.list();
        expect(invoices).toHaveStatus(200);
        const numbers = invoices.body.data.map((item) => item.invoice_number);
        expect(numbers).toEqual([invoice.invoice_number]);

        const details = await shop.invoices.get(invoice.id);
        expect(details).toHaveStatus(200);
      });
    },
  );
});

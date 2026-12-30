import { expect, type Locator, type Page } from '@playwright/test';
import type { PaymentMethod } from '../../api/schemas/toolshop';
import { BasePage } from './base-page';

/** Four steps on one page: cart, sign in, billing address and payment. */
export class CheckoutPage extends BasePage {
  readonly path = '/checkout';

  // Step 1: cart
  readonly productTitles: Locator;
  readonly toSignIn: Locator;

  // Step 2: sign in
  readonly toAddress: Locator;

  // Step 3: billing address
  readonly houseNumber: Locator;
  readonly city: Locator;
  readonly toPayment: Locator;

  // Step 4: payment
  readonly paymentMethod: Locator;
  readonly confirm: Locator;
  readonly paymentSuccess: Locator;
  readonly orderConfirmation: Locator;

  constructor(page: Page) {
    super(page);
    this.productTitles = page.getByTestId('product-title');
    this.toSignIn = page.getByTestId('proceed-1');

    this.toAddress = page.getByTestId('proceed-2');

    this.houseNumber = page.getByTestId('house_number');
    this.city = page.getByTestId('city');
    this.toPayment = page.getByTestId('proceed-3');

    this.paymentMethod = page.getByTestId('payment-method');
    this.confirm = page.getByTestId('finish');
    this.paymentSuccess = page.getByTestId('payment-success-message');
    // eslint-disable-next-line playwright/no-raw-locators -- it has no role or test id
    this.orderConfirmation = page.locator('#order-confirmation');
  }

  async continueAsCustomer(): Promise<void> {
    // The saved address loads in the background and would overwrite what the test types later.
    await expect(this.city).not.toHaveValue('');
    await this.toSignIn.click();
    await this.toAddress.click();
  }

  /** The house number completes the address and makes the shop fill in the street and city. */
  async confirmAddress(houseNumber = '42'): Promise<void> {
    const addressLookup = this.page.waitForResponse('**/postcode-lookup**');
    await this.houseNumber.fill(houseNumber);
    await addressLookup;
    await this.toPayment.click();
  }

  async choosePayment(method: PaymentMethod): Promise<void> {
    await this.paymentMethod.selectOption(method);
  }

  /** The first click checks the payment, the second one places the order. */
  async confirmPayment(): Promise<void> {
    await this.confirm.click();
    await expect(this.paymentSuccess).toHaveText('Payment was successful');
    await this.confirm.click();
  }
}

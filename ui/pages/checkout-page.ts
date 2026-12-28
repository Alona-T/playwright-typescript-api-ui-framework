import { expect, type Locator, type Page } from '@playwright/test';
import type { Address, PaymentMethod } from '../../api/schemas/toolshop';
import { BasePage } from './base-page';

interface Guest {
  email: string;
  firstName: string;
  lastName: string;
}

/** Four steps on one page: cart, sign in, billing address and payment. */
export class CheckoutPage extends BasePage {
  readonly path = '/checkout';

  // Step 1: cart
  readonly productTitles: Locator;
  readonly productQuantity: Locator;
  readonly linePrice: Locator;
  readonly removeProduct: Locator;
  readonly emptyCart: Locator;
  readonly toSignIn: Locator;

  // Step 2: sign in
  readonly guestTab: Locator;
  readonly guestEmail: Locator;
  readonly guestFirstName: Locator;
  readonly guestLastName: Locator;
  readonly guestSubmit: Locator;
  readonly toAddress: Locator;
  readonly toAddressAsGuest: Locator;

  // Step 3: billing address
  readonly country: Locator;
  readonly postalCode: Locator;
  readonly houseNumber: Locator;
  readonly city: Locator;
  readonly toPayment: Locator;

  // Step 4: payment
  readonly paymentMethod: Locator;
  readonly monthlyInstallments: Locator;
  readonly confirm: Locator;
  readonly paymentSuccess: Locator;
  readonly orderConfirmation: Locator;

  constructor(page: Page) {
    super(page);
    this.productTitles = page.getByTestId('product-title');
    this.productQuantity = page.getByTestId('product-quantity');
    this.linePrice = page.getByTestId('line-price');
    this.removeProduct = page.locator('app-cart a.btn-danger');
    this.emptyCart = page.getByText('The cart is empty. Nothing to display.');
    this.toSignIn = page.getByTestId('proceed-1');

    this.guestTab = page.getByRole('tab', { name: 'Continue as Guest' });
    this.guestEmail = page.getByTestId('guest-email');
    this.guestFirstName = page.getByTestId('guest-first-name');
    this.guestLastName = page.getByTestId('guest-last-name');
    this.guestSubmit = page.getByTestId('guest-submit');
    this.toAddress = page.getByTestId('proceed-2');
    this.toAddressAsGuest = page.getByTestId('proceed-2-guest');

    this.country = page.getByTestId('country');
    this.postalCode = page.getByTestId('postal_code');
    this.houseNumber = page.getByTestId('house_number');
    this.city = page.getByTestId('city');
    this.toPayment = page.getByTestId('proceed-3');

    this.paymentMethod = page.getByTestId('payment-method');
    this.monthlyInstallments = page.getByTestId('monthly_installments');
    this.confirm = page.getByTestId('finish');
    this.paymentSuccess = page.getByTestId('payment-success-message');
    this.orderConfirmation = page.locator('#order-confirmation');
  }

  async continueAsCustomer(): Promise<void> {
    // The saved address loads in the background and would overwrite what the test types later.
    await expect(this.city).not.toHaveValue('');
    await this.toSignIn.click();
    await this.toAddress.click();
  }

  async continueAsGuest({ email, firstName, lastName }: Guest): Promise<void> {
    await this.toSignIn.click();
    await this.guestTab.click();
    await this.guestEmail.fill(email);
    await this.guestFirstName.fill(firstName);
    await this.guestLastName.fill(lastName);
    await this.guestSubmit.click();
    await this.toAddressAsGuest.click();
  }

  async fillAddress({ country, postal_code }: Address): Promise<void> {
    await this.country.selectOption(country);
    await this.postalCode.fill(postal_code);
    await this.confirmAddress();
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
}

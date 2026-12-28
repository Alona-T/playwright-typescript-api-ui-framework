import type { Locator, Page } from '@playwright/test';
import type { CustomerPayload } from '../../api/schemas/toolshop';
import { BasePage } from './base-page';

export class RegisterPage extends BasePage {
  readonly path = '/auth/register';
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly dob: Locator;
  readonly country: Locator;
  readonly postalCode: Locator;
  readonly houseNumber: Locator;
  readonly phone: Locator;
  readonly email: Locator;
  readonly password: Locator;
  readonly submit: Locator;

  constructor(page: Page) {
    super(page);
    this.firstName = page.getByTestId('first-name');
    this.lastName = page.getByTestId('last-name');
    this.dob = page.getByTestId('dob');
    this.country = page.getByTestId('country');
    this.postalCode = page.getByTestId('postal_code');
    this.houseNumber = page.getByTestId('house_number');
    this.phone = page.getByTestId('phone');
    this.email = page.getByTestId('email');
    this.password = page.getByTestId('password');
    this.submit = page.getByTestId('register-submit');
  }

  async register(customer: CustomerPayload, houseNumber = '42'): Promise<void> {
    await this.firstName.fill(customer.first_name);
    await this.lastName.fill(customer.last_name);
    await this.dob.fill(customer.dob);
    await this.phone.fill(customer.phone);
    await this.email.fill(customer.email);
    await this.password.fill(customer.password);
    await this.country.selectOption(customer.address.country);
    await this.postalCode.fill(customer.address.postal_code);
    // The shop looks up street, city and state once the house number field loses focus.
    const addressLookup = this.page.waitForResponse('**/postcode-lookup**');
    await this.houseNumber.fill(houseNumber);
    await this.houseNumber.blur();
    await addressLookup;
    await this.submit.click();
  }
}

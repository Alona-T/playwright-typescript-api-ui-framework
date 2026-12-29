import type { Locator, Page } from '@playwright/test';

/** The menu at the top of every page. */
export class Header {
  readonly userMenu: Locator;
  readonly cart: Locator;
  readonly cartQuantity: Locator;

  constructor(page: Page) {
    this.userMenu = page.getByTestId('nav-menu');
    this.cart = page.getByTestId('nav-cart');
    this.cartQuantity = page.getByTestId('cart-quantity');
  }

  async openCart(): Promise<void> {
    await this.cart.click();
  }
}

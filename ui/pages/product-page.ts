import type { Locator, Page } from '@playwright/test';

export class ProductPage {
  readonly increase: Locator;
  readonly addToCartButton: Locator;

  constructor(private readonly page: Page) {
    this.increase = page.getByTestId('increase-quantity');
    this.addToCartButton = page.getByTestId('add-to-cart');
  }

  async open(productId: string): Promise<void> {
    await this.page.goto(`/product/${productId}`);
  }

  async addToCart(quantity = 1): Promise<void> {
    for (let added = 1; added < quantity; added++) await this.increase.click();
    await this.addToCartButton.click();
  }
}

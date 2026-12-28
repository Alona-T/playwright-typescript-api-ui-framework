import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base-page';

export class FavoritesPage extends BasePage {
  readonly path = '/account/favorites';
  readonly productNames: Locator;
  readonly deleteButtons: Locator;

  constructor(page: Page) {
    super(page);
    this.productNames = page.getByTestId('product-name');
    this.deleteButtons = page.getByTestId('delete');
  }
}

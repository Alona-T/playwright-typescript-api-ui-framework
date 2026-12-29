import { expect, type Locator, type Page } from '@playwright/test';
import type { ProductSort } from '../../api/services/products-service';
import { BasePage } from './base-page';

/** The home page: all products with search, sorting and filters. */
export class CatalogPage extends BasePage {
  readonly path = '/';
  readonly sort: Locator;
  readonly searchQuery: Locator;
  readonly searchSubmit: Locator;
  readonly searchTerm: Locator;
  readonly productNames: Locator;
  readonly productPrices: Locator;

  constructor(page: Page) {
    super(page);
    this.sort = page.getByTestId('sort');
    this.searchQuery = page.getByTestId('search-query');
    this.searchSubmit = page.getByTestId('search-submit');
    this.searchTerm = page.getByTestId('search-term');
    this.productNames = page.getByTestId('product-name');
    this.productPrices = page.getByTestId('product-price');
  }

  override async open(): Promise<void> {
    await super.open();
    // A search or sort sent earlier can be overwritten by the slower first product list.
    await expect(this.productNames).not.toHaveCount(0);
  }

  async search(query: string): Promise<void> {
    await this.searchQuery.fill(query);
    await this.searchSubmit.click();
  }

  async sortBy(option: ProductSort): Promise<void> {
    await this.sort.selectOption(option);
  }
}

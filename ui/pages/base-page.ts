import type { Page } from '@playwright/test';

/** Parent of all pages. Pages hold locators and actions, assertions stay in the tests. */
export abstract class BasePage {
  abstract readonly path: string;

  constructor(protected readonly page: Page) {}

  async open(): Promise<void> {
    await this.page.goto(this.path);
  }
}

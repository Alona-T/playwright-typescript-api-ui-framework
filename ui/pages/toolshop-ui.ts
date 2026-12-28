import type { Page } from '@playwright/test';
import { AccountPage } from './account-page';
import { CatalogPage } from './catalog-page';
import { CheckoutPage } from './checkout-page';
import { FavoritesPage } from './favorites-page';
import { Header } from './header';
import { LoginPage } from './login-page';
import { ProductPage } from './product-page';
import { RegisterPage } from './register-page';

/** All pages of the shop in one browser tab. */
export class ToolshopUi {
  readonly header: Header;
  readonly account: AccountPage;
  readonly catalog: CatalogPage;
  readonly checkout: CheckoutPage;
  readonly favorites: FavoritesPage;
  readonly login: LoginPage;
  readonly product: ProductPage;
  readonly register: RegisterPage;

  constructor(page: Page) {
    this.header = new Header(page);
    this.account = new AccountPage(page);
    this.catalog = new CatalogPage(page);
    this.checkout = new CheckoutPage(page);
    this.favorites = new FavoritesPage(page);
    this.login = new LoginPage(page);
    this.product = new ProductPage(page);
    this.register = new RegisterPage(page);
  }
}

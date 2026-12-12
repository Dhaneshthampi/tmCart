import { Page } from '@playwright/test';
import { CartPage } from './CartPage';
import { CheckoutPage } from './CheckoutPage';
import { LoginPage } from './LoginPage';
import { ProductPage } from './ProductPage';
import { RegisterPage } from './RegisterPage';
import { ShopPage } from './ShopPage';
import { WishlistPage } from './WishlistPage';

/** Single point of creation and access for all page objects. */
export class POManager {
  private readonly registerPage: RegisterPage;
  private readonly loginPage: LoginPage;
  private readonly shopPage: ShopPage;
  private readonly productPage: ProductPage;
  private readonly cartPage: CartPage;
  private readonly wishlistPage: WishlistPage;
  private readonly checkoutPage: CheckoutPage;

  constructor(private readonly page: Page) {
    this.registerPage = new RegisterPage(page);
    this.loginPage = new LoginPage(page);
    this.shopPage = new ShopPage(page);
    this.productPage = new ProductPage(page);
    this.cartPage = new CartPage(page);
    this.wishlistPage = new WishlistPage(page);
    this.checkoutPage = new CheckoutPage(page);
  }

  /** Closes the cookie banner and newsletter popup whenever they get in the way. */
  async handlePopups(): Promise<void> {
    await this.page.addLocatorHandler(
      this.page.getByRole('button', { name: 'Allow cookies' }),
      async (button) => button.click(),
    );
    await this.page.addLocatorHandler(
      this.page.locator('.modal.show').filter({ hasText: /subscribe/i }),
      async (popup) => popup.locator('.btn-close, .close, [aria-label="Close"]').first().click(),
    );
  }

  getRegisterPage(): RegisterPage { return this.registerPage; }
  getLoginPage(): LoginPage { return this.loginPage; }
  getShopPage(): ShopPage { return this.shopPage; }
  getProductPage(): ProductPage { return this.productPage; }
  getCartPage(): CartPage { return this.cartPage; }
  getWishlistPage(): WishlistPage { return this.wishlistPage; }
  getCheckoutPage(): CheckoutPage { return this.checkoutPage; }
}

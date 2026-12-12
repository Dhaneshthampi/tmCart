import { expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProductPage extends BasePage {
  async expectProduct(name: string): Promise<void> {
    await expect(this.page).toHaveURL(new RegExp(`/products/${name.toLowerCase()}`));
    await expect(this.main.getByRole('heading', { name, exact: true }).first()).toBeVisible();
  }

  async setQuantity(quantity: number): Promise<void> {
    const input = this.main.locator('input[name="qty"]').first();
    await input.fill(String(quantity));
    await expect(input).toHaveValue(String(quantity));
  }

  async addToCart(): Promise<void> {
    const response = this.page.waitForResponse((r) => r.url().includes('add-to-cart'));
    await this.main.getByRole('button', { name: /add to cart/i }).first().click();
    expect((await response).ok(), 'add-to-cart request').toBeTruthy();
  }

  async addToWishlist(): Promise<void> {
    const response = this.page.waitForResponse((r) => r.url().includes('/wishlist'));
    // The first match is the main product; related products come later.
    await this.main
      .locator('a.js-add-to-wishlist-button, a[aria-label*="wishlist" i]')
      .first()
      .click();
    expect((await response).ok(), 'add-to-wishlist request').toBeTruthy();
  }
}

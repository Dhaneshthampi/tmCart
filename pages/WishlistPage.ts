import { expect, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class WishlistPage extends BasePage {
  private row(name: string): Locator {
    return this.main.locator('table tbody tr').filter({ hasText: name });
  }

  async goto(): Promise<void> {
    await this.open('/wishlist');
  }

  async expectItem(name: string): Promise<void> {
    await expect(this.row(name)).toBeVisible();
  }

  async addToCart(name: string): Promise<void> {
    const row = this.row(name);
    const response = this.page.waitForResponse((r) => r.url().includes('add-to-cart'));
    await row
      .locator('.add-to-cart-button, .add-cart')
      .or(row.getByRole('button', { name: /add to cart/i }))
      .or(row.getByRole('link', { name: /add to cart/i }))
      .first()
      .click();
    expect((await response).ok(), 'add-to-cart request').toBeTruthy();
  }
}

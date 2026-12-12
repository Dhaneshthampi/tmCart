import { expect, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class CartPage extends BasePage {
  private row(name: string): Locator {
    return this.main.locator('table tbody tr').filter({ hasText: name });
  }

  async goto(): Promise<void> {
    await this.open('/cart');
  }

  async expectItem(name: string, quantity?: number): Promise<void> {
    await expect(this.row(name)).toBeVisible();
    if (quantity !== undefined) {
      await expect(this.row(name).locator('input[name*="qty"]').first()).toHaveValue(String(quantity));
    }
  }

  async removeItem(name: string): Promise<void> {
    await this.row(name)
      .locator('a.remove-cart-button, a.remove-cart-item, [aria-label*="remove" i], td:last-child a')
      .first()
      .click();
    await expect(this.row(name)).toHaveCount(0);
  }

  async proceedToCheckout(): Promise<void> {
    await this.main
      .getByRole('button', { name: /check\s?out/i })
      .or(this.main.getByRole('link', { name: /check\s?out/i }))
      .first()
      .click();
    await expect(this.page).toHaveURL(/\/checkout\//);
  }
}

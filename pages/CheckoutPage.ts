import { expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { shippingAddress, User } from '../utils/testData';

export class CheckoutPage extends BasePage {
  async expectProduct(name: string): Promise<void> {
    await expect(this.page.getByText(name).filter({ visible: true }).first()).toBeVisible();
  }

  async fillShippingDetails(user: User): Promise<void> {
    await this.page.waitForLoadState('load');

    // A returning customer may already have a saved address, so hidden fields are skipped.
    await this.setField('address[name]', user.name);
    await this.setField('address[email]', user.email);
    await this.setField('address[phone]', user.phone);
    await this.setField('address[country]', shippingAddress.country);
    await this.setField('address[state]', shippingAddress.state);
    await this.setField('address[city]', shippingAddress.city);
    await this.setField('address[address]', shippingAddress.address);
    await this.setField('address[zip_code]', shippingAddress.zipCode);

    // Leaving the last field triggers an AJAX refresh of shipping and payment options.
    await this.page.keyboard.press('Tab');
    await this.page.waitForLoadState('networkidle');
  }

  /** Cash on delivery (or bank transfer), so that no real payment is ever attempted. */
  async selectOfflinePayment(): Promise<void> {
    const method = this.page
      .locator('input[name="payment_method"][value="cod"], input[name="payment_method"][value="bank_transfer"]')
      .first();
    // The theme hides the real radio button, so click it from inside the page.
    await method.evaluate((el: HTMLInputElement) => {
      if (!el.checked) el.click();
    });
    await expect(method).toBeChecked();
  }

  async placeOrder(): Promise<void> {
    // The terms box may be hidden too, or not present at all.
    const terms = this.page.locator('input[name="agree_terms_and_policy"]');
    if (await terms.count()) {
      await terms.last().evaluate((el: HTMLInputElement) => {
        if (!el.checked) el.click();
      });
      await expect(terms.last()).toBeChecked();
    }

    await this.page.getByRole('button', { name: /^\s*(check\s?out|place order)/i }).first().click();
  }

  async expectOrderSuccess(): Promise<void> {
    await expect(this.page).toHaveURL(/\/success/, { timeout: 45_000 });
    await expect(
      this.page.getByText(/successfully placed|thank you|order number/i).filter({ visible: true }).first(),
    ).toBeVisible();
  }

  /** Handles both text inputs and dropdowns. */
  private async setField(name: string, value: string): Promise<void> {
    const field = this.page.locator(`[name="${name}"]`).first();
    if (!(await field.isVisible())) return;

    const isSelect = await field.evaluate((el) => el.tagName === 'SELECT');
    if (!isSelect) {
      await field.fill(value);
      return;
    }
    // State and city options load after the previous choice.
    await expect.poll(() => field.locator('option').count()).toBeGreaterThan(1);
    const labels = (await field.locator('option').allTextContents()).map((t) => t.trim());
    const index = labels.indexOf(value);
    await field.selectOption({ index: index >= 0 ? index : 1 });
  }
}
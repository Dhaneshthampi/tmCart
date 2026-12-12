import { expect, Locator } from '@playwright/test';
import { BasePage } from './BasePage';
import { User } from '../utils/testData';

export class RegisterPage extends BasePage {
  // Scoped to the form, because the footer newsletter also has an email input.
  private form(): Locator {
    return this.page.locator('form').filter({ has: this.page.locator('input[name="password_confirmation"]') });
  }

  async goto(): Promise<void> {
    await this.open('/register');
  }

  async register(user: User): Promise<void> {
    const form = this.form();
    await form.locator('input[name="name"]').fill(user.name);
    await form.locator('input[name="email"]').fill(user.email);

    const phone = form.locator('input[name="phone"]');
    if (await phone.isVisible()) await phone.fill(user.phone);

    await form.locator('input[name="password"]').fill(user.password);
    await form.locator('input[name="password_confirmation"]').fill(user.password);
    await form.getByText('I am a customer').click();

    // The theme hides the real checkbox, so click it from inside the page.
    const terms = form.locator('input[name="agree_terms_and_policy"]').last();
    await terms.evaluate((el: HTMLInputElement) => {
      if (!el.checked) el.click();
    });
    await expect(terms).toBeChecked();

    await form.getByRole('button', { name: 'Register' }).click();
  }

  async expectRegistered(user: User): Promise<void> {
    await expect(this.page).not.toHaveURL(/\/register/);
    // Only a signed-in customer can open the account overview.
    await this.open('/customer/overview');
    await expect(this.page).toHaveURL(/\/customer\/overview/);
    await expect(this.main.getByText(user.name).first()).toBeVisible();
  }
}
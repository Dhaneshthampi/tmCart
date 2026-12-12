import { expect, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  private form(): Locator {
    return this.page.locator('form').filter({ has: this.page.locator('input[name="password"]') });
  }

  async goto(): Promise<void> {
    await this.open('/login');
  }

  async login(email: string, password: string): Promise<void> {
    const form = this.form();
    await form.locator('input[name="email"]').fill(email);
    await form.locator('input[name="password"]').fill(password);
    await form.getByRole('button', { name: /log\s?in/i }).click();
  }

  async expectLoggedIn(): Promise<void> {
    await expect(this.page).not.toHaveURL(/\/login/);
    await this.open('/customer/overview');
    await expect(this.page).toHaveURL(/\/customer\/overview/);
  }

  async expectError(message: RegExp): Promise<void> {
    await expect(this.page).toHaveURL(/\/login/);
    await expect(this.page.getByText(message).filter({ visible: true }).first()).toBeVisible();
  }

  /** Accepts either the browser's own "required" message or the site's message. */
  async expectRequiredFieldError(): Promise<void> {
    const nativeMessage = await this.form()
      .locator('input[name="email"]')
      .evaluate((el: HTMLInputElement) => el.validationMessage);

    if (nativeMessage) {
      await expect(this.page).toHaveURL(/\/login/);
      return;
    }
    await this.expectError(/(email|this).*(field)?.*required/i);
  }
}

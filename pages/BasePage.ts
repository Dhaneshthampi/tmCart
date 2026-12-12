import { Locator, Page } from '@playwright/test';

export class BasePage {
  /** Page content only, which leaves out the header mini-cart and the footer. */
  protected readonly main: Locator;

  constructor(protected readonly page: Page) {
    this.main = page.locator('main').first();
  }

  async open(path: string): Promise<void> {
    await this.page.goto(path, { waitUntil: 'domcontentloaded' });
    // The theme binds its AJAX buttons in scripts that run late.
    await this.page.waitForLoadState('load');
  }
}

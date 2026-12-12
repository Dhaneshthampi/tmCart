import { expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class ShopPage extends BasePage {
  /** Uses the header "Shop" link, as a shopper would. */
  async goto(): Promise<void> {
    await this.open('/');
    await this.page.getByRole('link', { name: 'Shop', exact: true }).filter({ visible: true }).first().click();
    await expect(this.page).toHaveURL(/\/products/);
    await this.page.waitForLoadState('load');
  }

  async openProduct(name: string): Promise<void> {
    await this.main
      .getByRole('heading', { name, exact: true })
      .getByRole('link')
      .first()
      .click();
    await this.page.waitForLoadState('load');
  }
}

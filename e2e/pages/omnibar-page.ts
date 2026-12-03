import { type Locator, type Page } from '@playwright/test';

export class OmnibarPage {
  constructor(readonly page: Page) {}

  readonly omnibarInput = (): Locator =>
    this.page.getByRole('combobox', { name: /search.*pages|type what to look for/i });
  readonly searchIconTrigger = (): Locator => this.page.getByTestId('searchPatientIcon');
  readonly compactTrigger = (): Locator => this.page.locator('[data-tutorial-target="search-patient-icon"]');
  readonly resultsListbox = (): Locator => this.page.getByRole('listbox');

  async gotoHome() {
    await this.page.goto('home');
  }

  async enableOmnibarFeatureFlag() {
    await this.page.addInitScript(() => {
      window.localStorage.setItem('openmrs:feature-flag:omnibar', 'true');
    });
  }

  async open(): Promise<Locator> {
    const input = this.omnibarInput();
    if (await input.isVisible()) {
      await input.click();
      return input;
    }

    const iconTrigger = this.searchIconTrigger();
    if (await iconTrigger.isVisible()) {
      await iconTrigger.click();
    } else {
      await this.compactTrigger().click();
    }

    await input.waitFor({ state: 'visible' });
    return input;
  }

  async typeQuery(query: string) {
    const input = await this.open();
    await input.fill('');
    await input.pressSequentially(query);
  }

  option(name: string | RegExp): Locator {
    return this.resultsListbox().getByRole('option', { name });
  }
}

import { Page, Locator } from '@playwright/test';

export class LoginPage {
  readonly page: Page;
  readonly usernameInput: Locator;
  readonly continueButton: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly errorBanner: Locator;

  constructor(page: Page) {
    this.page = page;
    this.usernameInput = page.locator('#username');
    this.continueButton = page.getByRole('button', { name: /continue/i });
    this.passwordInput = page.locator('#password');
    this.loginButton = page.getByRole('button', { name: /log in/i });
    this.errorBanner = page.getByText(/invalid|incorrect|authentication failed|unable to log in/i).first();
  }

  async goto() {
    await this.page.goto('https://o3.openmrs.org/openmrs/spa/login');
  }

  async login(username: string, password: string) {
    await this.usernameInput.fill(username);
    await this.continueButton.click();
    await this.passwordInput.fill(password);
    await this.loginButton.click();

    await this.page.waitForTimeout(1500);
    if (this.page.url().includes('/login/location')) {
      const outpatientOption = this.page.getByText('Outpatient Clinic', { exact: false }).first();
      await outpatientOption.click();
      const confirmBtn = this.page.getByRole('button', { name: /confirm/i });
      if (await confirmBtn.isVisible()) {
        await confirmBtn.click();
      }
    }
  }
}

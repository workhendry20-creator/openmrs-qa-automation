import { Page, Locator } from '@playwright/test';

export class PatientPage {
  readonly page: Page;
  readonly addPatientButton: Locator;
  readonly givenNameInput: Locator;
  readonly familyNameInput: Locator;
  readonly maleRadio: Locator;
  readonly dobDayInput: Locator;
  readonly dobMonthInput: Locator;
  readonly dobYearInput: Locator;
  readonly dobSingleInput: Locator;
  readonly registerButton: Locator;
  readonly searchButton: Locator;
  readonly searchInput: Locator;

  constructor(page: Page) {
    this.page = page;
    this.addPatientButton = page.getByRole('button', { name: /add patient/i });
    this.givenNameInput = page.locator('#givenName');
    this.familyNameInput = page.locator('#familyName');
    this.maleRadio = page.getByText('Male', { exact: true }).first();
    this.dobDayInput = page.locator('[aria-label="day"], [data-type="day"], span[role="spinbutton"]').first();
    this.dobMonthInput = page.locator('[aria-label="month"], [data-type="month"], span[role="spinbutton"]').nth(1);
    this.dobYearInput = page.locator('[aria-label="year"], [data-type="year"], span[role="spinbutton"]').nth(2);
    this.dobSingleInput = page.locator('#birthdate, input[placeholder*="dd"]').first();
    this.registerButton = page.getByRole('button', { name: /register patient/i });
    this.searchButton = page.getByRole('button', { name: /search patient/i });
    this.searchInput = page.getByPlaceholder(/search for a patient by name or identifier/i);
  }

  async openRegistrationForm() {
    await this.addPatientButton.click();
    await this.givenNameInput.waitFor({ state: 'visible' });
  }

  async registerNewPatient(firstName: string, lastName: string) {
    await this.givenNameInput.fill(firstName);
    await this.familyNameInput.fill(lastName);
    await this.maleRadio.click();

    if (await this.dobDayInput.isVisible()) {
      await this.dobDayInput.click();
      await this.page.keyboard.type('15081998');
    } else {
      await this.dobSingleInput.fill('15/08/1998');
      await this.dobSingleInput.press('Tab');
    }

    await this.registerButton.click();
  }

  async searchPatient(query: string) {
    await this.searchButton.click();
    await this.searchInput.fill(query);
    await this.searchInput.press('Enter');
  }
}

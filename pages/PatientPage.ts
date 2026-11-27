import { Page, Locator } from "@playwright/test";

export class PatientPage {
  readonly page: Page;
  readonly addPatientButton: Locator;
  readonly givenNameInput: Locator;
  readonly familyNameInput: Locator;
  readonly maleRadio: Locator;
  readonly femaleRadio: Locator;
  readonly dobDayInput: Locator;
  readonly dobSingleInput: Locator;
  readonly dobKnownNoButton: Locator;
  readonly yearsEstimatedInput: Locator;
  readonly registerButton: Locator;
  readonly searchButton: Locator;
  readonly searchInput: Locator;

  constructor(page: Page) {
    this.page = page;
    this.addPatientButton = page.getByRole("button", { name: /add patient/i });
    this.givenNameInput = page.locator("#givenName");
    this.familyNameInput = page.locator("#familyName");
    this.maleRadio = page.getByText("Male", { exact: true }).first();
    this.femaleRadio = page.getByText("Female", { exact: true }).first();
    this.dobDayInput = page.locator("[aria-label=\"day\"], [data-type=\"day\"], span[role=\"spinbutton\"]").first();
    this.dobSingleInput = page.locator("#birthdate, input[placeholder*=\"dd\"]").first();
    this.dobKnownNoButton = page.locator("div, fieldset").filter({ hasText: /date of birth known/i }).getByRole("tab", { name: /^No$/i }).or(page.locator("div, fieldset").filter({ hasText: /date of birth known/i }).getByText(/^No$/i)).last();
    this.yearsEstimatedInput = page.locator("#yearsEstimated, input[name=\"yearsEstimated\"], input[id*=\"year\" i], input[aria-label*=\"year\" i]").first();
    this.registerButton = page.getByRole("button", { name: /register patient/i });
    this.searchButton = page.getByRole("button", { name: /search patient/i });
    this.searchInput = page.getByPlaceholder(/search for a patient by name or identifier/i);
  }

  async openRegistrationForm() {
    await this.addPatientButton.click();
    await this.givenNameInput.waitFor({ state: "visible" });
  }

  async fillNameOnly(firstName: string, lastName: string) {
    await this.givenNameInput.fill(firstName);
    await this.familyNameInput.fill(lastName);
  }

  async fillNameAndGender(firstName: string, lastName: string) {
    await this.givenNameInput.fill(firstName);
    await this.familyNameInput.fill(lastName);
    await this.maleRadio.click();
  }

  async registerWithEstimatedAge(firstName: string, lastName: string, years: string) {
    await this.givenNameInput.fill(firstName);
    await this.familyNameInput.fill(lastName);
    await this.femaleRadio.click();
    await this.dobKnownNoButton.click();
    await this.yearsEstimatedInput.waitFor({ state: "visible" });
    await this.yearsEstimatedInput.fill(years);
    await this.registerButton.click();
  }

  async registerNewPatient(firstName: string, lastName: string) {
    await this.givenNameInput.fill(firstName);
    await this.familyNameInput.fill(lastName);
    await this.maleRadio.click();

    if (await this.dobDayInput.isVisible()) {
      await this.dobDayInput.click();
      await this.page.keyboard.type("15081998");
    } else {
      await this.dobSingleInput.fill("15/08/1998");
      await this.dobSingleInput.press("Tab");
    }

    await this.registerButton.click();
  }

  async searchPatient(query: string) {
    await this.searchButton.click();
    await this.searchInput.fill(query);
    await this.searchInput.press("Enter");
  }
}

import { test, expect } from "../fixtures/cdp-fixture";
import { LoginPage } from "../pages/LoginPage";
import { PatientPage } from "../pages/PatientPage";

test.describe("OpenMRS 3 Demo - Comprehensive Automated E2E Suite (15 Scenarios)", () => {
  const uniqueSuffix = Date.now().toString().slice(-5);
  const dynamicFirstName = `AutoQA${uniqueSuffix}`;
  const dynamicLastName = "TestPatient";
  const estFirstName = `EstQA${uniqueSuffix}`;
  const estLastName = "AgePatient";

  test("AUTO-01 [Negative]: Failed login with invalid password", async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login("admin", "WrongPass999");
    await expect(page).toHaveURL(/\/openmrs\/spa\/login/);
    await expect(loginPage.errorBanner).toBeVisible();
  });

  test("AUTO-02 [Negative]: Failed login with non-existent username", async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login("invalid_user_999", "Admin123");
    await expect(page).toHaveURL(/\/openmrs\/spa\/login/);
    await expect(loginPage.errorBanner).toBeVisible();
  });

  test("AUTO-03 [Positive]: Successful login with valid credentials & clinic location", async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login("admin", "Admin123");
    await expect(page).toHaveURL(/\/openmrs\/spa\/home/);
    await expect(page.getByText(/service queues/i).first()).toBeVisible();
  });

  test("AUTO-04 [Negative]: Mandatory validation on completely empty Patient Registration form", async ({ page }) => {
    const loginPage = new LoginPage(page);
    const patientPage = new PatientPage(page);
    await loginPage.goto();
    await loginPage.login("admin", "Admin123");
    await patientPage.openRegistrationForm();
    await patientPage.registerButton.click();
    await expect(page.getByText(/required/i).first()).toBeVisible();
    await expect(page).toHaveURL(/patient-registration/);
  });

  test("AUTO-05 [Negative]: Validation blocks submission when Gender and Birthdate are missing", async ({ page }) => {
    const loginPage = new LoginPage(page);
    const patientPage = new PatientPage(page);
    await loginPage.goto();
    await loginPage.login("admin", "Admin123");
    await patientPage.openRegistrationForm();
    await patientPage.fillNameOnly("PartialName", "Incomplete");
    await patientPage.registerButton.click();
    await expect(page.getByText(/required/i).first()).toBeVisible();
    await expect(page).toHaveURL(/patient-registration/);
  });

  test("AUTO-06 [Negative]: Validation blocks submission when Birthdate is missing", async ({ page }) => {
    const loginPage = new LoginPage(page);
    const patientPage = new PatientPage(page);
    await loginPage.goto();
    await loginPage.login("admin", "Admin123");
    await patientPage.openRegistrationForm();
    await patientPage.fillNameAndGender("NoDobName", "Incomplete");
    await patientPage.registerButton.click();
    await expect(page.getByText(/required/i).first()).toBeVisible();
    await expect(page).toHaveURL(/patient-registration/);
  });

  test("AUTO-07 [Positive]: Register patient using Estimated Age option", async ({ page }) => {
    const loginPage = new LoginPage(page);
    const patientPage = new PatientPage(page);
    await loginPage.goto();
    await loginPage.login("admin", "Admin123");
    await patientPage.openRegistrationForm();
    await patientPage.registerWithEstimatedAge(estFirstName, estLastName, "28");
    await expect(page).toHaveURL(/\/patient\/.*\/chart/, { timeout: 25000 });
    await expect(page.getByText(`${estFirstName} ${estLastName}`).first()).toBeVisible();
  });

  test("AUTO-08 [Positive]: Register new patient with exact birthdate & verify OpenMRS ID", async ({ page }) => {
    const loginPage = new LoginPage(page);
    const patientPage = new PatientPage(page);
    await loginPage.goto();
    await loginPage.login("admin", "Admin123");
    await patientPage.openRegistrationForm();
    await patientPage.registerNewPatient(dynamicFirstName, dynamicLastName);
    await expect(page).toHaveURL(/\/patient\/.*\/chart/, { timeout: 25000 });
    await expect(page.getByText(`${dynamicFirstName} ${dynamicLastName}`).first()).toBeVisible();
    await expect(page.getByText(/OpenMRS ID/i).first()).toBeVisible();
  });

  test("AUTO-09 [Positive]: Search newly registered patient by Given Name", async ({ page }) => {
    const loginPage = new LoginPage(page);
    const patientPage = new PatientPage(page);
    await loginPage.goto();
    await loginPage.login("admin", "Admin123");
    await patientPage.searchPatient(dynamicFirstName);
    await expect(page.getByText(`${dynamicFirstName} ${dynamicLastName}`).first()).toBeVisible();
  });

  test("AUTO-10 [Positive]: Search registered patient by Full Name", async ({ page }) => {
    const loginPage = new LoginPage(page);
    const patientPage = new PatientPage(page);
    await loginPage.goto();
    await loginPage.login("admin", "Admin123");
    await patientPage.searchPatient(`${dynamicFirstName} ${dynamicLastName}`);
    await expect(page.getByText(`${dynamicFirstName} ${dynamicLastName}`).first()).toBeVisible();
  });

  test("AUTO-11 [Negative]: Search non-existent patient displays empty state message", async ({ page }) => {
    const loginPage = new LoginPage(page);
    const patientPage = new PatientPage(page);
    await loginPage.goto();
    await loginPage.login("admin", "Admin123");
    await patientPage.searchPatient("NonExistentPatientXYZ99999");
    await expect(page.getByText(/no patients|sorry, no/i).first()).toBeVisible();
  });

  test("AUTO-12 [Positive]: Open Patient Chart from search result & verify clinical sections", async ({ page }) => {
    const loginPage = new LoginPage(page);
    const patientPage = new PatientPage(page);
    await loginPage.goto();
    await loginPage.login("admin", "Admin123");
    await patientPage.searchPatient("AutoQA");
    await page.getByText(/AutoQA\d+ TestPatient/i).first().click();
    await expect(page).toHaveURL(/\/patient\/.*\/chart/);
    await expect(page.getByText(/Patient summary|Vitals|Conditions/i).first()).toBeVisible();
  });

  test("AUTO-13 [Positive]: Navigate across clinical modules (Appointments & Service Queues)", async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login("admin", "Admin123");
    await page.getByRole("link", { name: /appointments/i }).first().click();
    await expect(page).toHaveURL(/\/appointments/);
    await page.getByRole("link", { name: /service queues/i }).first().click();
    await expect(page).toHaveURL(/\/service-queues/);
  });

  test("AUTO-14 [Positive]: Open Change Location modal/menu from top navigation bar", async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login("admin", "Admin123");
    const locationBtn = page.getByRole("button", { name: /outpatient clinic|change location/i }).first();
    await locationBtn.click();
    await expect(page.getByText(/select your location|outpatient clinic/i).first()).toBeVisible();
  });

  test("AUTO-15 [Positive]: Logout from active user session", async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login("admin", "Admin123");
    await page.getByRole("button", { name: /my account/i }).click();
    await page.getByRole("button", { name: /logout/i }).click();
    await expect(page).toHaveURL(/\/openmrs\/spa\/login/);
    await expect(loginPage.usernameInput).toBeVisible();
  });
});

import { test, expect } from '../fixtures/cdp-fixture';
import { LoginPage } from '../pages/LoginPage';
import { PatientPage } from '../pages/PatientPage';

test.describe('OpenMRS 3 Demo - Automated E2E Test Suite', () => {
  const uniqueSuffix = Date.now().toString().slice(-5);
  const dynamicFirstName = `AutoQA${uniqueSuffix}`;
  const dynamicLastName = 'TestPatient';

  test('AUTO-01 [Negative]: Failed login with invalid password', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login('admin', 'WrongPass999');

    await expect(page).toHaveURL(/\/openmrs\/spa\/login/);
    await expect(loginPage.errorBanner).toBeVisible();
  });

  test('AUTO-02 [Positive]: Successful login with valid credentials', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login('admin', 'Admin123');

    await expect(page).toHaveURL(/\/openmrs\/spa\/home/);
    await expect(page.getByText(/service queues/i).first()).toBeVisible();
  });

  test('AUTO-03 [Negative]: Mandatory validation on empty Patient Registration form', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const patientPage = new PatientPage(page);

    await loginPage.goto();
    await loginPage.login('admin', 'Admin123');
    await patientPage.openRegistrationForm();

    await patientPage.registerButton.click();
    await expect(page.getByText(/required/i).first()).toBeVisible();
    await expect(page).toHaveURL(/patient-registration/);
  });

  test('AUTO-04 [Positive]: Register new patient with dynamic data', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const patientPage = new PatientPage(page);

    await loginPage.goto();
    await loginPage.login('admin', 'Admin123');

    await patientPage.openRegistrationForm();
    await patientPage.registerNewPatient(dynamicFirstName, dynamicLastName);

    await expect(page).toHaveURL(/\/patient\/.*\/chart/, { timeout: 25_000 });
    await expect(page.getByText(`${dynamicFirstName} ${dynamicLastName}`).first()).toBeVisible();
    await expect(page.getByText(/OpenMRS ID/i).first()).toBeVisible();
  });

  test('AUTO-05 [Positive]: Search newly registered patient by given name', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const patientPage = new PatientPage(page);

    await loginPage.goto();
    await loginPage.login('admin', 'Admin123');

    await patientPage.searchPatient(dynamicFirstName);
    await expect(page.getByText(`${dynamicFirstName} ${dynamicLastName}`).first()).toBeVisible();
  });
});

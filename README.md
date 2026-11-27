# OpenMRS 3 Automated E2E Testing (Playwright + TypeScript)

Automated End-to-End (E2E) test suite for **OpenMRS 3 Demo (`o3.openmrs.org`)** built with **Playwright** and **TypeScript** using the **Page Object Model (POM)** pattern.

## Project Structure
```text
openmrs-qa-automation/
├── fixtures/
│   └── cdp-fixture.ts         # Chrome DevTools Protocol (CDP) connection fixture
├── pages/
│   ├── LoginPage.ts           # Locators & actions for Authentication & Location selection
│   └── PatientPage.ts         # Locators & actions for Patient Registration & Search
├── tests/
│   └── openmrs-e2e.spec.ts    # Automated E2E test scenarios (AUTO-01 to AUTO-05)
├── playwright.config.ts       # Playwright runner, timeout, screenshot & video config
└── package.json
```

## Covered Test Scenarios
| Test ID | Scenario | Type | Expected Outcome |
| :--- | :--- | :--- | :--- |
| **AUTO-01** | Failed login with invalid password | Negative | Error banner displayed; session remains on `/login` |
| **AUTO-02** | Successful login with valid credentials & clinic location | Positive | Redirected to `/home` dashboard; Service Queues visible |
| **AUTO-03** | Mandatory validation on empty Patient Registration form | Negative | Required validation errors shown; submission blocked |
| **AUTO-04** | Register new patient with dynamic timestamp data | Positive | Redirected to Patient Chart with generated `OpenMRS ID` |
| **AUTO-05** | Search newly registered patient by given name | Positive | Registered patient appears in search results |

## Handling Cloudflare Turnstile Protection (`connectOverCDP`)
The public OpenMRS 3 demo server (`o3.openmrs.org`) is protected by Cloudflare Turnstile bot verification, which blocks standard headless automation drivers. To run reliable E2E tests without altering application behavior, this suite connects Playwright to an active local Google Chrome session via **Chrome DevTools Protocol (`http://localhost:9222`)**.

## How to Run Locally
1. **Install dependencies:**
   ```bash
   npm install
   npx playwright install
   ```
2. **Start Google Chrome with Remote Debugging enabled:**
   ```bash
   /Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome --remote-debugging-port=9222 --user-data-dir="/tmp/chrome-qa-profile"
   ```
   Open `[https://o3.openmrs.org](https://o3.openmrs.org)` once in that browser window to initialize the session.
3. **Execute the Playwright test suite:**
   ```bash
   npx playwright test
   ```
4. **View the HTML test report:**
   ```bash
   npx playwright show-report
   ```

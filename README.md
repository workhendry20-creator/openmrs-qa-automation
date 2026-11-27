# OpenMRS 3 Quality Assurance Suite (E2E Automation & Performance Testing)

Comprehensive QA automation and performance testing repository for **OpenMRS 3 Demo (`o3.openmrs.org`)**, built with **Playwright**, **TypeScript**, and **Node.js** using the **Page Object Model (POM)** pattern.

> **Full Assessment Report:** View [`docs/QA_ASSESSMENT_REPORT.md`](./docs/QA_ASSESSMENT_REPORT.md) for the executive summary, defect findings, 15/15 E2E execution matrix, and API load test metrics.

## Project Structure
```text
openmrs-qa-automation/
├── docs/
│   ├── QA_ASSESSMENT_REPORT.md      # Complete QA assessment report & performance analysis
│   └── screenshots/                 # Execution evidence (Playwright HTML & Load Test)
├── fixtures/
│   └── cdp-fixture.ts               # Chrome DevTools Protocol (CDP) connection fixture
├── pages/
│   ├── LoginPage.ts                 # Locators & actions for Authentication & Location
│   └── PatientPage.ts               # Locators & actions for Registration & Patient Search
├── performance/
│   └── load-test.js                 # Concurrent API load test script (10 VUs / 30s)
├── tests/
│   └── openmrs-e2e.spec.ts          # 15 automated E2E test scenarios (AUTO-01 to AUTO-15)
├── playwright.config.ts             # Playwright runner, timeout, screenshot & video config
└── package.json
```

## Test Coverage & Results Summary
* **Automated E2E Suite (`tests/openmrs-e2e.spec.ts`):** **15/15 Passed** (`AUTO-01` – `AUTO-15`), covering positive/negative login, empty & partial form validations, exact birthdate & estimated age registration, patient search (given name, full name, empty state), Patient Chart verification, clinical module routing, location switching, and logout.
* **API Performance Test (`performance/load-test.js`):** **10 Virtual Users** over **30s** (`60 requests`, `1.80 req/s`, `0.00% error rate`, `Avg: 4802.22 ms`, `p95: 20083.50 ms`).

## How to Run Locally
1. **Install dependencies:**
   ```bash
   npm install
   npx playwright install
   ```
2. **Launch Google Chrome with Remote Debugging enabled (to pass Cloudflare Turnstile):**
   ```bash
   /Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome --remote-debugging-port=9222 --user-data-dir="/tmp/chrome-qa-profile"
   ```
3. **Run the 15-scenario Playwright E2E suite:**
   ```bash
   npx playwright test
   npx playwright show-report
   ```
4. **Run the API Performance & Load Test:**
   ```bash
   node performance/load-test.js
   ```

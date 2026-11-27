# QA Engineer Assessment Report — OpenMRS 3 (`o3.openmrs.org`)

**Author:** Hendry Bambang Siswanto  
**Target System:** OpenMRS 3 Reference Application Demo (`https://o3.openmrs.org/openmrs/spa/`)  
**Assessment Scope:** Manual Functional Testing, Defect Reporting, Automated E2E Testing (Playwright + TypeScript), and API Performance/Load Testing  

---

## 1. Executive Summary
Pengujian menyeluruh (*end-to-end quality assurance*) dilakukan terhadap aplikasi rekam medis elektronik berbasis web **OpenMRS 3 Demo** untuk memvalidasi fungsionalitas inti, ketahanan validasi input, stabilitas alur registrasi serta pencarian pasien, dan responsivitas API di bawah beban konkuren:

* **Manual Testing:** Pengujian eksploratif dan terstruktur mencakup alur autentikasi, pemilihan lokasi klinik, registrasi pasien (tanggal lahir eksak & estimasi usia), pencarian pasien, navigasi *Patient Chart*, pencatatan *Vitals & Biometrics*, *Appointments*, dan *Service Queues*. Dokumentasi lengkap tersedia pada Google Sheets Test Case.
* **Automated E2E Testing:** Sebanyak **15 skenario otomatis (`AUTO-01` – `AUTO-15`)** dibangun menggunakan **Playwright (TypeScript)** dengan arsitektur **Page Object Model (POM)** dan berhasil dieksekusi dengan tingkat kelulusan **15/15 Passed (100%)** dalam total waktu **1,3 menit**.
* **API Performance & Load Testing:** Simulasi beban **10 Virtual Users** selama **30 detik** menghasilkan **0.00% Error Rate** (60/60 permintaan sukses), namun mengidentifikasi latensi tinggi pada endpoint pencarian pasien (`p95: 20.30 s`) saat terjadi akses konkuren.

---

## 2. Manual Testing & Defect Summary
* **Manual Test Case Repository (Google Sheets):** `[Tempel Link Google Sheets Public View di Sini]`

### Key Observations & Defect Findings
| ID | Module | Summary / Observation | Severity | Status |
| :--- | :--- | :--- | :--- | :--- |
| **BUG-01** | Patient Search | Pencarian pasien menggunakan kata kunci parsial memiliki jeda respons yang terasa saat beban trafik tinggi dan tidak menampilkan indikator *loading skeleton* yang konsisten di beberapa kondisi jaringan. | Minor | Observed |
| **BUG-02** | Patient Registration | Pada komponen input tanggal lahir (`dd/mm/yyyy`), pengetikan angka secara cepat tanpa pemisah garis miring dapat menyebabkan segmen tahun tidak ter-commit sebelum tombol *Register patient* ditekan. | Minor | Observed |
| **BUG-03** | Session & Routing | Jika cookie lokasi klinik kedaluwarsa sementara sesi autentikasi masih aktif, aplikasi mengarahkan ulang ke `/login/location` tanpa pesan pemberitahuan konteks kepada pengguna. | Low | Observed |

---

## 3. Automated E2E Testing (Playwright + TypeScript)
### 3.1 Architecture & Technical Approach
* **Page Object Model (POM):** Pemisahan tanggung jawab antara *locator/action* (`pages/LoginPage.ts`, `pages/PatientPage.ts`) dan *test assertions* (`tests/openmrs-e2e.spec.ts`) untuk memudahkan pemeliharaan skrip.
* **Bot Protection Handling (`connectOverCDP`):** Server demo publik `o3.openmrs.org` dilindungi oleh verifikasi bot Cloudflare Turnstile yang memblokir *headless browser* standar. Kerangka uji ini menghubungkan Playwright ke sesi Google Chrome lokal melalui **Chrome DevTools Protocol (`http://localhost:9222`)** sembari membersihkan cookie sesi OpenMRS (`context.clearCookies()`) di setiap awal pengujian agar setiap skenario tetap terisolasi.

### 3.2 Automated Test Execution Matrix (15/15 Passed)
| Test ID | Scenario Description | Type | Duration | Result |
| :--- | :--- | :--- | :--- | :--- |
| **AUTO-01** | Failed login with invalid password | Negative | 3.3s | Passed |
| **AUTO-02** | Failed login with non-existent username | Negative | 3.2s | Passed |
| **AUTO-03** | Successful login with valid credentials & clinic location | Positive | 3.3s | Passed |
| **AUTO-04** | Mandatory validation on completely empty Patient Registration form | Negative | 4.5s | Passed |
| **AUTO-05** | Validation blocks submission when Gender & Birthdate are missing | Negative | 5.4s | Passed |
| **AUTO-06** | Validation blocks submission when Birthdate is missing | Negative | 5.3s | Passed |
| **AUTO-07** | Register patient using Estimated Age option | Positive | 8.5s | Passed |
| **AUTO-08** | Register new patient with exact birthdate & verify `OpenMRS ID` | Positive | 7.3s | Passed |
| **AUTO-09** | Search newly registered patient by Given Name | Positive | 5.7s | Passed |
| **AUTO-10** | Search registered patient by Full Name | Positive | 5.0s | Passed |
| **AUTO-11** | Search non-existent patient displays empty state message | Negative | 4.8s | Passed |
| **AUTO-12** | Open Patient Chart from search result & verify clinical sections | Positive | 6.9s | Passed |
| **AUTO-13** | Navigate across clinical modules (`Appointments` & `Service Queues`) | Positive | 3.7s | Passed |
| **AUTO-14** | Open `Change Location` modal/menu from top navigation bar | Positive | 4.1s | Passed |
| **AUTO-15** | Logout from active user session | Positive | 4.6s | Passed |

### 3.3 Playwright HTML Report Evidence
![Playwright E2E 15 Passed Report](./screenshots/playwright-e2e-15-passed.png)

---

## 4. API Performance & Load Testing
### 4.1 Test Configuration
* **Script:** `performance/load-test.js`
* **Virtual Users (VUs):** 10 concurrent users
* **Target Duration:** 30 seconds (total elapsed: **33.39 s**)
* **Think Time:** 1,000 ms per user iteration
* **Target Endpoints:**
  1. `GET /openmrs/ws/rest/v1/session` (Authentication & session validation)
  2. `GET /openmrs/ws/rest/v1/patient?q=AutoQA&v=default` (Patient search query)

### 4.2 Overall Performance Summary
* **Total Requests:** 60 requests
* **Throughput:** 1.80 req/s
* **Error Rate:** 0.00% (0 failed requests)
* **Overall Avg Latency:** 4,802.22 ms
* **Overall p95 Latency:** 20,083.50 ms (Min: 314.10 ms | Max: 21,295.20 ms)

### 4.3 Endpoint Breakdown
| Endpoint | Samples | Avg Latency (ms) | p95 Latency (ms) | Min (ms) | Max (ms) | Error Rate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GET /ws/rest/v1/session` | 30 | 1,808.04 | 5,799.50 | 314.10 | 6,092.70 | 0.00% |
| `GET /ws/rest/v1/patient?q=AutoQA` | 30 | 7,796.39 | 20,301.60 | 1,359.90 | 21,295.20 | 0.00% |

### 4.4 Performance Analysis & Evidence
* **Reliability:** Seluruh 60 permintaan berhasil diproses oleh server tanpa kegagalan HTTP (`0.00%` error rate), menandakan stabilitas koneksi yang baik untuk skala 10 pengguna konkuren.
* **Latency Bottleneck:** Endpoint pencarian pasien (`GET /ws/rest/v1/patient`) membutuhkan waktu rata-rata **4,3x lebih lambat** (`7.80 s` vs `1.81 s`) dibandingkan pengecekan sesi, dengan ekor latensi `p95` mencapai **20,30 detik**. Hal ini mengindikasikan beban kueri pencarian penuh (*full-text search* dengan representasi `v=default`) cukup berat ketika diakses secara bersamaan pada server demo bersama.

![Performance Load Test Terminal Output](./screenshots/performance-load-test.png)

---

## 5. Recommendations
1. **Optimasi Kueri Pencarian Pasien:** Gunakan representasi payload yang lebih ringkas (`v=custom:(uuid,display,identifiers)`) pada fitur *autocomplete* pencarian pasien daripada `v=default` untuk memangkas ukuran respons JSON dan menurunkan latensi `p95`.
2. **Debouncing Input Pencarian:** Terapkan *debounce* minimal `300–400 ms` pada kolom pencarian pasien di frontend agar tidak memicu permintaan API berulang saat pengguna masih mengetik.
3. **Peningkatan UX Input Tanggal Lahir:** Tambahkan validasi format *real-time* atau masker input otomatis pada kolom tanggal lahir agar pengguna tidak mengalami kegagalan submit akibat segmen tanggal yang belum terisi penuh.

const { chromium } = require("playwright");

(async () => {
  const VUS = 10;
  const DURATION_MS = 30000;
  const BASE_URL = "https://o3.openmrs.org";

  console.log("=== OpenMRS 3 API Performance & Load Test ===");
  console.log(`Target: ${BASE_URL} | Virtual Users: ${VUS} | Duration: ${DURATION_MS / 1000}s\n`);

  const browser = await chromium.connectOverCDP("http://localhost:9222");
  const context = browser.contexts()[0];
  const page = await context.newPage();

  await page.goto(`${BASE_URL}/openmrs/spa/home`, { waitUntil: "domcontentloaded" });

  const metrics = {
    session: [],
    patientSearch: [],
    errors: 0,
    totalRequests: 0,
  };

  const endTime = Date.now() + DURATION_MS;

  const runVirtualUser = async () => {
    while (Date.now() < endTime) {
      const res1 = await page.evaluate(async (url) => {
        const start = performance.now();
        const r = await fetch(url);
        return { status: r.status, duration: performance.now() - start };
      }, `${BASE_URL}/openmrs/ws/rest/v1/session`);

      metrics.totalRequests++;
      if (res1.status >= 200 && res1.status < 300) {
        metrics.session.push(res1.duration);
      } else {
        metrics.errors++;
      }

      const res2 = await page.evaluate(async (url) => {
        const start = performance.now();
        const r = await fetch(url);
        return { status: r.status, duration: performance.now() - start };
      }, `${BASE_URL}/openmrs/ws/rest/v1/patient?q=AutoQA&v=default`);

      metrics.totalRequests++;
      if (res2.status >= 200 && res2.status < 300) {
        metrics.patientSearch.push(res2.duration);
      } else {
        metrics.errors++;
      }

      await new Promise((r) => setTimeout(r, 1000));
    }
  };

  const startTest = Date.now();
  await Promise.all(Array.from({ length: VUS }, () => runVirtualUser()));
  const elapsedSec = (Date.now() - startTest) / 1000;

  const calcStats = (arr) => {
    if (!arr.length) return { count: 0, avg: 0, min: 0, max: 0, p95: 0 };
    const sorted = [...arr].sort((a, b) => a - b);
    const sum = sorted.reduce((a, b) => a + b, 0);
    const p95Idx = Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95));
    return {
      count: sorted.length,
      avg: (sum / sorted.length).toFixed(2),
      min: sorted[0].toFixed(2),
      max: sorted[sorted.length - 1].toFixed(2),
      p95: sorted[p95Idx].toFixed(2),
    };
  };

  const allDurations = [...metrics.session, ...metrics.patientSearch];
  const overall = calcStats(allDurations);
  const sessionStats = calcStats(metrics.session);
  const searchStats = calcStats(metrics.patientSearch);
  const rps = (metrics.totalRequests / elapsedSec).toFixed(2);
  const errorRate = ((metrics.errors / metrics.totalRequests) * 100).toFixed(2);

  console.log("--- PERFORMANCE TEST SUMMARY ---");
  console.log(`Total Requests   : ${metrics.totalRequests}`);
  console.log(`Elapsed Time     : ${elapsedSec.toFixed(2)} s`);
  console.log(`Throughput (RPS) : ${rps} req/s`);
  console.log(`Error Rate       : ${errorRate}% (${metrics.errors} failed)`);
  console.log(`Overall Avg      : ${overall.avg} ms | p95: ${overall.p95} ms | Min: ${overall.min} ms | Max: ${overall.max} ms\n`);

  console.log("--- BREAKDOWN BY ENDPOINT ---");
  console.table([
    {
      Endpoint: "GET /ws/rest/v1/session",
      Samples: sessionStats.count,
      "Avg (ms)": sessionStats.avg,
      "p95 (ms)": sessionStats.p95,
      "Min (ms)": sessionStats.min,
      "Max (ms)": sessionStats.max,
    },
    {
      Endpoint: "GET /ws/rest/v1/patient?q=AutoQA",
      Samples: searchStats.count,
      "Avg (ms)": searchStats.avg,
      "p95 (ms)": searchStats.p95,
      "Min (ms)": searchStats.min,
      "Max (ms)": searchStats.max,
    },
  ]);

  await page.close();
  process.exit(0);
})();

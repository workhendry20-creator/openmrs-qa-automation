const { chromium } = require("playwright");

(async () => {
  const STAGES = [
    { name: "Stage 1 - Warm Up (5 VUs)", vus: 5, durationMs: 15000 },
    { name: "Stage 2 - Normal Load (15 VUs)", vus: 15, durationMs: 20000 },
    { name: "Stage 3 - Peak Spike (25 VUs)", vus: 25, durationMs: 15000 },
  ];
  const BASE_URL = "https://o3.openmrs.org";

  console.log("=== OpenMRS 3 API Multi-Stage Performance & Load Test ===");
  console.log(`Target: ${BASE_URL} | Total Stages: ${STAGES.length} (Ramp-up 5 -> 15 -> 25 VUs)\n`);

  const browser = await chromium.connectOverCDP("http://localhost:9222");
  const context = browser.contexts()[0];
  const page = await context.newPage();

  await page.goto(`${BASE_URL}/openmrs/spa/home`, { waitUntil: "domcontentloaded" });

  const metrics = {
    session: [],
    location: [],
    patientSearch: [],
    errors: 0,
    totalRequests: 0,
  };

  const hitEndpoint = async (url, bucket) => {
    const res = await page.evaluate(async (targetUrl) => {
      const start = performance.now();
      try {
        const r = await fetch(targetUrl);
        return { status: r.status, duration: performance.now() - start };
      } catch (e) {
        return { status: 0, duration: performance.now() - start };
      }
    }, url);

    metrics.totalRequests++;
    if (res.status >= 200 && res.status < 300) {
      bucket.push(res.duration);
    } else {
      metrics.errors++;
    }
  };

  const startAll = Date.now();

  for (const stage of STAGES) {
    console.log(`Running ${stage.name} for ${stage.durationMs / 1000}s...`);
    const stageEnd = Date.now() + stage.durationMs;

    const worker = async () => {
      while (Date.now() < stageEnd) {
        await hitEndpoint(`${BASE_URL}/openmrs/ws/rest/v1/session`, metrics.session);
        await hitEndpoint(`${BASE_URL}/openmrs/ws/rest/v1/location?tag=Login%20Location`, metrics.location);
        await hitEndpoint(`${BASE_URL}/openmrs/ws/rest/v1/patient?q=AutoQA&v=default`, metrics.patientSearch);
        await new Promise((r) => setTimeout(r, 1000));
      }
    };

    await Promise.all(Array.from({ length: stage.vus }, () => worker()));
  }

  const elapsedSec = (Date.now() - startAll) / 1000;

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

  const allDurations = [...metrics.session, ...metrics.location, ...metrics.patientSearch];
  const overall = calcStats(allDurations);
  const sessionStats = calcStats(metrics.session);
  const locationStats = calcStats(metrics.location);
  const searchStats = calcStats(metrics.patientSearch);
  const rps = (metrics.totalRequests / elapsedSec).toFixed(2);
  const errorRate = ((metrics.errors / metrics.totalRequests) * 100).toFixed(2);

  console.log("\n--- MULTI-STAGE PERFORMANCE SUMMARY ---");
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
      Endpoint: "GET /ws/rest/v1/location",
      Samples: locationStats.count,
      "Avg (ms)": locationStats.avg,
      "p95 (ms)": locationStats.p95,
      "Min (ms)": locationStats.min,
      "Max (ms)": locationStats.max,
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

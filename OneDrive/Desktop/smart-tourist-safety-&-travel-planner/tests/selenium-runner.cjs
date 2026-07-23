const { spawn } = require("child_process");
const http = require("http");
const path = require("path");
const fs = require("fs");
const { Builder, Browser } = require("selenium-webdriver");
const chrome = require("selenium-webdriver/chrome");
const XLSX = require("xlsx");

// Import the 150 test cases from the CJS module
const testCases = require("./test-definitions.cjs");

const PORT = 3000;
const APP_URL = `http://localhost:${PORT}`;
const DB_FILE = path.resolve(__dirname, "../.data/db.json");

// API fetch helper for the test cases
function apiFetch(endpoint, options = {}) {
  return new Promise((resolve, reject) => {
    const url = `${APP_URL}${endpoint}`;
    const parsedUrl = new URL(url);
    const headers = {
      "Content-Type": "application/json",
      ...(options.headers || {})
    };
    
    const reqOptions = {
      method: options.method || "GET",
      headers: headers,
      hostname: parsedUrl.hostname,
      port: parsedUrl.port,
      path: parsedUrl.pathname + parsedUrl.search
    };
    
    const req = http.request(reqOptions, (res) => {
      let data = "";
      res.on("data", (chunk) => { data += chunk; });
      res.on("end", () => {
        try {
          resolve({
            status: res.statusCode,
            headers: {
              get: (name) => res.headers[name.toLowerCase()]
            },
            json: async () => JSON.parse(data)
          });
        } catch (e) {
          resolve({
            status: res.statusCode,
            headers: {
              get: (name) => res.headers[name.toLowerCase()]
            },
            json: async () => ({ error: "Response is not valid JSON", text: data })
          });
        }
      });
    });
    
    req.on("error", (err) => reject(err));
    if (options.body) {
      req.write(options.body);
    }
    req.end();
  });
}

// Helper to check if server is responsive on PORT 3000
function pingServer() {
  return new Promise((resolve) => {
    http.get(APP_URL, (res) => {
      resolve(res.statusCode === 200 || res.statusCode === 304);
    }).on("error", () => {
      resolve(false);
    });
  });
}

// Helper to wait for server to start up
async function waitForServer(timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const online = await pingServer();
    if (online) return true;
    await new Promise((r) => setTimeout(r, 500));
  }
  return false;
}

// Database helpers for shared testing context
function readDb() {
  try {
    if (fs.existsSync(DB_FILE)) {
      return JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));
    }
  } catch (e) {
    console.error("Error reading DB in tests:", e);
  }
  return {};
}

function writeDb(data) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (e) {
    console.error("Error writing DB in tests:", e);
  }
}

async function runSuite() {
  console.log("====================================================");
  console.log("      SELENIUM TEST SUITE RUNNER STARTING           ");
  console.log("====================================================");

  // Detect CI environment (GitHub Actions sets CI=true)
  const isCI = process.env.CI === "true" || process.env.CI === "1";
  console.log(`Running in ${isCI ? "CI (Headless)" : "LOCAL (Live Preview)"} mode.`);
  
  let serverProcess = null;
  const isOnline = await pingServer();
  
  if (!isOnline) {
    if (isCI) {
      // In CI the server is started externally by the workflow; just wait
      console.log("CI mode: Waiting for externally-started server on port 3000...");
      const ready = await waitForServer(30000);
      if (!ready) {
        console.error("CRITICAL: Server failed to start on port 3000 within 30s. Terminating tests.");
        process.exit(1);
      }
      console.log("Server is up and running!");
    } else {
      console.log("Server is offline. Spawning background server process...");
      // For local reliability we invoke tsx server.ts
      const tsxPath = path.resolve(__dirname, "../node_modules/tsx/dist/cli.mjs");
      serverProcess = spawn("node", [tsxPath, "server.ts"], {
        cwd: path.resolve(__dirname, ".."),
        stdio: "inherit"
      });
      
      console.log("Waiting for server to become online on port 3000...");
      const ready = await waitForServer();
      if (!ready) {
        console.error("CRITICAL: Server failed to start on port 3000. Terminating tests.");
        if (serverProcess) serverProcess.kill();
        process.exit(1);
      }
      console.log("Server is up and running!");
    }
  } else {
    console.log("Server is already running on port 3000. Re-using existing instance.");
  }
  
  // Set up Selenium WebDriver Options
  const options = new chrome.Options();

  if (isCI) {
    // CI: headless mode for GitHub Actions (no display server needed)
    console.log("Initializing Selenium Chrome Driver (CI HEADLESS MODE)...");
    options.addArguments("--headless=new");
    options.addArguments("--disable-gpu");
    options.addArguments("--no-sandbox");
    options.addArguments("--disable-dev-shm-usage");
    options.addArguments("--window-size=1400,900");
    options.addArguments("--disable-extensions");
    options.addArguments("--disable-background-networking");
    options.addArguments("--disable-sync");
    options.addArguments("--remote-debugging-port=9222");
  } else {
    // LOCAL: Live preview mode (no headless) so the user can watch the browser
    console.log("Initializing Selenium Chrome Driver (LIVE PREVIEW MODE)...");
    options.addArguments("--disable-gpu");
    options.addArguments("--no-sandbox");
    options.addArguments("--disable-dev-shm-usage");
    options.addArguments("--start-maximized");
    options.addArguments("--window-size=1400,900");
    // Keep the browser on top so it's visible
    options.addArguments("--disable-infobars");
    options.addArguments("--disable-extensions");
  }
  
  let driver;
  try {
    driver = await new Builder()
      .forBrowser(Browser.CHROME)
      .setChromeOptions(options)
      .build();
    // Set explicit window position and size
    await driver.manage().window().setRect({ x: 50, y: 50, width: 1400, height: 900 });
    console.log("WebDriver initialized in LIVE mode — Chrome window is now visible!");
  } catch (err) {
    console.error("CRITICAL: Failed to build selenium-webdriver Chrome driver:", err.message);
    if (serverProcess) serverProcess.kill();
    process.exit(1);
  }

  // Helper: inject a floating status banner at the BOTTOM of the page
  // (bottom-fixed so it never overlaps the header and won't intercept clicks)
  async function showLiveBanner(driver, id, name, category, index, total) {
    try {
      await driver.executeScript(`
        (function() {
          var existing = document.getElementById('__selenium_banner__');
          if (existing) existing.remove();
          var banner = document.createElement('div');
          banner.id = '__selenium_banner__';
          banner.style.cssText = [
            'position:fixed','bottom:0','left:0','right:0','z-index:2147483647',
            'background:linear-gradient(90deg,#1a1a2e 0%,#16213e 50%,#0f3460 100%)',
            'color:#e0e0ff','font-family:monospace','font-size:13px',
            'padding:8px 16px','display:flex','align-items:center',
            'justify-content:space-between','box-shadow:0 -2px 12px rgba(0,0,200,0.4)',
            'border-top:2px solid #00d4ff','pointer-events:none'
          ].join(';');
          banner.innerHTML = [
            '<span style="color:#00d4ff;font-weight:bold;">\u{1F916} SELENIUM LIVE TEST</span>',
            '<span style="color:#aaf;">',
              '[' + arguments[0] + '/' + arguments[1] + '] \u00a0',
              '<span style="color:#ffe066;">' + arguments[2] + '</span>',
              ' \u00a0|\u00a0 ',
              '<span style="color:#aaffaa;">' + arguments[3] + '</span>',
              ' \u2014 ' + arguments[4],
            '</span>',
            '<span style="color:#ff9f43;">\u25b6 RUNNING</span>'
          ].join('');
          document.body.appendChild(banner);
        })()
      `, index, total, id, category, name);
    } catch(e) { /* banner is cosmetic, ignore errors */ }
  }
  
  // Test run results container
  const results = [];
  const categories = {};
  
  // Context to pass to test runs
  const ctx = {
    appUrl: APP_URL,
    apiFetch,
    dbFile: DB_FILE,
    readDb,
    writeDb
  };
  
  console.log(`\nExecuting ${testCases.length} Test Cases in LIVE PREVIEW mode...\n`);
  console.log(">>> Watch the Chrome window to see each test running in real-time! <<<\n");
  // Navigate to the app first so the user sees it load
  await driver.get(APP_URL);
  await new Promise(r => setTimeout(r, 1500));
  
  for (let i = 0; i < testCases.length; i++) {
    const tc = testCases[i];
    if (!categories[tc.category]) {
      categories[tc.category] = { total: 0, passed: 0, failed: 0 };
    }
    categories[tc.category].total++;
    
    const start = Date.now();
    let status = "PASS";
    let details = "Assertion verified successfully.";

    // Show live banner before running
    await showLiveBanner(driver, tc.id, tc.name, tc.category, i + 1, testCases.length);
    
    try {
      // Execute the test run
      await tc.run(driver, ctx);
      categories[tc.category].passed++;
      console.log(`[PASS] ${tc.id}: ${tc.category} - ${tc.name}`);
      // Update banner to PASS state
      try {
        await driver.executeScript(`
          var b = document.getElementById('__selenium_banner__');
          if(b) {
            var span = b.querySelector('span:last-child');
            if(span) { span.textContent = '✅ PASS'; span.style.color='#00ff88'; }
          }
        `);
      } catch(e) {}
    } catch (error) {
      status = "FAIL";
      details = error.message || String(error);
      categories[tc.category].failed++;
      console.error(`[FAIL] ${tc.id}: ${tc.category} - ${tc.name}`);
      console.error(`       Reason: ${details}`);
      // Update banner to FAIL state
      try {
        await driver.executeScript(`
          var b = document.getElementById('__selenium_banner__');
          if(b) {
            var span = b.querySelector('span:last-child');
            if(span) { span.textContent = '❌ FAIL'; span.style.color='#ff4757'; }
          }
        `);
      } catch(e) {}
      try {
        const screenshot = await driver.takeScreenshot();
        const reportsDir = path.join(__dirname, "reports");
        if (!fs.existsSync(reportsDir)) {
          fs.mkdirSync(reportsDir, { recursive: true });
        }
        const screenshotPath = path.join(reportsDir, `failure_${tc.id}.png`);
        fs.writeFileSync(screenshotPath, screenshot, "base64");
        console.error(`       Saved screenshot to: ${screenshotPath}`);
        const currentUrl = await driver.getCurrentUrl();
        console.error(`       Current URL: ${currentUrl}`);
      } catch (screenshotErr) {
        console.error(`       Could not capture debug screenshot: ${screenshotErr.message}`);
      }
    }
    
    const duration = Date.now() - start;
    results.push({
      id: tc.id,
      category: tc.category,
      name: tc.name,
      status: status,
      duration: duration,
      details: details
    });

    // Brief pause between tests — shorter in CI mode for speed
    await new Promise(r => setTimeout(r, isCI ? 50 : 150));
  }
  
  // Tear down WebDriver
  console.log("\nTearing down Selenium WebDriver...");
  await driver.quit();
  
  // Tear down background Server
  if (serverProcess) {
    console.log("Stopping background server process...");
    // On windows we need to kill the process tree
    spawn("taskkill", ["/pid", serverProcess.pid, "/f", "/t"], { shell: true });
  }
  
  // Calculations
  const totalCount = results.length;
  const passedCount = results.filter(r => r.status === "PASS").length;
  const failedCount = totalCount - passedCount;
  const successRate = ((passedCount / totalCount) * 100).toFixed(2);
  
  console.log("\n====================================================");
  console.log("                 TEST RUN SUMMARY                   ");
  console.log("====================================================");
  console.log(`Total Run:   ${totalCount}`);
  console.log(`Passed:      ${passedCount}`);
  console.log(`Failed:      ${failedCount}`);
  console.log(`Success:     ${successRate}%`);
  console.log("====================================================");
  
  // Write Excel Report
  const reportsDir = path.join(__dirname, "reports");
  if (!fs.existsSync(reportsDir)) {
    fs.mkdirSync(reportsDir, { recursive: true });
  }
  
  const reportPath = path.join(reportsDir, "test_execution_report.xlsx");
  console.log(`Generating Excel Report: ${reportPath}`);
  
  const wb = XLSX.utils.book_new();
  
  // Dashboard Sheet Data
  const dashboardData = [
    ["Smart Tourist Safety & Travel Planner - E2E Selenium Test Report"],
    [],
    ["Summary Metrics", "Value"],
    ["Total Test Cases", totalCount],
    ["Passed Test Cases", passedCount],
    ["Failed Test Cases", failedCount],
    ["Success Rate", `${successRate}%`],
    ["Execution Date", new Date().toLocaleString()],
    [],
    ["Category Breakdown", "Total Cases", "Passed", "Failed", "Success Rate"]
  ];
  
  Object.keys(categories).forEach(cat => {
    const total = categories[cat].total;
    const passed = categories[cat].passed;
    const failed = categories[cat].failed;
    const rate = ((passed / total) * 100).toFixed(2);
    dashboardData.push([cat, total, passed, failed, `${rate}%`]);
  });
  
  const wsSummary = XLSX.utils.aoa_to_sheet(dashboardData);
  XLSX.utils.book_append_sheet(wb, wsSummary, "Summary Dashboard");
  
  // Detailed Log Sheet Data
  const logData = [
    ["Test Case ID", "Category", "Description", "Status", "Duration (ms)", "Execution Details"]
  ];
  
  results.forEach(r => {
    logData.push([r.id, r.category, r.name, r.status, r.duration, r.details]);
  });
  
  const wsLog = XLSX.utils.aoa_to_sheet(logData);
  XLSX.utils.book_append_sheet(wb, wsLog, "Detailed Log");
  
  XLSX.writeFile(wb, reportPath);
  console.log("Excel Report written successfully!");
  
  console.log("\nDone!");
  process.exit(failedCount > 0 ? 1 : 0);
}

runSuite().catch(err => {
  console.error("Critical error running test suite:", err);
  process.exit(1);
});

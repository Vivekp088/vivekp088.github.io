// Exercise the production hostname using local files. Never send a test visit.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const path = require("node:path");
const origin = "https://vivekp088.github.io";
const key = "vp-analytics-consent-portfolio-v3";
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.LOCAL_CHROME || undefined,
    args: ["--no-sandbox"],
  });
  try {
    const p = await browser.newPage({ viewport: { width: 320, height: 550 } });
    const requests = [], errors = [];
    p.setDefaultTimeout(5000);
    p.on("pageerror", e => errors.push(e.message));
    await p.route("**/*", async route => {
      const url = new URL(route.request().url());
      if (url.origin !== origin) {
        if (/googletagmanager|google-analytics|clarity\.ms/.test(url.hostname)) requests.push(url.pathname);
        return route.fulfill({ contentType: "application/javascript", body: "" });
      }
      const file = url.pathname + (url.pathname.endsWith("/") ? "index.html" : "");
      return route.fulfill({ path: path.join(__dirname, "..", file) }).catch(() => route.abort());
    });
    const visit = async path => p.goto(origin + path);
    const button = name => p.getByRole("button", { name, exact: true });
    await visit("/?private=test#unshared");
    assert(await button("Allow").isVisible());
    assert.deepEqual(requests, []);
    await button("No thanks").click();
    await visit("/profile/");
    assert(await button("Privacy settings").isVisible());
    assert.equal(await button("Allow").count(), 0);
    assert.deepEqual(requests, []);
    await button("Privacy settings").click();
    await button("Allow").click();
    await p.waitForFunction(() => window.__vpAnalyticsStarted);
    await p.waitForLoadState("networkidle");
    assert.deepEqual(requests, ["/gtm.js"]);
    await visit("/?private=test#unshared");
    assert.equal(await p.evaluate(() => dataLayer[1][1].page_location), origin + "/");
    await p.reload();
    assert.deepEqual(requests, Array(3).fill("/gtm.js"));
    await button("Privacy settings").click();
    await Promise.all([p.waitForEvent("load"), button("No thanks").click()]);
    await visit("/profile/");
    assert.equal(await p.evaluate(k => localStorage.getItem(k), key), "no");
    await p.evaluate(k => {
      localStorage.setItem("vp-analytics-consent","no");
      localStorage.setItem(k,"yes");
    }, key);
    await p.reload();
    assert.equal(await p.evaluate(k => localStorage.getItem(k), key), "no");
    assert.deepEqual(requests, Array(3).fill("/gtm.js"));
    assert.deepEqual(errors, []);
    console.log("Shared preference, opt-in requests, reload, withdrawal and legacy refusal passed.");
  } finally { await browser.close(); }
})();

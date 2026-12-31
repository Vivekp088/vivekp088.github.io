// Exercise the production hostname using local files. Never send a test visit.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const crypto = require("node:crypto");
// Require a new asset URL whenever the consent script changes (without resetting consent).
const root = path.join(__dirname, "..");
const version = crypto.createHash("sha256").update(fs.readFileSync(path.join(root, "privacy.js"))).digest("hex").slice(0, 12);
for (const page of ["index.html", "profile/index.html"]) {
  const html = fs.readFileSync(path.join(root, page), "utf8");
  assert(html.includes(`src="/privacy.js?v=${version}"`), `${page}: update privacy script cache version to ${version}`);
}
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
    assert(await button("Accept").isVisible());
    assert.deepEqual(requests, []);
    await button("Decline").click();
    await p.emulateMedia({reducedMotion:"reduce"});
    await visit("/");
    for(const width of [320,390,540,620]){
      await p.setViewportSize({width,height:740});
      const dock=await p.locator("#shelf5").boundingBox();
      const privacy=await button("Privacy settings").boundingBox();
      assert(dock.x>=0&&dock.x+dock.width<=privacy.x,"Dock clears privacy control at "+width);
      await p.click("#homeApps");
      await p.waitForSelector("#find9");
      await p.click("#restoreWelcome");
    }
    await p.setViewportSize({width:320,height:550});
    await visit("/profile/");
    assert(await button("Privacy settings").isVisible());
    assert.equal(await button("Accept").count(), 0);
    assert.deepEqual(requests, []);
    await button("Privacy settings").click();
    await button("Accept").click();
    await p.waitForFunction(() => window.__vpAnalyticsStarted);
    await p.waitForLoadState("networkidle");
    assert.deepEqual(requests, ["/gtm.js"]);
    await visit("/?private=test#unshared");
    assert.equal(await p.evaluate(() => dataLayer[1][1].page_location), origin + "/");
    await p.reload();
    assert.deepEqual(requests, Array(3).fill("/gtm.js"));
    await button("Privacy settings").click();
    await Promise.all([p.waitForEvent("load"), button("Decline").click()]);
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

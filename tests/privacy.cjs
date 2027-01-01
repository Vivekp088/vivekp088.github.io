// Exercise the production hostname using local files. Never send a test visit.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const crypto = require("node:crypto");
// Require a new asset URL whenever the consent script changes (without resetting consent).
const root = path.join(__dirname, "..");
const version = crypto.createHash("sha256").update(fs.readFileSync(path.join(root, "privacy.js"))).digest("hex").slice(0, 12);
for (const page of ["index.html", "profile/index.html", "practice/labs.js", "triage/index.html"]) {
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
    const p = await browser.newPage({ viewport: { width: 320, height: 550 }, serviceWorkers: "block" });
    const requests = [], errors = [], revoked = [];
    p.setDefaultTimeout(5000);
    p.on("pageerror", e => errors.push(e.message));
    p.on("console", msg => {
      if (msg.text() === "mock:revoked") revoked.push(msg.text());
    });
    await p.context().route("**/*", async route => {
      const url = new URL(route.request().url());
      if (url.origin !== origin) {
        if (/googletagmanager|google-analytics|clarity\.ms/.test(url.hostname)) requests.push(url.pathname);
        const mock = url.hostname === "www.googletagmanager.com" && url.pathname === "/gtm.js";
        return route.fulfill({ contentType: "application/javascript", body: mock ? `
          window.mockTag = true;
          window.clarity = (action, value) => {
            if (action === "consent" && value === false &&
                window["ga-disable-G-NNEPWDRP66"] &&
                dataLayer.at(-1)[2]?.analytics_storage === "denied") console.log("mock:revoked");
          };` : "" });
      }
      const file = url.pathname + (url.pathname.endsWith("/") ? "index.html" : "");
      return route.fulfill({ path: path.join(__dirname, "..", file) }).catch(() => route.abort());
    });
    const visit = async path => p.goto(origin + path);
    const button = name => p.getByRole("button", { name, exact: true });
    async function state(choice) {
      const enabled = choice === "yes";
      if (enabled) await p.waitForFunction(() => window.mockTag);
      assert.deepEqual(await p.evaluate(k => [
        localStorage.getItem(k), !!window.__vpAnalyticsStarted, !!window.dataLayer, !!window.mockTag,
        Object.keys(localStorage).concat(Object.keys(sessionStorage)).filter(k => /^(_ga|_clck|_clsk)/.test(k))
      ], key), [choice, enabled, enabled, enabled, []]);
      assert.deepEqual((await p.context().cookies()).filter(c => /^(_ga|_clck|_clsk)/.test(c.name)), []);
    }
    await visit("/?private=test#unshared");
    assert(await button("Accept").isVisible());
    await state(null);
    assert.deepEqual(requests, []);
    await button("Decline").click();
    await state("no");
    await p.reload();
    await state("no");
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
    await state("no");
    assert(await button("Privacy settings").isVisible());
    assert.equal(await button("Accept").count(), 0);
    assert.deepEqual(requests, []);
    await button("Privacy settings").click();
    await button("Accept").click();
    await state("yes");
    await p.waitForFunction(() => window.__vpAnalyticsStarted);
    await p.waitForLoadState("networkidle");
    assert.deepEqual(requests, ["/gtm.js"]);
    await visit("/?private=test#unshared");
    await state("yes");
    assert.deepEqual(await p.evaluate(() => dataLayer[1][1]), {
      page_location: origin + "/", page_referrer: "", allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    assert.deepEqual(await p.evaluate(() => dataLayer[0][2]), {
      analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied"
    });
    await p.evaluate(() => {
      for (const id of ["sender", "reply", "message"]) {
        const field = document.getElementById(id);
        field.value = "synthetic-contact@example.invalid";
        field.dispatchEvent(new Event("input", { bubbles: true }));
      }
    });
    assert.doesNotMatch(await p.evaluate(() => JSON.stringify(dataLayer)), /synthetic-contact|private=test|unshared/);
    await p.reload();
    await state("yes");
    assert.deepEqual(requests, Array(3).fill("/gtm.js"));
    await visit("/practice/security/?value=37#unshared");
    await state("yes");
    await p.locator("#choices button").first().click();
    assert.deepEqual(await p.evaluate(() => dataLayer.filter(row => row[0] === "event")
      .map(row => [row[1], row[2]])), ["practice_start", "practice_complete"].map(name =>
      [name, {send_to:"G-NNEPWDRP66", lab:"security"}]));
    assert.equal(await p.evaluate(() => dataLayer[1][1].page_location), origin + "/practice/security/");
    assert.deepEqual(requests, Array(4).fill("/gtm.js"));
    await button("Privacy settings").click();
    await Promise.all([p.waitForEvent("load"), button("Decline").click()]);
    await state("no");
    assert.equal(revoked.length, 1);
    await p.reload();
    await state("no");
    await p.locator("#choices button").first().click();
    await state("no");
    await visit("/profile/");
    await state("no");
    assert.equal(await p.evaluate(k => localStorage.getItem(k), key), "no");
    await p.evaluate(k => {
      localStorage.setItem("vp-analytics-consent","no");
      localStorage.setItem(k,"yes");
    }, key);
    await p.reload();
    assert.equal(await p.evaluate(k => localStorage.getItem(k), key), "no");
    assert.deepEqual(requests, Array(4).fill("/gtm.js"));
    // A failed withdrawal must never reload a stale approval.
    for (const blockRemoval of [false, true]) {
      await button("Privacy settings").click();
      await button("Accept").click();
      await state("yes");
      const before = requests.length;
      await p.evaluate(({key, blockRemoval}) => {
        for (const method of blockRemoval ? ["setItem", "removeItem"] : ["setItem"]) {
          const original = Storage.prototype[method];
          Storage.prototype[method] = function (name, ...args) {
            if (this === localStorage && name === key) {
              throw new DOMException("Simulated write failure", "QuotaExceededError");
            }
            return original.call(this, name, ...args);
          };
        }
      }, {key, blockRemoval});
      await button("Privacy settings").click();
      await Promise.all([p.waitForEvent("load"), button("Decline").click()]);
      for (let i = 0; i < 2; i++) {
        if (i) await p.reload();
        assert.equal(await p.evaluate(() => !!(window.__vpAnalyticsStarted || window.dataLayer)), false);
        assert.equal(requests.length, before);
        if (blockRemoval) {
          assert.equal(await p.evaluate(k => localStorage.getItem(k), key), "yes");
          assert.match(await p.locator("#vp-privacy-host [role=status]").innerText(), /this tab/);
        } else {
          await state(null);
        }
      }
      // Saving a new decision after storage recovers clears any fallback.
      await button("Decline").click();
      await state("no");
    }
    assert.equal(revoked.length, 3);
    // With no durable fallback, stay on the disabled document until retry.
    await button("Privacy settings").click();
    await button("Accept").click();
    await state("yes");
    const beforeRetry = requests.length;
    await p.evaluate(() => {
      const {setItem, removeItem} = Storage.prototype;
      window.restoreWrites = () => Object.assign(Storage.prototype, {setItem, removeItem});
      Storage.prototype.setItem = Storage.prototype.removeItem = () => {
        throw new DOMException("Writes blocked", "SecurityError");
      };
    });
    await button("Privacy settings").click();
    await button("Decline").click();
    assert.match(await p.locator("#vp-privacy-host [role=status]").innerText(), /Retry before leaving/);
    assert.equal(await p.evaluate(() => window["ga-disable-G-NNEPWDRP66"]), true);
    await p.evaluate(() => window.restoreWrites());
    await Promise.all([p.waitForEvent("load"), button("Decline").click()]);
    await state("no");
    assert.equal(requests.length, beforeRetry);
    const beforeBlocked = requests.length;
    await p.addInitScript(() => {
      Object.defineProperty(window, "localStorage", {get() { throw new DOMException("blocked", "SecurityError"); }});
    });
    await p.reload();
    await button("Accept").click();
    await p.waitForLoadState("networkidle");
    assert.equal(await p.evaluate(() => !!window.__vpAnalyticsStarted || !!window.dataLayer), false);
    assert.equal(requests.length, beforeBlocked);
    assert.deepEqual(errors, []);
    console.log("Fresh, declined, accepted, reload, withdrawal (including failed writes and removals), event minimization, legacy refusal and blocked storage passed.");
  } finally { await browser.close(); }
})();

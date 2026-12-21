const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.LOCAL_CHROME || undefined });
  try {
    for (const width of [320, 768, 1440]) {
      const p = await browser.newPage({ viewport: { width, height: 860 } });
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      p.on("dialog", (d) => d.accept());
      p.setDefaultTimeout(6500);
      const external = [];
      await p.route("**/*", route => {
        const url = new URL(route.request().url());
        if (url.origin === new URL(process.env.LAB_URL || "http://127.0.0.1:8921/").origin)
          return route.continue();
        external.push(url.hostname);
        return route.abort();
      });
      await p.goto(process.env.LAB_URL || "http://127.0.0.1:8921/");
      const download = async (el) => {
        const [file] = await Promise.all([p.waitForEvent("download"), el.click()]);
        assert(await file.path());
      };
      const fits = async () =>
        assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await fits();
      const decision = "request-log [role=status]";
      assert.match(await p.innerText("#inventoryScope"), /Empty/);
      assert.match(await p.innerText(decision), /BLOCK \/pageview/);
      await p.check("#analysis");
      assert.match(await p.innerText(decision), /BLOCK \/pageview/);
      await p.click("#apply");
      assert.equal(await p.locator("#features .allowed").count(), 2);
      assert.match(await p.innerText("#inventoryScope"), /4 names/);
      assert.match(await p.innerText(decision), /ALLOW \/pageview/);
      await p.reload();
      assert.match(await p.innerText("#reject"), /Withdraw/);
      await p.click("#reject");
      assert.match(await p.innerText(decision), /BLOCK \/pageview/);
      assert.doesNotMatch(await p.innerText(decision), /ALLOW \/pageview/);
      assert.match(await p.textContent("request-log details"), /ALLOW \/pageview/);
      assert.equal(await p.locator("#features .allowed").count(), 1);
      await p.click("#review");
      await p.selectOption("#entry [name=category]", "analytics");
      await p.fill("#entry [name=reason]", "Reviewed on staging");
      await p.click("#entry button");
      assert.match(await p.innerText("#decision"), /0 need review/);
      await download(p.locator("#auditReport"));
      await download(p.getByRole("button", { name: /WordPress policy/ }));
      await fits();
      await p.click("#reset");
      assert(await p.isHidden("request-log details"));
      assert.equal(await p.textContent("request-log details pre"), "");
      assert.match(await p.innerText("#inventoryScope"), /Empty/);
      assert.deepEqual(external, []);
      assert.deepEqual(errors, []);
      await p.close();
      console.log(width, "passed");
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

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
      await p.goto(process.env.LAB_URL || "http://127.0.0.1:8921/");
      const download = async (el) => {
        const [file] = await Promise.all([p.waitForEvent("download"), el.click()]);
        assert(await file.path());
      };
      const fits = async () =>
        assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await fits();
      await p.check("#analysis");
      await p.click("#apply");
      assert.equal(await p.locator("#features .allowed").count(), 2);
      await p.click("#reject");
      assert.equal(await p.locator("#features .allowed").count(), 1);
      await p.click("#review");
      await p.selectOption("#entry [name=category]", "analytics");
      await p.fill("#entry [name=reason]", "Reviewed on staging");
      await p.click("#entry button");
      assert.match(await p.innerText("#decision"), /0 need review/);
      await download(p.locator("#auditReport"));
      await download(p.getByRole("button", { name: /WordPress policy/ }));
      await fits();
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

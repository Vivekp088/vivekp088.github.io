const { chromium } = require("playwright");
const assert = require("node:assert/strict"),
  fs = require("node:fs");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.LOCAL_CHROME || undefined,
    args: ["--no-sandbox"],
  });
  try {
    for (const width of [320, 768, 1440]) {
      const p = await browser.newPage({ viewport: { width, height: 850 } });
      p.setDefaultTimeout(5000);
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      p.on("dialog", (d) => d.accept());
      const download = async (selector) => {
        const [f] = await Promise.all([p.waitForEvent("download"), p.click(selector)]);
        return fs.readFileSync(await f.path());
      };
      const fixture = (name, buffer) => ({ name, mimeType: "application/octet-stream", buffer });
      const fits = async () =>
        assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      const base = "http://127.0.0.1:8921/";
      await p.goto(process.env.LAB_URL || base);
      await fits();

      await p.click("#example");
      const brief = Buffer.from(
        "Link outage\nLab edge\nHigh above 100 ms for 3 observations\nMinute 2 · down · 0 consecutive high\nAvailability incident\n0 latency opens · 0 at default settings",
      );

      await p.setInputFiles("#networkBrief", fixture("monitor-shift.txt", brief));
      await p.waitForFunction(() =>
        document.querySelector("#draftStatus").textContent.includes("Draft ready"),
      );
      assert.equal(await p.inputValue("[name=priority]"), "urgent");
      assert.equal(await p.inputValue("[name=owner]"), "");
      await p.fill("[name=id]", "NET-03");
      await p.selectOption("[name=owner]", { index: 0 });
      await p.click("#entry button");
      await p.getByRole("button", { name: "Queue", exact: true }).click();
      assert.match(await p.innerText("tbody"), /Availability incident/);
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

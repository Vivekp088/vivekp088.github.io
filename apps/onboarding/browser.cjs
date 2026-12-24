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
      assert(await p.isDisabled("#closeTicket"));
      assert(await p.isDisabled("#send"));
      assert(await p.isDisabled("#packet"));
      assert.equal(await p.innerText("#stepTitle"), "5 / 6 passed · Device blocked");
      assert.equal(await p.innerText("#progressTitle"), "5 / 6 checks passed");
      assert.equal(await p.getAttribute("#progress", "aria-valuetext"), "5 of 6 checks passed");
      await p.click("#checks .fail");
      assert.equal(await p.inputValue("[name=gate]"), "device");
      await p.fill("[name=actor]", "Tech B");
      await p.fill("[name=note]", "Reconciled device assignment");
      await p.click("#entry button");
      assert.equal(await p.innerText("#stepTitle"), "Ready to hand off");
      assert.equal(await p.innerText("#progressTitle"), "6 / 6 checks passed");
      await p.click("#closeTicket");
      await p.fill("[name=actor]", "Tech B");
      await p.fill("[name=to]", "Tech C");
      await p.fill("[name=note]", "All six checks passed");
      await p.click("#entry button");
      await p.fill("#staff", "LAB-72");
      const packet = JSON.parse(await download("#packet"));
      assert.deepEqual(Object.keys(packet), ["schema","source","mode","request","closedAt","id","role","checks"]);
      assert.equal(packet.id, "LAB-72");
      assert.equal(packet.schema, "staff-handoff/1");
      assert.deepEqual(Object.values(packet.checks), Array(6).fill("pass"));
      assert.doesNotMatch(JSON.stringify(packet), /Tech B|Reconciled/);
      await p.fill("#staff", "invalid ID");
      assert(await p.isDisabled("#packet"));
      await p.fill("#staff", "LAB-72");
      assert(await p.isDisabled("#receipt"));
      const staff = await download("#send");
      const receipt = JSON.parse(await download("#receipt"));
      assert.equal(receipt.schema, "staff-csv-receipt/1");
      assert.equal(receipt.mode, "practice");
      assert.equal(receipt.source, "onboarding");
      assert.equal(receipt.bytes, staff.length);
      assert.equal(receipt.sha256, require("node:crypto").createHash("sha256").update(staff).digest("hex"));
      assert.deepEqual(receipt.handoff, packet);
      assert.equal(new Date(receipt.exportedAt).toISOString(), receipt.exportedAt);
      await p.selectOption("#role", "analyst");
      assert(await p.isDisabled("#receipt"));
      await p.selectOption("#role", "support");
      await download("#send");
      await p.waitForSelector("#receipt:enabled");
      await p.fill("#staff", "LAB-73");
      assert(await p.isDisabled("#receipt"));
      await fits();
      assert.equal(staff.toString(), '"id","role"\r\n"LAB-72","support"');
      assert.equal(JSON.parse(await download("#brief")).events.length, 9);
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

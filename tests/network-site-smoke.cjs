const pw = require("playwright"),
  chromium = pw[process.env.TEST_BROWSER || "chromium"],
  assert = require("node:assert/strict"),
  fs = require("node:fs");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.LOCAL_CHROME || undefined,
    args: process.env.TEST_BROWSER === "webkit" ? [] : ["--no-sandbox"],
  });
  try {
    {
      const assert = require("node:assert/strict");
      const p = await browser.newPage({ viewport: { width: 320, height: 740 } });
      const pageErrors = [];
      p.on("pageerror", (e) => pageErrors.push(e.message));
      p.setDefaultTimeout(10000);
      const download = async (selector) => {
        const [d] = await Promise.all([p.waitForEvent("download"), p.click(selector)]);
        assert(await d.path());
      };
      await p.goto(new URL("wire.html", process.env.NET_URL || "http://127.0.0.1:8765/").href);
      assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      for (const [k, count] of [
        ["lease", 1],
        ["name", 6],
        ["connect", 8],
        ["healthy", 9],
      ]) {
        await p.selectOption("#fault", k);
        assert.equal(await p.locator("#frames tr").count(), count);
        await p.selectOption("#guess", k);
        await p.click("#check");
        assert.match(await p.innerText("#feedback"), /Correct/);
      }
      await p.selectOption("#protocol", "TCP");
      assert.equal(await p.locator("#frames tr").count(), 3);
      await download("#download");
      await p.click('a[href="index.html#routed"]');
      await p.waitForSelector("#wan-scenario");
      assert.deepEqual(pageErrors, []);
      await p.close();
    }
    const p = await browser.newPage({ viewport: { width: 1280, height: 800 } }),
      errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(process.env.NET_URL || "http://127.0.0.1:8765/");
    await p.waitForFunction(() => document.querySelector("#passed").textContent === "6/6");
    {
      const pending = p.waitForEvent("download");
      await p.click("#brief-download");
      const brief = await pending;
      const content = require("node:fs").readFileSync(await brief.path(), "utf8");
      assert.ok(content.startsWith("Path audit"));
      assert.ok(content.includes("CHECKS PASSED\n6/6"));
    }
    await p.locator("#scenario").selectOption("missing-route");
    assert.match(await p.locator("#outcome").textContent(), /unexpected route/);
    await p.locator("#scenario").selectOption("guest-leak");
    await p.locator("#source").selectOption("Guest");
    assert.match(await p.locator("#outcome").textContent(), /permitted/);
    await p.locator("#scenario").selectOption("reference");
    assert.match(await p.locator("#outcome").textContent(), /policy denied/);
    await p.locator("#source").selectOption("Staff");
    await p.click("#pin");
    await p.selectOption("#scenario", "missing-route");
    assert.ok(await p.locator("#differences button").count());
    await p.locator("#differences button").first().click();
    await p.selectOption("#scenario", "reference");
    assert.equal(await p.locator("#differences button").count(), 0);
    await p.click("#release");
    await p.locator('[data-workspace="routed"]').click();
    await p.locator("#wan-scenario").selectOption("wan-down");
    assert.match(await p.locator("#wan-result").textContent(), /Link unavailable/);
    await p.locator("#wan-scenario").selectOption("alternate");
    assert.match(await p.locator("#wan-result").textContent(), /HQ → DR → Branch/);
    await p.locator("#wan-scenario").selectOption("loop");
    assert.match(await p.locator("#wan-result").textContent(), /Routing loop/);
    await p.locator("#wan-scenario").selectOption("reference");
    await p.locator('[data-workspace="capture"]').click();
    assert.equal(await p.locator("#packet-rows tr").count(), 3);
    await p.locator("#packet-filter").selectOption("UDP");
    assert.equal(await p.locator("#packet-rows tr").count(), 1);
    const [dl] = await Promise.all([
      p.waitForEvent("download"),
      p.locator("#packet-download").click(),
    ]);
    const bytes = fs.readFileSync(await dl.path());
    assert.equal(dl.suggestedFilename(), "training.pcap");
    await p
      .locator("#packet-file")
      .setInputFiles({
        name: "bad.pcap",
        mimeType: "application/octet-stream",
        buffer: bytes.subarray(0, -1),
      });
    await p.waitForFunction(() =>
      document.querySelector("#packet-status").classList.contains("fail"),
    );
    assert.equal(await p.locator("#packet-rows tr").count(), 0);
    await p
      .locator("#packet-file")
      .setInputFiles({ name: "sample.pcap", mimeType: "application/octet-stream", buffer: bytes });
    await p.waitForFunction(() =>
      document.querySelector("#packet-status").textContent.includes("3 records"),
    );
    await p.locator("#packet-filter").selectOption("all");
    assert.equal(await p.locator("#packet-rows tr").count(), 3);
    await p.locator('[data-workspace="addressing"]').click();
    await p.locator("#block").fill("10.20.0.0/26");
    assert.equal(await p.locator("#download").isDisabled(), true);
    await p.locator("#calculate").click();
    assert.match(await p.locator("#plan-status").textContent(), /insufficient/);
    await p.locator("#block").fill("10.20.0.0/24");
    await p.locator("#calculate").click();
    assert.match(await p.locator("#plan-status").textContent(), /136 remain/);
    await p.locator("#block").fill("10.30.0.0/24");
    assert.equal(await p.locator("#download").isDisabled(), true);
    assert.equal(await p.locator("#apply-plan").isDisabled(), true);
    await p.locator("#calculate").click();
    await p.locator("#apply-plan").click();
    assert.match(await p.locator("#segments").textContent(), /10.30.0.0\/26/);
    await p.locator("#editor summary").click();
    await p.locator("#edit-trunk").fill("10,20,40");
    await p.locator("#apply-config").click();
    assert.match(await p.locator("#outcome").textContent(), /destination VLAN missing/);
    await p.locator("#scenario").selectOption("reference");
    await p.screenshot({ path: "network-desktop.png", fullPage: true });
    await p.setViewportSize({ width: 320, height: 720 });
    await p.screenshot({ path: "network-mobile.png", fullPage: true });
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.deepEqual(errors, []);
    console.log(
      "PASS: office fault trace, routing failures and alternate path, capture import/export, VLSM, mobile layout",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

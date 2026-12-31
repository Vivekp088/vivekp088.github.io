const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.LOCAL_CHROME || undefined,
    args: ["--no-sandbox"],
  });
  try {
    for (const width of [390, 1280]) {
      const p = await b.newPage({ viewport: { width, height: 870 } }),
        errors = [];
      p.setDefaultTimeout(5000);
      p.on("dialog", (d) => d.accept());
      p.on("pageerror", (e) => errors.push(e.message));
      const fits = async () =>
        assert(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          p.url(),
        );
      const go = async (path) => {
        assert.deepEqual(errors, []);
        await p.goto("http://127.0.0.1:8921/" + path);
        await fits();
        console.log(width, path);
      };
      const click = (s) => p.click(s),
        text = (s) => p.innerText(s);
      await go("apps/");
      await p.getByText("Guided practice and walkthroughs", {exact:true}).click();
      for (let k = 0; k < 8; k++) {
        await p.locator("#switcher button").nth(k).click();
        await p.waitForFunction(
          (k) => !document.querySelectorAll("article")[k].hidden,
          k,
        );
        await fits();
      }
      await go("work/soc/case.html");
      await click(".primary");
      await click(".rail button:first-child");
      await click(".primary");
      await click('button:has-text("Ask the owner")');
      await p.fill(
        "textarea",
        "Correlate the three failures with the final event.",
      );
      await p.selectOption("select", "Investigate");
      const download = async (s) => {
        const [d] = await Promise.all([p.waitForEvent("download"), click(s)]);
        return require("fs").readFileSync(await d.path(), "utf8");
      };
      assert.equal(
        JSON.parse(await download('button:has-text("Export handoff")')).evidence
          .length,
        2,
      );
      await go("work/tools/inbox.html");
      for (let i = 0; i < 4; i++) {
        await p.locator("aside button").nth(i).click();
        for (let j = 0; j < 4; j++) await click("footer button.primary");
        assert(await p.isDisabled("footer button.primary"));
        await p.fill("textarea", "Confirmed resolution with caller.");
        await click("footer button.primary");
        assert.match(await download("footer button"), /Resolved/);
      }
      await go("work/network/path.html");
      for (let i = 0; i < 3; i++) await click("#step");
      assert.match(await text("#reason"), /DNS reply/);
      await p.selectOption("#fault", "0");
      for (let i = 0; i < 12; i++) await click("#step");
      assert.match(await text("#reason"), /HTTP response/);
      await go("work/bi/review.html");
      await click("summary");
      await click("#verify");
      await p.waitForFunction(() =>
        document
          .querySelector("#check")
          .textContent.includes("Verified all 52"),
      );
      await go("apps/monitor/");
      await p.selectOption("#trace", "office");
      assert.equal(await text("#position"), "1 / 120");
      await click("#step");
      await click("#mark");
      assert.match(await text("#marked"), /T\+1/);
      await go("apps/consent/");
      await click("#analysis");
      await click("#apply");
      await p.waitForFunction(() =>
        document
          .querySelector("request-log pre")
          .textContent.includes("ALLOW /pageview"),
      );
      await click("#reject");
      await p.waitForFunction(() =>
        document
          .querySelector("request-log pre")
          .textContent.split("\n")[2]
          .includes("BLOCK"),
      );
      await go("apps/samples/");
      for (const [n, col, val] of [
        [1, "material", "Reference sheet"],
        [2, "received", "2026-01-10"],
        [3, "id", "QC-104"],
      ]) {
        const target = p
          .locator('#sheet [role=gridcell][col-id="' + col + '"]')
          .nth(n);
        await target.click();
        await p.keyboard.press("ControlOrMeta+a");
        await p.keyboard.insertText(val);
        await p.keyboard.press("Enter");
      }
      await p.getByText("All rows valid", { exact: true }).waitFor();
      assert.equal(JSON.parse(await download("#gridSave")).edits.length, 4);
      await click("#transferBatch");
      assert.equal(await p.locator("#pick option").count(), 4);
      await go("apps/onboarding/");
      await click("#example");
      await p.fill("#tech", "T1");
      await p.fill("#proof", "Asset matches request.");
      await click("#decisionForm button[value=pass]");
      assert(await p.isEnabled("#closeTicket"));
      await go("apps/desk/");
      await click("#demoDesk");
      await p.selectOption("#board select", "Waiting");
      await p.reload();
      assert.equal(await p.inputValue("#board select"), "Waiting");
      await go("apps/inventory/");
      await click("#demoStock");
      await click("#generate");
      const code = await p.inputValue("#assignLabel [name=barcode]");
      await p.fill("#assignLabel [name=bin]", "B-04");
      await p.fill("#assignLabel [name=operator]", "VP");
      await click("#assignLabel .primary");
      assert.match(await text("#stockNote"), /assigned/);
      assert.match(await download("#downloadLabel"), new RegExp(code));
      await p.reload();
      await p.fill("#scan input", code);
      await click("#scan button");
      assert.match(await text("#stockNote"), /B-04/);
      await fits();
      await go("apps/assurance/");
      await click("#example");
      assert.equal(await p.locator("#compare details").count(), 3);
      await go("work/rutgers/");
      for (let i = 0; i < 3; i++) await click("#challenge button");
      assert.match(await download("#challenge button"), /Fictional incident/);
      assert.deepEqual(errors, []);
      await p.close();
    }
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

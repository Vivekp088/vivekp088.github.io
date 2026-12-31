const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.LOCAL_CHROME,
    args: ["--no-sandbox"],
  });
  try {
    const p = await browser.newPage({ viewport: { width: 375, height: 810 } }),
      errors = [];
    p.setDefaultTimeout(4200);
    p.on("pageerror", (e) => errors.push(e.message));
    const base = "http://127.0.0.1:8921/",
      act = (id) => p.click('[data-act="' + id + '"]'),
      role = (i) => p.selectOption("#role", { index: i }),
      note = (s) => p.fill("form [name=note]", s),
      submit = () => p.click("#page form button.primary");
    await p.goto(base + "?build=open#race");
    await p.waitForSelector("#race details[open].diagram");
    await p.goto(base + "shift/company.html");
    for (const width of [320, 768, 1536]) {
      await p.setViewportSize({ width, height: 820 });
      for (const k of ["home", "lifecycle", "ad", "access", "gpo", "grc", "audit", "log"]) {
        await act("go:" + k);
        await p.waitForSelector(
          'nav button[aria-current=page][data-act="go:' + k + '"]',
        );
        assert(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          width + " " + k,
        );
      }
    }
    await act("go:audit");
    await note("Quarterly review");
    await submit();
    assert.match(await p.innerText("#status"), /Auditor/);
    await role(2);
    await submit();
    await p.waitForSelector("details summary");
    assert.match(await p.innerText("#page"), /F-1/);
    await role(0);
    await act("go:ad");
    await act("disable");
    await act("go:audit");
    await role(2);
    await note("Disabled J38");
    await submit();
    assert.match(await p.innerText("#page"), /No open findings/);
    await role(0);
    await act("go:access");
    await p.selectOption("#who", "J32");
    await p.selectOption("#group", "Domain Admins");
    await note("Review");
    await submit();
    await role(1);
    await act("approve:REQ-1");
    assert.match(await p.innerText("#status"), /blocked/);
    await act("reject:REQ-1");
    await role(0);
    await act("go:gpo");
    await p.selectOption("#minutes", "5");
    await note("Enforce idle timeout");
    await submit();
    await p.reload();
    assert.equal(await p.inputValue("#minutes"), "5");
    await act("go:log");
    const [download] = await Promise.all([
      p.waitForEvent("download"),
      act("export"),
    ]);
    const data = JSON.parse(require("fs").readFileSync(await download.path()));
    assert.equal(data.findings[0].closed, "WP-2");
    assert.equal(
      data.tests[0].population.find((x) => x.id === "J38").active,
      true,
    );
    for (const width of [320, 390, 768, 1280, 1440]) {
      await p.setViewportSize({width, height: 810});
      await p.goto(base+"?view=site");
      for (const selector of [".bio h1", ".bio .primary", ".bio [download]", '.bio a[href="#contact"]']) {
        const box = await p.locator(selector).boundingBox();
        assert(box && box.y + box.height <= 810 && box.x >= 0 && box.x + box.width <= width, selector + " at " + width);
      }
      await p.click(".bio .primary");
      await p.getByText("Guided practice and walkthroughs", {exact:true}).click();
      await p.waitForSelector(".enterprise .start");
      await p.click(".allLabs summary");
      const paths = await p.locator(".allLabs a").evaluateAll(links => links.map(a => a.pathname));
      assert.equal(new Set(paths).size, 13);
      for (const path of paths.filter(x => x !== "/f1-race-intelligence/")) {
        assert.equal((await p.request.get(base + path.slice(1))).status(), 200, path);
      }
      await p.goto(base + "shift/company.html#lifecycle");
      await p.selectOption("#person", "J41");
      assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      const change = "CHG-" + width;
      const record = async () => {
        await p.fill("#pilot [name=change]", change);
        await p.selectOption("#outcome", "Rolled back");
        await note("Pilot reverted after verification");
        await submit();
      };
      await role(2);
      await record();
      assert.match(await p.innerText("#status"), /Switch to/);
      await role(0);
      await record();
      await p.reload();
      await p.selectOption("#person", "J41");
      assert((await p.innerText("#page")).includes(change + " · Rolled back"));
      await record();
      assert.match(await p.innerText("#status"), /unused change/);
      await p.selectOption("#person", "J38");
      assert.equal(await p.locator("#pilot").count(), 0);
    }
    assert.deepEqual(errors, []);
    console.log("Passed directory, policy, access review and audit lifecycle");
  } finally {
    await browser.close();
  }
})();

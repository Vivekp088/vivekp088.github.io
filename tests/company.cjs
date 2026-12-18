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
      for (const k of ["home", "ad", "access", "gpo", "grc", "audit", "log"]) {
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
    assert.deepEqual(errors, []);
    console.log("Passed directory, policy, access review and audit lifecycle");
  } finally {
    await browser.close();
  }
})();

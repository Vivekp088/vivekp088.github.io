const assert = require("node:assert/strict"),
  fs = require("node:fs"),
  pw = require("playwright"),
  type = process.env.TEST_BROWSER || "chromium";
(async () => {
  const b = await pw[type].launch({
    executablePath: process.env.LOCAL_CHROME || undefined,
    args: type === "webkit" ? [] : ["--no-sandbox"],
  });
  try {
    const p = await b.newPage(),
      errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    const base = "http://127.0.0.1:8921/work/";
    async function download(slug, name, check) {
      await p.goto(base + slug + "/datasets.html");
      const [d] = await Promise.all([
        p.waitForEvent("download"),
        p.locator('[data-download="' + name + '"]').click(),
      ]);
      check(fs.readFileSync(await d.path(), "utf8"));
    }
    await download("soc", "large", (t) =>
      assert.equal(t.trim().split("\n").length, 7800),
    );
    assert.match(await p.locator("body").innerText(), /Synthetic records are fictional/);
    await p.locator('a[href="index.html?sample=large"]').click();
    await p.locator("#events").waitFor({ state: "attached" });
    await p.waitForFunction(
      () => document.getElementById("events").textContent === "7800",
    );
    assert.equal(await p.locator("#alerts").textContent(), "1200");
    await download("tools", "fleet", (t) =>
      assert.equal(t.trim().split("\n").length, 1000),
    );
    await p.locator('a[href="index.html?ticket=slow"]').click();
    await p.locator("#status").waitFor({ state: "attached" });
    await p.waitForFunction(() =>
      document
        .getElementById("status")
        .textContent.includes("practice ticket: slow"),
    );
    await p.locator("#confirm").check();
    assert.match(await p.locator("#comparison").textContent(), /3 changed/);
    await download("bi", "large", (t) =>
      assert.equal(t.trim().split(/\r?\n/).length, 20001),
    );
    assert.match(await p.locator("body").innerText(), /Synthetic records are fictional/);
    await p.locator('a[href="index.html?sample=large"]').click();
    await p.locator("#tickets").waitFor({ state: "attached" });
    await p.waitForFunction(
      () => document.getElementById("tickets").textContent === "20000",
    );
    assert.equal(await p.locator("#origin").textContent(), "Service desk · large dataset");
    assert.deepEqual(errors, []);
    console.log(
      "PASS: all three data libraries, large downloads and direct loading",
    );
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

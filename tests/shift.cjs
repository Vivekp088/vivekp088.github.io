const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.LOCAL_CHROME,
    args: ["--no-sandbox"],
  });
  try {
    const p = await b.newPage({ viewport: { width: 360, height: 810 } }),
      err = [];
    p.setDefaultTimeout(4000);
    p.on("pageerror", (e) => err.push(e.message));
    const home = process.env.TEST_HOME || "http://127.0.0.1:8921/";
    const fit = async () =>
      assert(
        await p.evaluate(
          () => innerWidth >= document.documentElement.scrollWidth,
        ),
      );
    await p.route("**/safari/photos.json", (route) =>
      route.fulfill({ json: ["Sunrise.jpg", "sample.txt"] }),
    );
    await p.goto(home);
    await p.click("#walk");
    await p.getByText("Field journal", { exact: true }).click();
    await p.waitForSelector(".album img", { state: "attached" });
    assert.equal(await p.locator(".album img").count(), 1);
    await p.keyboard.press("Escape");
    assert.equal(await p.locator(".diagram").count(), 15);
    for (const key of [
      "city",
      "mara",
      "backbone",
      "campus",
      "bench",
      "watchfloor",
      "depot",
      "links",
    ]) {
      await p.evaluate((k) => setWorld(k), key);
      await fit();
    }
    await p.goto(home + "?role=security");
    await p.waitForSelector(".focus:visible");
    assert.match(await p.innerText(".focus:visible"), /detection lab/);
    await p.goto(home + "shift/");
    await fit();
    for (let i = 0; i < 8; i++) {
      await p.locator("nav button").nth(i).click();
      await p.waitForFunction((i) => active === i, i);
      for (let n = 0; n < 10 && (await p.locator("textarea").count()); n++) {
        const choices = p.locator("#task button");
        await choices.nth((n + i) % 2 ? 1 : 2).click();
        assert(await p.innerText("#response"));
        await choices.nth((n + i) % 2 ? 2 : 1).click();
      }
      assert.match(await p.innerText("#task"), /signed off/);
    }
    await p.reload();
    assert.equal(
      await p.locator("#cases button").filter({ hasText: "✓" }).count(),
      8,
    );
    await fit();
    assert.deepEqual(err, []);
  } finally {
    await b.close();
  }
})();

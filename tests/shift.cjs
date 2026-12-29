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
    await p.goto(home+"?view=site");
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
        const choices = p.locator("#task button:not(.clear-note)");
        if (i === 0 && n < 2) {
          await choices.first().click();
          const frame = p.frameLocator("iframe");
          if (n === 0) {
            await p.waitForSelector("#clip:enabled");
            assert.equal(await frame.locator("#staff").inputValue(), "J17");
            await frame.locator("h1").evaluate((e) => {
              const s = getSelection();
              s.selectAllChildren(e);
            });
            await p.click("#clip");
            assert.match(await p.innerText("#carry"), /Attached/);
          } else {
            await p.click("#draft");
            assert.match(
              await frame.locator("[name=subject]").inputValue(),
              /SC8.*Employee setup.*J17|SC8.*Employee setup.*IT onboarding/i,
            );
            assert.equal(
              await frame.locator("[name=priority]").inputValue(),
              "urgent",
            );
          }
          await p.locator("dialog form button").first().click();
        }
        await choices.nth((n + i) % 2 ? 1 : 2).click();
        assert(await p.innerText("#response"));
        const correct = choices.nth((n + i) % 2 ? 2 : 1);
        const note = p.getByLabel("Handoff note");
        if (i === 0 && n === 0) {
          const attached = await note.inputValue();
          assert.match(attached, /Employee setup/);
          await p.reload();
          assert.equal(await note.inputValue(), attached);
          await p.getByText("Clear note", {exact:true}).click();
          await correct.click();
          assert.match(await p.innerText("#response"), /Add evidence/);
          assert.equal(await p.locator("#log p").count(), 0);
          await note.fill(attached);
        } else {
          assert.equal(await note.inputValue(), "");
          await note.fill("Practice review " + i + "/" + n);
        }
        await correct.click();
        assert.equal(await p.locator("#log p").count(), n + 1);
      }
      assert.match(await p.innerText("#task"), /signed off/);
    }
    const [file] = await Promise.all([
      p.waitForEvent("download"),
      p.getByText("Save handoff", { exact: false }).first().click(),
    ]);
    const evidence = JSON.parse(require("fs").readFileSync(await file.path()));
    assert.equal(evidence.schema, "juniper-case/1");
    assert.equal(evidence.mode, "practice");
    assert.equal(evidence.complete, true);
    assert.equal(evidence.caseId, "JD-08");
    evidence.rows.forEach((r,i) => {
      assert.equal(r.sourceId, "JD-08-" + (i + 1));
      assert.equal(r.tool, evidence.tools[i]);
      assert.equal(r.note, "Practice review 7/" + i);
      assert(Number.isFinite(Date.parse(r.at)));
    });
    assert.equal(evidence.tools.length, evidence.rows.length);
    assert(evidence.tools.every(path => path.startsWith("work/") || path.startsWith("apps/")));
    await p.reload();
    assert.equal(
      await p.locator("#cases button").filter({ hasText: "✓" }).count(),
      8,
    );
    p.once("dialog", d => d.accept());
    await p.getByText("Restart case", { exact: true }).click();
    await p.reload();
    assert.equal(await p.locator("#cases button").filter({ hasText: "✓" }).count(), 7);
    assert.equal(await p.locator("#log p").count(), 0);
    await fit();
    assert.deepEqual(err, []);
  } finally {
    await b.close();
  }
})();

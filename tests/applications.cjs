const { chromium } = require("playwright"),
  a = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.LOCAL_CHROME || undefined,
    args: ["--no-sandbox", "--disable-gpu"],
  });
  try {
    const p = await b.newPage();
    p.setDefaultTimeout(2500);
    let errors = [];
    p.on("pageerror", (e) => errors.push(e));
    p.on("dialog", (d) => d.accept());
    for (let w of [320, 1400]) {
      await p.setViewportSize({ width: w, height: 790 });
      await p.goto("http://127.0.0.1:8921/apps/");
      await p.locator("details.collection > summary").last().click();
      await p.click("#disciplines summary");
      await p.click('#disciplines a[href="#soc"]');
      a.ok(await p.isVisible('article:visible canvas[data-kind="soc"]'));
      for (const [name, href] of [
        ["Learn", "/work/soc/"], ["Advanced", "/apps/monitor/"],
        ["Evidence", "/shift/company.html#audit"], ["Practice", "/shift/"],
      ]) {
        await p.getByRole("button", {name, exact:true}).press("Enter");
        a.equal(await p.locator("#paths [aria-pressed=true]").count(), 1);
        a.equal(await p.getAttribute(".enterprise .start", "href"), href);
        a.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      }
      await p.click(".allLabs summary");
      a.equal(await p.locator(".allLabs li:visible").count(),13);
      for (const item of await p.locator(".allLabs li").all()) {
        a.match(await item.innerText("small"), /min/);
        a.ok((await item.innerText("p")).length > 25);
      }
      a.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await p.click(".allLabs summary");
      const links = await p
        .locator("h2 a")
        .evaluateAll((nodes) => nodes.map((n) => n.href));
      a.equal(links.length, 8);
      const modules=await p.locator("article a").evaluateAll(nodes=>nodes.map(n=>n.href));
      for (const slug of ["monitor","consent","samples","onboarding","assurance","inventory","desk"]) {
        const link=new URL("/apps/"+slug+"/", p.url()).href;
        a.ok(modules.includes(link),slug);
        await p.goto(link);
        await p.click("#example");
        await p.reload();
        a.match(await p.innerText("#location"), /[1-9]\d* \/ 10/);
        for (const btn of await p.locator("#actions button").all()) {
          await btn.click();
          a.ok(
            await p.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
            link + w,
          );
        }
        for (const btn of await p.locator("#tabs button").all()) {
          await btn.click();
          a.ok(
            await p.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
            link + w,
          );
        }
        const save = async (id) => {
          const pending = p.waitForEvent("download");
          await p.click(id);
          return (await pending).path();
        };
        const file = await save("#save");
        const csv = await save("#template");
        await p.click("#reset");
        await p.click("#load");
        await p.setInputFiles("#file", csv);
        await p.waitForFunction(() =>
          document.querySelector("#location").textContent.includes("1 / 10"),
        );
        await p.click("#restore");
        await p.setInputFiles("#file", file);
        await p.waitForFunction(() =>
          document.querySelector("#location").textContent.match(/[2-9] \/ 10/),
        );
        if (link.includes("assurance")) {
          await p
            .getByRole("button", { name: "Baseline files", exact: true })
            .click();
          await p.setInputFiles("#entry input", {
            name: "test.txt",
            mimeType: "text/plain",
            buffer: Buffer.from("abc"),
          });
          await p.click("#entry button");
          await p.waitForFunction(() =>
            document.body.innerText.includes("ba7816bf"),
          );
        }
        if (link.includes("inventory")) {
          await p
            .getByRole("button", { name: "Allocate", exact: true })
            .click();
          await p.fill("[name=units]", "45");
          await p.fill("[name=order]", "S1");
          await p.click("#entry button");
          a.match(await p.innerText("#notice"), /Short by 5/);
        }
        console.log(w, link);
      }
      a.deepEqual(errors, []);
    }
  } finally {
    await b.close();
  }
})();

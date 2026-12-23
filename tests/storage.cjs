const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.LOCAL_CHROME,
    args: ["--no-sandbox"],
  });
  try {
    for (const lab of [
      "onboarding",
      "desk",
      "monitor",
      "inventory",
      "samples",
      "assurance",
      "consent",
    ]) {
      const p = await b.newPage({ viewport: { width: 390, height: 810 } });
      try {
        p.setDefaultTimeout(3500);
        let accept = true;
        p.on("dialog", (d) => (accept ? d.accept() : d.dismiss()));
        await p.goto("http://127.0.0.1:8921/apps/" + lab + "/");
        const click = (sel) => p.locator(sel).evaluate((b) => b.click());
        const journal = () =>
          p.evaluate(() => localStorage.getItem(storageKey));
        await click("#example");
        const saved = await journal();
        assert(JSON.parse(saved).events.length);
        if (lab === "onboarding") {
          assert.equal(
            await p.innerText("#stepTitle"),
            "5 / 6 passed · Device blocked",
          );
          assert.equal(
            await p.innerText("#progressTitle"),
            "5 / 6 checks passed",
          );
          for (const id of ["#packet", "#closeTicket", "#send"])
            assert(await p.isDisabled(id));
          assert.equal(await p.locator("#checks .fail").count(), 1);
        }
        await p.reload();
        assert.equal(await journal(), saved);
        accept = false;
        await click("#reset");
        assert.equal(await journal(), saved);
        await click("#restore");
        await p.setInputFiles("#file", {
          name: "unknown.json",
          mimeType: "application/json",
          buffer: Buffer.from('{"schema":"unknown","events":[]}'),
        });
        await p.waitForSelector("#notice.bad", { state: "attached" });
        assert.equal(await journal(), saved);
        await p.reload();
        await click("#restore");
        await p.setInputFiles("#file", {
          name: "cut.json",
          mimeType: "application/json",
          buffer: Buffer.from(saved.slice(0, -9)),
        });
        await p.waitForSelector("#notice.bad", { state: "attached" });
        assert.equal(await journal(), saved);
        await p.reload();
        await p.evaluate(() => {
          File.prototype.text = async () => {
            throw new DOMException("Read interrupted", "NotReadableError");
          };
        });
        await click("#restore");
        await p.setInputFiles("#file", {
          name: "interrupted.json",
          mimeType: "application/json",
          buffer: Buffer.from(saved),
        });
        await p.waitForSelector("#notice.bad", { state: "attached" });
        assert.match(await p.innerText("#notice"), /Read interrupted/);
        assert.equal(await journal(), saved);
        accept = true;
        await p.evaluate(() => {
          Storage.prototype.setItem = () => {
            throw new DOMException("full", "QuotaExceededError");
          };
        });
        await click("#reset");
        assert.match(await p.innerText("#notice"), /Storage full/);
        assert.equal(await journal(), saved);
        await p.reload();
        await click("#reset");
        await p.reload();
        assert.equal(JSON.parse(await journal()).events.length, 0);
        console.log(lab, "PASS");
      } finally {
        await p.close();
      }
    }
  } finally {
    await b.close();
  }
})();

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
      assert.match(await p.innerText("#verdict"), /3 differences/);
      await p.click("#reset");
      const f = fixture("demo.txt", Buffer.from("abc"));
      await p.setInputFiles("#originals", f);
      const baseline = await download("#saveManifest");
      assert.match(JSON.parse(baseline)["demo.txt"], /^ba7816bf/);
      await p.click("#reset");
      await p.setInputFiles("#manifest", fixture("manifest.json", baseline));
      await p.waitForFunction(() => document.querySelector("#baseCount").textContent.includes("1"));
      await p.setInputFiles("#copies", f);
      await p.getByText("All file contents match").waitFor();
      assert.match(await p.innerText("#advice"), /File integrity only/);
      const repeated = Buffer.from('{"demo.txt":"' + "0".repeat(64) + '",' + baseline.toString().slice(1));
      await p.setInputFiles("#manifest", fixture("repeat.json", repeated));
      await p.getByText(/Duplicate manifest path/).waitFor();
      assert.deepEqual(JSON.parse(await download("#saveManifest")), JSON.parse(baseline));
      await p.reload();
      await p.getByText("All file contents match").waitFor();
      await p.setInputFiles("#copies", fixture("demo.txt", Buffer.from("different")));
      await p.getByText("changed · demo.txt").waitFor();
      assert.match((await download("#exceptionReport")).toString(), /changed/);
      await fits();
      await p.click("#reset");
      await p.reload();
      assert.match(await p.innerText("#verdict"), /Waiting for both sets/);
      assert(!await p.evaluate(() => JSON.stringify(localStorage).includes("demo.txt")));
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

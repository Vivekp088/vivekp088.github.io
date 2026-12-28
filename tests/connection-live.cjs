// Opt-in integration check. Only availability flags are logged.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.LOCAL_CHROME,
    args: ["--no-sandbox"],
  });
  try {
    const p = await browser.newPage();
    await p.goto("http://127.0.0.1:8921/#connection");
    await p.check("#providerLookup");
    await p.click("#routeDetails summary");
    await p.click("#startTest", { timeout: 5000 });
    await p.waitForFunction(
      () => ["STOPPED", "FINISH"].includes(document.getElementById("phase").textContent),
      null,
      { timeout: 60000 },
    );
    const flags = await p.evaluate(() => {
      const read = (id) => document.getElementById(id).textContent;
      return {
        complete: read("phase") === "FINISH",
        download: +read("down") > 0,
        upload: +read("up") > 0,
        ip: !document.getElementById("revealIp").hidden,
        network: !/unavailable|differ|lookup off|Internet provider/i.test(read("carrier")),
        client: read("originCity").includes(","),
        edge: read("edgeCode").startsWith("Cloudflare"),
        city: read("edgeCity").length > 3 && !read("edgeCity").includes("unavailable"),
      };
    });
    console.log(flags);
    assert(flags.complete && flags.download && flags.upload);
  } finally {
    await browser.close();
  }
})();

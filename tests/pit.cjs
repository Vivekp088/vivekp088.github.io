const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.LOCAL_CHROME || undefined,
    args: ["--no-sandbox"],
  });
  try {
    const p = await b.newPage({ viewport: { width: 1360, height: 1050 } });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.setDefaultTimeout(6500);
    let hits = 0,
      offline = false,
      broken = false;
    await p.route("https://speed.cloudflare.com/**", async (r) => {
      hits++;
      const u = new URL(r.request().url()),
        headers = {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Expose-Headers": "cf-ray",
          "cf-ray": "fake-EWR",
        };
      const answer = (body) => r.fulfill({ body, headers }).catch(() => {});
      if(u.pathname==="/cdn-cgi/trace")return answer("ip=192.0.2.4\ncolo=EWR\nloc=US\n");
      if (u.pathname === "/meta")
        return answer(
          JSON.stringify({
            colo: "EWR",
            city: "Newark",
            region: "New Jersey",
            country: "US",
            asn: 64500,
            asOrganization: "Example Network",
            clientIp: "192.0.2.4",
          }),
        );
      if (u.pathname === "/locations")
        return answer(JSON.stringify([{ iata: "EWR", city: "Newark", cca2: "US" }]));
      if (offline) return r.abort();
      await new Promise((resolve) => setTimeout(resolve, 24));
      return answer(Buffer.alloc(broken ? 1 : Number(u.searchParams.get("bytes"))));
    });
    await p.goto("http://127.0.0.1:8921/");
    await p.fill("#command", "speed");
    await p.press("#command", "Enter");
    await p.waitForSelector("#startTest");
    assert.equal(hits, 0);
    await p.click("#startTest");
    await p.waitForSelector("#runs tr");
    assert.equal(await p.innerText("#edgeCity"), "Newark, US");
    assert(!(await p.innerText("#pit")).includes("192.0.2.4"));
    assert.equal(await p.locator("#echoes circle").count(), 7);
    assert.notEqual(await p.innerText("#downPing"), "—");
    for (const width of [1360, 390, 320]) {
      await p.setViewportSize({ width, height: 1050 });
      assert(
        await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        String(width),
      );
      if (process.env.SHOTS)
        await p.locator("#pit").screenshot({ path: "/tmp/pit" + width + ".png" });
    }
    await p.click("#revealIp");
    assert.equal(await p.innerText("#publicIp"), "192.0.2.4");
    await p.click("#startTest");
    await p.click("#startTest");
    await p.waitForSelector('#phase:text("STOPPED")');
    assert.equal(await p.locator("#runs tr").count(), 1);
    assert.equal(await p.innerText("#revealIp"), "Reveal");
    broken = true;
    await p.click("#startTest");
    await p.waitForSelector("#progressText.error");
    assert.equal(await p.innerText("#down"), "—");
    await p.click("#pitClear");
    assert.equal(await p.locator("#runs tr").count(), 0);
    assert.deepEqual(errors, []);
    console.log("Passed telemetry, redaction, cancellation, incomplete transfers and layout");
  } finally {
    await b.close();
  }
})();

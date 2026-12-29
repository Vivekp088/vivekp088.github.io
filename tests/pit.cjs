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
    let fallback = false,
      hits = 0,
      lookups = 0,
      broken = false;
    await p.route("https://speed.cloudflare.com/**", async (r) => {
      hits++;
      const u = new URL(r.request().url()),
        headers = {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Expose-Headers": "cf-ray",
          "cf-ray": "fake-EWR",
        };
      if (fallback) {
        delete headers["cf-ray"];
        if (u.pathname === "/cdn-cgi/trace") return r.abort();
        if (u.pathname === "/meta")
          return r.fulfill({
            headers,
            json: fallback === 1 ? { colo: "ewr", clientIp: "192.0.2.4" } : {},
          });
      }
      const answer = (body) => r.fulfill({ body, headers }).catch(() => {});
      if (u.pathname === "/cdn-cgi/trace") return answer("ip=192.0.2.4\ncolo=EWR\nloc=US\n");
      await new Promise((resolve) => setTimeout(resolve, 24));
      return answer(Buffer.alloc(broken ? 1 : Number(u.searchParams.get("bytes"))));
    });
    await p.route("https://api.ipapi.is/**", (r) => {
      lookups++;
      return r.fulfill({
        headers: { "Access-Control-Allow-Origin": "*" },
        json: {
          ip: "192.0.2.4",
          location: { city: "Example City", country_code: "US" },
          asn: { asn: 64500, org: "Example Network" },
        },
      });
    });
    await p.goto("http://127.0.0.1:8921/?view=site");
    await p.fill("#command", "speed");
    await p.press("#command", "Enter");
    await p.waitForSelector("#startTest");
    assert.equal(hits, 0);
    assert.equal(new URL(p.url()).pathname, "/network/");
    await p.check("#remember");
    await p.click("#startTest");
    await p.waitForSelector("#runs tr");
    await p.click("#routeDetails summary");
    assert.equal(await p.innerText("#edgeCity"), "Newark, United States");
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
    assert.equal(lookups, 0);
    fallback = 1;
    await p.check("#providerLookup");
    await p.click("#startTest");
    await p.waitForSelector("#runs tr:nth-child(2)");
    assert.equal(lookups, 1);
    assert.match(await p.innerText("#compare"), /Latest change/);
    assert.equal(await p.locator("#downGraph circle").count(), 3);
    assert.equal(await p.locator("#jitterGraph circle").count(), 6);
    const saved = await p.evaluate(() => localStorage.getItem("vp.network.summary.v2"));
    assert.equal(JSON.parse(saved).length, 2);
    assert(!saved.includes("192.0.2.4") && !saved.includes("Example City"));
    assert.match(await p.innerText("#edgeCode"), /EWR/);
    assert.match(await p.innerText("#carrier"), /Example Network/);
    const pending = p.waitForEvent("download");
    await p.click("#pitSave");
    const csv = require("node:fs").readFileSync(await (await pending).path(), "utf8");
    assert(!csv.includes("192.0.2.4") && !csv.includes("Example City"));
    assert.equal(csv.split("\r\n").length, 3);
    await p.click("#revealIp");
    assert.equal(await p.innerText("#publicIp"), "192.0.2.4");
    await p.click("#startTest");
    await p.click("#startTest");
    await p.waitForSelector('#phase:text("STOPPED")');
    assert.equal(await p.locator("#runs tr").count(), 2);
    assert.equal(await p.innerText("#revealIp"), "Reveal");
    broken = true;
    await p.click("#startTest");
    await p.waitForSelector("#progressText.error");
    assert.equal(await p.innerText("#down"), "—");
    await p.click("#pitClear");
    assert.equal(await p.locator("#runs tr").count(), 0);
    fallback = 2;
    broken = false;
    await p.click("#startTest");
    await p.waitForSelector("#runs tr");
    await p.click("#edgeHelp summary");
    await p.fill("#edgeInput", "ewr");
    assert.match(await p.innerText("#edgeMatch"), /Newark/);
    assert.equal(await p.innerText("#edgeCity"), "Automatic routing");
    await p.reload();
    await p.waitForSelector("#runs tr");
    await p.uncheck("#remember");
    await p.reload();
    await p.waitForSelector("#startTest");
    assert.equal(await p.locator("#runs tr").count(), 0);
    assert.deepEqual(errors, []);
    console.log("Passed telemetry, redaction, cancellation, incomplete transfers and layout");
  } finally {
    await b.close();
  }
})();

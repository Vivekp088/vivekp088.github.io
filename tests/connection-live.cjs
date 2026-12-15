// Opt-in integration check. Only public response field names and availability are logged.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
(async () => {
  try {
    const rows = await (await fetch("https://speed.cloudflare.com/locations",{signal:AbortSignal.timeout(8000)})).json()
    console.log("edge list format",Object.keys(Array.isArray(rows)?rows[0]:rows).slice(0,15))
    for(const r of Array.isArray(rows)?rows:Object.values(rows).flat()){
     if(/^[A-Z]{3}$/.test(r.iata)&&typeof r.city==='string')
     console.log("POP",r.iata,JSON.stringify(r.city.slice(0,70)),r.cca2||r.country||'')
    }
  }catch{console.log('Edge list unavailable')}
  const browser = await chromium.launch({
    executablePath: process.env.LOCAL_CHROME,
    args: ["--no-sandbox"],
  });
  try {
    const p = await browser.newPage();
    p.on("requestfailed",r=>console.log("unavailable",new URL(r.url()).hostname,r.failure()?.errorText))
    p.on("response", async (r) => {
      const url = new URL(r.url());
      if (!["speed.cloudflare.com","api.ipapi.is"].includes(url.hostname)) return;
      console.log(url.pathname, r.status());
      if (["/locations", "/meta"].includes(url.pathname)) {
        try {
          const obj = await r.json();
          console.log("Available fields", Object.keys(Array.isArray(obj) ? obj[0] : obj).join(" "));
        } catch {}
      }
    });
    await p.goto("http://127.0.0.1:8921/#connection");
    await p.check("#providerLookup")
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
        network: read("carrier") !== "Provider unavailable",
        client: read("originCity") !== "Location unavailable",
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

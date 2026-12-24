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
      const brief = Buffer.from(
        "Link outage\nLab edge\nHigh above 100 ms for 3 observations\nMinute 2 · down · 0 consecutive high\nAvailability incident\n0 latency opens · 0 at default settings",
      );

      await p.setInputFiles("#networkBrief", fixture("monitor-shift.txt", brief));
      await p.waitForFunction(() =>
        document.querySelector("#draftStatus").textContent.includes("Draft ready"),
      );
      assert.equal(await p.inputValue("[name=priority]"), "urgent");
      assert.equal(await p.inputValue("[name=owner]"), "");
      await p.fill("[name=id]", "NET-03");
      await p.selectOption("[name=owner]", { index: 0 });
      await p.click("#entry button");
      await p.getByRole("button", { name: "Queue", exact: true }).click();
      assert.match(await p.innerText("tbody"), /Availability incident/);
      const record = {
        schema: "staff-handoff/1", source: "onboarding", mode: "practice",
        request: "CASE-72", closedAt: 1760000000000, id: "LAB-72", role: "support",
        checks: {approval:"pass",account:"pass",device:"pass",mfa:"pass",access:"pass",orientation:"pass"},
      };
      const select = data => p.setInputFiles("#identityFile",fixture("staff.json",Buffer.from(JSON.stringify(data))));
      const read = () => p.evaluate(() => localStorage.getItem("vp.work.1.desk"));
      const before = await read();
      await select({...record, checks:{...record.checks,mfa:"fail"}});
      await p.getByText(/All six checks must pass/).waitFor();
      assert.equal(before,await read());
      await select(record);
      await p.waitForSelector("#confirmIdentity:enabled");
      assert.equal(before,await read());
      await p.click("#cancelIdentity");
      assert(await p.isDisabled("#confirmIdentity"));
      await select(record);
      await p.click("#confirmIdentity");
      assert.match(await p.innerText("#ownership"), /CASE-72/);
      const after = await read();
      await select({...record,id:"LAB-73"});
      await p.getByText(/Request already imported/).waitFor();
      assert.equal(after,await read());
      const data = {schema:"latency-brief/1",source:"latency-watch",mode:"replay",trace:"outage",
        device:"Lab edge",minute:4,observed:"unknown",ms:null,limit:100,required:3,high:0,
        down:true,slow:false,restored:false,exportedAt:new Date().toISOString()};
      const offer = async patch => {
        await p.setInputFiles("#networkBrief",fixture("sample.json",Buffer.from(JSON.stringify({...data,...patch}))));
        await p.waitForFunction(()=>document.querySelector("#draftStatus").textContent !== "Reading…");
      };
      const log = await read();
      for(const patch of [{source:"other"},{schema:"latency-brief/2"},{mode:"live"},{minute:-1},{trace:"foreign"},{device:"bad\ntext"},{exportedAt:"unknown"},{ms:10},{high:1},{extra:"x"}]){
        await offer(patch);
        assert(await p.isHidden("#useBrief"));
        assert.equal(await read(),log);
      }
      await offer({});
      await p.click("#dropBrief");
      assert(await p.isHidden("#useBrief"));
      await offer({});
      await p.click("#useBrief");
      assert.equal(await p.inputValue("[name=priority]"),"urgent");
      assert.equal(await p.inputValue("[name=owner]"),"");
      assert.equal(await read(),log);
      await fits();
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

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
      await p.goto(base + "apps/onboarding/");
      await fits();

      await p.click("#example");
      assert(await p.isDisabled("#closeTicket"));
      assert(await p.isDisabled("#send"));
      await p.click("#checks .fail");
      assert.equal(await p.inputValue("[name=gate]"), "device");
      await p.fill("[name=actor]", "Tech B");
      await p.fill("[name=note]", "Reconciled device assignment");
      await p.click("#entry button");
      await p.click("#closeTicket");
      await p.fill("[name=actor]", "Tech B");
      await p.fill("[name=to]", "Tech C");
      await p.fill("[name=note]", "All six checks passed");
      await p.click("#entry button");
      await p.fill("#staff", "LAB-72");
      const staff = await download("#send");
      assert.equal(staff.toString(), '"id","role"\r\n"LAB-72","support"');
      const receipt = JSON.parse(await download("#receipt"));
      assert.equal(receipt.handoff.id, "LAB-72");
      assert.equal(receipt.mode, "practice");
      assert.equal(receipt.sha256, require("node:crypto").createHash("sha256").update(staff).digest("hex"));
      assert.equal(JSON.parse(await download("#brief")).events.length, 9);

      await p.fill("#staff", "LAB-73");
      const packet = await download("#packet");
      assert.doesNotMatch(packet.toString(), /Tech C|Reconciled/);
      await p.goto(base + "apps/monitor/");
      await p.selectOption("#trace", "outage");
      await p.locator("#cursor").press("Home");
      await p.click("#step");
      await p.click("#step");
      const brief = await download("#brief");
      const networkPacket = await download("#packet");
      const body = JSON.parse(networkPacket);
      assert.equal(body.minute, 2);
      assert.equal(body.trace, "outage");
      await p.locator("#cursor").press("End");
      const recovery = await download("#brief");
      await p.goto(base + "apps/desk/");
      await p.click("#staffImport");
      await p.setInputFiles("#file", fixture("staff.csv", staff));
      await p.getByText("LAB-72", { exact: true }).waitFor();

      const journal = () => p.evaluate(() => localStorage.getItem("vp.work.1.desk"));
      const previous = await journal();
      for (const csv of ["LAB-74,support\r\nLAB-72,operations","LAB-74,unknown","LAB-74,analyst\r\n,support"]) {
        await p.reload();
        await p.click("#staffImport");
        await p.setInputFiles("#file",fixture("staff.csv",Buffer.from("id,role\r\n" + csv)));
        await p.waitForSelector("#notice.bad");
        assert.equal(await journal(),previous);
      }
      await p.setInputFiles("#identityFile", fixture("starter.json", packet));
      await p.waitForSelector("#confirmIdentity:enabled");
      assert.equal(await journal(), previous);
      await p.click("#confirmIdentity");
      assert.match(await p.innerText("#ownership"), /LAB-73/);
      const saved = await journal();
      await p.setInputFiles("#identityFile", fixture("starter.json", packet));
      await p.getByText(/Request already imported|Duplicate ID/).waitFor();
      assert.equal(await journal(), saved);
      await fits();

      await p.setInputFiles("#networkBrief", fixture("legacy.txt", recovery));
      await p.waitForFunction(() => document.querySelector("#entry [name=subject]")?.value.includes("Availability restored"));
      assert.equal(await p.inputValue("[name=priority]"), "normal");
      const offer = data => p.setInputFiles("#networkBrief", fixture("brief.json",data));
      await offer(Buffer.from(JSON.stringify({...body,mode:"live"})));
      await p.getByText(/Invalid Latency Watch/).waitFor();
      assert.equal(await journal(), saved);
      await offer(networkPacket);
      await p.click("#useBrief");
      assert.match(await p.inputValue("[name=subject]"), /outage.*Z/);
      assert.equal(await p.inputValue("[name=owner]"), "");
      assert.equal(await journal(), saved);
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

      await p.goto(base + "apps/samples/");
      await p.click("#example");
      const backup = fixture("samples-workspace.json", await download("#handoff"));
      await p.goto(base + "apps/assurance/");
      await p.setInputFiles("#originals", backup);
      await p.waitForFunction(() => document.querySelector("#baseCount").textContent.includes("1"));
      await p.setInputFiles("#copies", backup);
      await p.getByText("All file contents match").waitFor();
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

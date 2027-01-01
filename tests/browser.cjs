const { chromium } = require("playwright"),
  assert = require("node:assert/strict"),
  fs = require("node:fs");
(async () => {
  const launch = process.env.LOCAL_CHROME
    ? {
        executablePath: process.env.LOCAL_CHROME,
        args: ["--no-sandbox", "--disable-gpu"],
      }
    : {};
  const b = await chromium.launch(launch);
  try {
    const p = await b.newPage({ reducedMotion: "reduce" });
    const base = "http://127.0.0.1:8921/";
    p.setDefaultTimeout(4000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    // Project evidence must follow the launchers and Home must reset both scroll containers.
    for (const width of [390, 1366]) {
      const notes = await b.newPage({viewport:{width,height:844}, reducedMotion:"reduce"});
      notes.setDefaultTimeout(6000);
      await notes.goto(base);
      await notes.click(".projectNotes summary");
      const cards = notes.locator(".noteGrid article");
      assert.equal(await cards.count(), 4);
      const buttons = await cards.locator("a").evaluateAll(links => links.map(link => {
        const {top,height} = link.getBoundingClientRect();
        return {top,height};
      }));
      assert.equal(buttons.length, 4);
      assert(buttons.every(button => button.height >= 44));
      for (const i of [0, 2]) {
        if (width === 390) assert(buttons[i].top < buttons[i+1].top);
        else assert(Math.abs(buttons[i].top - buttons[i+1].top) < 1);
      }
      await cards.last().scrollIntoViewIfNeeded();
      await notes.click("#restoreWelcome");
      assert(await notes.locator("#launchpad, #launchpad .canvas6").evaluateAll(
        panels => panels.every(panel => panel.scrollTop === 0 && panel.scrollWidth <= panel.clientWidth + 1)
      ));
      for (const open of [true, false]) {
        await notes.locator(".projectNotes").evaluate((el, value) => el.open = value, open);
        const topics = new Set();
        for (let i = 0; i < 5; i++) {
          await notes.click("#nextCase");
          const topic = await notes.locator("#casePicker").evaluate(card => {
            const box = card.getBoundingClientRect();
            for (const el of card.querySelectorAll(".caseHead, #caseArt, #caseQuestion, .caseLaunch, #caseSignal")) {
              if (!el.offsetWidth) continue;
              const r = el.getBoundingClientRect();
              if (r.top < box.top - 1 || r.left < box.left - 1 ||
                  r.bottom > box.bottom + 1 || r.right > box.right + 1)
                throw Error(card.dataset.topic + " overflows at " + el.tagName);
            }
            return card.dataset.topic;
          });
          topics.add(topic);
        }
        assert.equal(topics.size, 5);
      }
      await notes.close();
    }
    // Exercise automatic sleep without a three-minute delay in CI.
    const idlePage = await b.newPage({reducedMotion:"no-preference"});
    idlePage.setDefaultTimeout(5000);
    await idlePage.clock.install({time:new Date("2026-12-31T15:00:00Z")});
    await idlePage.clock.pauseAt(new Date("2026-12-31T15:00:10Z"));
    await idlePage.goto(base);
    // The virtual JS clock cannot pause the CSS fallback timer.
    await idlePage.addStyleTag({content:"#bootScreen.osCurtain[open]{animation-play-state:paused!important}"});
    await idlePage.waitForSelector("#bootScreen[open]");
    assert.equal(await idlePage.locator(".bootMark path").count(),1);
    await idlePage.screenshot({path:"vivekos-startup.png",animations:"disabled"});
    assert.equal(await idlePage.locator(".gridLights i b").count(),10);
    await idlePage.clock.runFor(85);
    for(let bank=1;bank<=5;bank++){
      assert.equal(await idlePage.locator(".gridLights i.lit").count(),bank);
      assert.equal(await idlePage.locator(".gridLights .lit b:last-child").count(),bank);
      if(bank<5)await idlePage.clock.runFor(150);
    }
    await idlePage.clock.runFor(480);
    assert(await idlePage.isHidden("#bootScreen"));
    assert.equal(await idlePage.locator(".gridLights .lit").count(),0);
    await idlePage.locator("#menuStrip summary").filter({hasText:"View"}).click();
    await idlePage.click("#replayStart");
    await idlePage.click("#skipBoot");
    await idlePage.clock.fastForward(150000);
    assert.equal(await idlePage.isVisible("#sleepScreen"),false);
    await idlePage.click("#osHome");
    await idlePage.clock.fastForward(45000);
    assert.equal(await idlePage.isVisible("#sleepScreen"),false);
    await idlePage.clock.fastForward(150000);
    await idlePage.waitForSelector("#sleepScreen[open]");
    await idlePage.keyboard.press("Enter");
    await idlePage.waitForSelector("#sleepScreen",{state:"hidden"});
    await idlePage.close();
    const phone=await b.newPage({viewport:{width:320,height:680},hasTouch:true,isMobile:true,reducedMotion:"reduce"});
    phone.setDefaultTimeout(5000);
    phone.on("pageerror",err=>errors.push(err.message));
    await phone.goto(base);
    const fitsPhone=async()=>{
      await phone.waitForSelector("#desktop");
      const sizes=await phone.evaluate(()=>[".osBar","#osBrowser","#shelf5"].map(sel=>{
        const n=document.querySelector(sel);
        return [sel,n.clientWidth,n.scrollWidth,[...n.children].map(child=>[child.id,child.clientWidth,child.scrollWidth])];
      }));
      for(const [sel,width,scroll,children] of sizes)
        assert(scroll<=width+1,JSON.stringify({sel,width,scroll,children}));
    };
    await fitsPhone();
    await phone.screenshot({path:"vivekos-phone.png"});
    assert.equal(await phone.locator("#shelf5 button:visible").count(),5);
    await phone.tap("#homeApps");
    for(const sel of ["#restoreWelcome","#launchTerminal","[data-quick=settings]","#homeApps","[data-quick=apps]"]){
      const control=phone.locator(sel);
      const icon=await control.locator("img").boundingBox();
      const label=await control.locator("span").boundingBox();
      assert(icon && label && icon.y+icon.height<=label.y+1,sel+" icon above label");
    }
    assert(await phone.isVisible("#powerMenu svg"));
    await phone.tap(await phone.isVisible("#launchTerminal")?"#launchTerminal":"#phoneConsole");
    await fitsPhone();
    await phone.screenshot({path:"vivekos-console.png"});
    assert(await phone.getByRole("button",{name:"Back to desktop"}).isVisible());
    await phone.tap("#restoreWelcome");
    await phone.waitForSelector("#osBrowser.desktopHome");
    await phone.tap(await phone.isVisible("#launchTerminal")?"#launchTerminal":"#phoneConsole");
    await phone.tap("#osHome");
    await phone.waitForSelector("#osBrowser.desktopHome");
    await phone.tap(await phone.isVisible("#launchTerminal")?"#launchTerminal":"#phoneConsole");
    await phone.fill("#command","home");
    await phone.press("#command","Enter");
    await phone.waitForSelector("#osBrowser.desktopHome");
    assert.equal(await phone.evaluate(()=>document.activeElement.id),"osHome");
    await phone.tap("#homeApps");
    await phone.tap("[data-pin=after]");
    await phone.tap(".offDuty > button");
    await phone.waitForSelector(".telemetryGame");
    assert(await phone.evaluate(()=>document.querySelector("#panel").scrollWidth<=document.querySelector("#panel").clientWidth));
    const route=await phone.evaluate(()=>quickestPath([["Car","A",1],["A","Pit",9],["Car","B",3],["B","Pit",2]]));
    assert.deepEqual(route,{time:5,path:["Car","B","Pit"]});
    await phone.tap(".telemetryGame button:enabled");
    await phone.getByRole("button",{name:"Retry",exact:true}).tap();
    await phone.tap("#closePanel");
    await phone.tap("#switchApps");
    await phone.locator("#panel").getByRole("button",{name:"System Monitor",exact:true}).tap();
    await phone.waitForFunction(()=>document.querySelector(".scopeLine strong")?.textContent.includes("fps"));
    await phone.getByText("Test response",{exact:true}).tap();
    await phone.waitForFunction(()=>document.querySelectorAll(".scopeLine strong")[2].textContent.includes("ms"));
    await phone.getByText("Pause sampling",{exact:true}).tap();
    await phone.screenshot({path:"vivekos-monitor.png"});
    await phone.getByText("Mission Control",{exact:true}).last().tap();
    await phone.locator(".controlRoom").getByText("The Night Shift",{exact:true}).tap();
    const night=phone.frameLocator('iframe[name="vivekos-night"]');
    await night.getByText("Verify recovery").tap();
    assert(await night.locator("#finish").isDisabled());
    await night.locator("#command").fill("lookup");
    await night.locator("#command").press("Enter");
    await night.getByText("changes",{exact:true}).tap();
    await night.getByText("Restore packing VLAN").tap();
    assert.match(await night.locator("#status").innerText(),/reverted/);
    await night.getByText("Restore DNS record").tap();
    await night.getByText("Verify recovery").tap();
    await night.getByText("Close incident").tap();
    assert.match(await night.locator("#report").innerText(),/DNS record was missing/);
    assert(await night.locator("body").evaluate(n=>n.scrollWidth<=n.clientWidth+1));
    await phone.tap('[data-app=night] [aria-label="Close The Night Shift"]');
    await phone.tap("#arrangeApps");
    const tiles=phone.locator(".pinGrid button");
    await tiles.nth(3).tap();
    await tiles.first().tap();
    await phone.getByRole("button",{name:"Apply layout"}).tap();
    await phone.reload();
    assert.equal(await phone.locator("[data-pin]").first().getAttribute("data-pin"),"resume");
    await phone.tap("#commandsButton");
    const query=phone.getByRole("combobox",{name:"Find a command"});
    await query.fill("file manager");
    await query.press("Enter");
    const files=phone.frameLocator('iframe[name="vivekos-explorer"]');
    await files.getByRole("button",{name:"Star SOC Detection Lab"}).tap();
    await files.getByRole("button",{name:"Starred",exact:true}).tap();
    await files.locator(".entry").tap();
    assert.equal(await files.locator(".entry").count(),4);
    await files.getByRole("button",{name:"Text editor"}).tap();
    await files.locator("#local").setInputFiles({name:"sample.md",mimeType:"text/markdown",buffer:Buffer.from("# Local sample")});
    await files.getByText("Opened locally.").waitFor();
    assert.equal(await files.locator("#contents").inputValue(),"# Local sample");
    const [copy]=await Promise.all([phone.waitForEvent("download"),files.locator("#download").tap()]);
    assert.equal(copy.suggestedFilename(),"sample.md");
    assert.equal(fs.readFileSync(await copy.path(),"utf8"),"# Local sample");
    await files.locator("#contents").press("Control+k");
    await query.fill("notifications");
    await query.press("Enter");
    await phone.waitForSelector(".activityLog");
    assert.match(await phone.innerText(".activityLog"),/Opened · Explorer/);
    assert.doesNotMatch(await phone.innerText(".activityLog"),/sample/);
    await phone.getByText("Clear all",{exact:true}).tap();
    assert.equal(await phone.getAttribute("#activityButton","data-unread"),"");
    await phone.tap("#closePanel");
    await fitsPhone();
    assert.equal(await files.locator("#contents").inputValue(),"# Local sample");
    assert(await files.locator("body").evaluate(n=>n.scrollWidth<=n.clientWidth+1));
    await phone.close();
    await p.bringToFront();
    await p.goto(base);
    await p.waitForSelector("#osBrowser.desktopHome");
    assert.equal(await p.locator("[data-pin]").count(),12);
    assert(!(await p.isVisible("#bootScreen")));
    await p.screenshot({path:"vivekos-desktop.png"});
    await p.click("#homeApps");
    for(const width of [320,390,768,1024,1366]){
      await p.setViewportSize({width,height:800});
      const bounds=await p.evaluate(()=>{
        const grid=document.querySelector("#osList");
        const pins=[...grid.children].map(pin=>pin.getBoundingClientRect());
        return {columns:pins.filter(r=>r.top===pins[0].top).length,
          overflow:document.querySelector("#osBrowser").scrollWidth>innerWidth+1,
          covered:pins.some(r=>r.bottom>document.querySelector("#shelf5").getBoundingClientRect().top)};
      });
      assert.deepEqual(bounds,{columns:width<=760?4:6,overflow:false,covered:false},"Desktop at "+width);
    }
    await p.click("#padTop h2");
    await p.keyboard.press("/");
    await p.waitForSelector(".commandBox");
    await p.click("#closePanel");
    await p.setViewportSize({width:320,height:680});
    await p.click("#wallMenu");
    await p.locator("#osList button").filter({hasText:"Low Earth orbit"}).click();
    assert.equal(await p.getAttribute("body","data-world"),"orbit");
    if(await p.isVisible("#homeApps"))await p.click("#homeApps");
    await p.click("#osView");
    await p.waitForSelector("#backDesk");
    await p.keyboard.press("Escape");
    await p.click("[data-pin=notebook]");
    const pad = p.frameLocator('iframe[name="vivekos-notebook"]').locator("#notes");
    await pad.fill("keep this");
    await p.click("#powerMenu");
    await p.getByRole("button",{name:"Screensaver",exact:true}).click();
    await p.waitForSelector("#sleepScreen[open]");
    await p.keyboard.press("Escape");
    assert.equal(await pad.inputValue(),"keep this");
    if(await p.isVisible("#homeApps"))await p.click("#homeApps");
    await p.click("#osExit");
    await p.click("#osLaunch");
    if(await p.isVisible("#homeApps"))await p.click("#homeApps");
    await p.click("[data-pin=notebook]");
    assert.equal(await pad.inputValue(),"keep this");
    await p.click("#powerMenu");
    await p.getByRole("button",{name:"Shut down…",exact:true}).click();
    await p.getByRole("button",{name:"Shut down",exact:true}).click();
    await p.waitForSelector("#offScreen[open]");
    assert.equal(await p.locator("#osWindow iframe").count(),0);
    await p.click("#wakeOS");
    if(await p.isVisible("#homeApps"))await p.click("#homeApps");
    await p.click("#osExit");
    await p.setViewportSize({width:1280,height:740});
    await p.reload();
    await p.waitForSelector(".hero");assert.equal(p.url(),base+"?view=site");
    await p.goto(base+"?view=site");
    assert(await p.isVisible(".hero"));
    await p.evaluate(()=>history.replaceState(null,"","/"));
    const cmd = async (v) => {
      await p.fill("#command", v);
      await p.press("#command", "Enter");
    };
    const close = () => p.click("#closePanel");
    const fits = async (label) =>
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        label,
      );
    await p.goto(base + "#terminal-os");
    await p.waitForSelector("#osBrowser");
    if(await p.isVisible("#homeApps"))await p.click("#homeApps");
    await p.click("#osExit");
    assert.equal(p.url(), base+"?view=site");
    await p.goto(base + "terminal/");
    await p.waitForSelector("#command");
    assert.equal(p.url(), base + "?view=terminal");
    if(await p.isVisible("#homeApps"))await p.click("#homeApps");
    await p.click("#osExit");
    assert.equal(p.url(), base+"?view=site");
    await p.click(".lights button:first-child");
    await p.click("#reopen");
    await p.click(".lights button:nth-child(2)");
    assert(!(await p.isVisible(".hero")));
    await p.click(".lights button:nth-child(2)");
    await p.click(".lights button:last-child");
    await p.keyboard.press("Escape");
    assert.equal(await p.locator(".expanded").count(), 0);
    await cmd("packet");
    await p.click('button:text-is("Restore DNS")');
    assert.match(await p.innerText("#inside"), /Connection restored/);
    await p.click("#closePanel");
    await p.click('[data-run="pitwall"]');
    assert.match(await p.innerText("#inside"), /Staying out saves 5.12/);
    await p.press("#laps-left", "End");
    assert.match(await p.innerText("#inside"), /Pitting now saves 24.00/);
    await p.click("#closePanel");
    await cmd("skills security");
    await p.waitForSelector('#nodes button[aria-pressed="true"]:text-is("Security")');
    assert.match(await p.innerText("#proof"), /Wazuh/i);
    await p.click("#flipCard");
    await p.waitForSelector(".scan[data-ready] img");
    await p.click("#flipCard");
    assert(await p.isVisible("#mailAddress"));
    await p.goto(base+"?view=site");
    await cmd("hello");
    await p.click("#addTab");
    await cmd("history");
    assert.doesNotMatch(await p.innerText("#output"), /hello/);
    await p.click("#tabs button:first-child");
    assert.match(await p.innerText("#output"), /hello/);
    await p.keyboard.press("Control+k");
    await p.fill("#inside input", "json");
    await p.press("#inside input", "Enter");
    await p.fill("#inside textarea", '{"a":5}');
    await p.click("#inside button");
    assert.match(await p.innerText("#inside pre"), /"a": 5/);
    await close();
    for (const [c, value, expected] of [
      ["qr", "hello", "Download"],
      ["timestamp", "0", "1970-01-01"],
      ["base64", "ABC", "QUJD"],
      ["diff", "A", "− A"],
    ]) {
      await cmd(c);
      await p.locator("#inside textarea").first().fill(value);
      await p.locator("#inside button").first().click();
      await p.waitForFunction(
        (s) => document.querySelector("#inside pre").textContent.includes(s),
        expected,
      );
      await close();
    }
    await cmd("hash");
    await p.setInputFiles("#inside input", {
      name: "hello.txt",
      mimeType: "text/plain",
      buffer: Buffer.from("hello"),
    });
    await p.click("#inside button");
    await p.waitForFunction(() =>
      document.querySelector("#inside pre").textContent.includes("2cf24dba"),
    );
    await close();
    for (const c of ["racegame", "pong", "golf", "grandprix"]) {
      await cmd(c);
      await p.click("#inside button:last-child");
      await p.keyboard.press("ArrowLeft");
      await close();
    }
    await cmd("scene f1");
    assert.equal(await p.getAttribute("body", "data-world"), "paddock");
    for (const width of [320, 1280]) {
      await p.setViewportSize({width, height: 740});
      const scene = await p.locator("#skyline").boundingBox();
      const bio = await p.locator(".bio").boundingBox();
      const selected = await p.locator("#selected").boundingBox();
      assert(scene.y + scene.height <= selected.y, "scene ends before projects");
      assert(scene.x >= bio.x + bio.width - 1 || scene.y >= bio.y + bio.height - 1, "intro stays readable");
    }
    await p.click("#osLaunch");
    if(await p.isVisible("#homeApps"))await p.click("#homeApps");
    await p.click("#browseAll");
    await p.click('[data-category="Projects"]');
    assert.equal(await p.locator("#osList > *").count(), 12);
    await p.fill("#osSearch", "soc detection");
    await p.press("#osSearch", "Enter");
    const app = p.frameLocator("#osWindow iframe");
    await app.getByRole("heading", { name: "Work the incident." }).waitFor();
    if(await p.isVisible("#homeApps"))await p.click("#homeApps");
    await p.click("#osShell");
    await p.keyboard.press("Escape");
    await p.waitForSelector("#osBrowser.desktopHome");
    assert.equal(await p.inputValue("#osSearch"),"");
    assert.equal(await p.locator("#osWindow iframe").count(),1);
    if(await p.isVisible("#homeApps"))await p.click("#homeApps");
    await p.click("#osShell");
    await p.click("#osResume");
    assert(await app.getByRole("heading", { name: "Work the incident." }).isVisible());
    if(await p.isVisible("#homeApps"))await p.click("#homeApps");
    await p.click("#browseAll");
    await p.fill("#osSearch", "packet");
    await p.press("#osSearch", "Enter");
    await p.waitForSelector("#panel[open]");
    await close();
    if(await p.isVisible("#homeApps"))await p.click("#homeApps");
    await p.click("#osExit");
    await cmd("os tools");
    assert.equal(await p.locator("#osWindow iframe").count(),1);
    await p.click("#osResume");
    await p.click('[data-app=soc] [aria-label^="Close"]');
    await p.click("#osHome");
    if(await p.isVisible("#homeApps"))await p.click("#homeApps");
    await p.click("#browseAll");
    await p.click('[data-category="Tools"]');
    await p.click("#osArt");
    const keys = p.locator(".pitKeys button");
    await keys.first().click();
    await keys.nth(1).click();
    await keys.first().click();
    assert.equal(await p.locator(".pitTimer li").count(), 1);
    await close();
    await p.click("#osArt");
    assert.equal(await keys.first().innerText(), "Resume");
    await keys.last().click();
    assert.equal(await p.locator(".pitTimer li").count(), 0);
    await close();
    await p.click("#pairActions button:first-of-type");
    assert.equal(await p.getAttribute("[data-app=speed]", "data-mode"), "left");
    assert.equal(await p.getAttribute("[data-app=notebook]", "data-mode"), "right");
    await p.keyboard.press("Alt+Shift+w");
    await p.waitForSelector(".taskOverview");
    assert.equal(await p.locator(".taskOverview button").count(), 2);
    assert.equal(await p.locator(".taskOverview canvas").first().evaluate(c=>getComputedStyle(c).zIndex), "auto");
    await p.screenshot({path:"vivekos-mission.png"});
    await p.locator(".taskOverview button").last().click();
    if(await p.isVisible("#homeApps"))await p.click("#homeApps");
    await p.click("#browseAll");
    await p.click('[data-category="Tools"]');
    await p.click("#netApp");
    if(await p.isVisible("#homeApps"))await p.click("#homeApps");
    await p.click("[data-quick=notebook]");
    const scratch = p.frameLocator('iframe[name="vivekos-notebook"]').locator("#notes");
    await scratch.fill("local practice");
    await scratch.press("Alt+Shift+ArrowRight");
    assert.equal(await p.getAttribute("[data-app=notebook]", "data-mode"), "right");
    await p.click("[data-app=notebook] [aria-label=Minimize]");
    if(await p.isVisible("#homeApps"))await p.click("#homeApps");
    await p.click("[data-quick=notebook]");
    assert.equal(await scratch.inputValue(), "local practice");
    await p.setViewportSize({width:320,height:680});
    await p.click("#switchApps");
    await p.locator(".taskOverview button").filter({hasText:"Notebook"}).click();
    await fits("mobile window switching");
    assert.equal(await scratch.inputValue(), "local practice");
    await p.setViewportSize({width:1280,height:740});
    if(await p.isVisible("#homeApps"))await p.click("#homeApps");
    await p.click("#browseAll");
    await p.fill("#osSearch", "contact");
    await p.press("#osSearch", "Enter");
    await p.waitForSelector("#inside .calling");
    await close();
    if(await p.isVisible("#homeApps"))await p.click("#homeApps");
    await p.click("[data-quick=notebook]");
    assert.equal(await scratch.inputValue(), "local practice");
    if(await p.isVisible("#homeApps"))await p.click("#homeApps");
    await p.click("#browseAll");
    assert(await p.isVisible("#osBrowser"));
    if(await p.isVisible("#homeApps"))await p.click("#homeApps");
    await p.click("#osExit");
    assert.equal(await p.locator(".hero #skyline").count(), 1);
    await cmd("lights");
    await p.click("#inside button");
    await p.click("#inside button");
    assert.match(await p.innerText("#inside"), /Jump start/);
    await close();
    for (const world of [
      "paddock",
      "summit",
      "matrix",
      "aquarium",
      "hacker",
      "coffee",
      "winter",
      "aurora",
      "orbit",
      "rail",
    ]) {
      await cmd(world);
      assert.equal(await p.getAttribute("body", "data-world"), world);
      assert(await p.isVisible("#skyline"));
      if (world === "hacker") {
        await p.click("#skyTools button:first-child");
        await p.keyboard.press("a");
        await p.click("#pulse");
        assert.equal(await p.innerText("#pulse"), "Pulse 2");
        await p.setViewportSize({width:320,height:650});
        await fits("Signal room");
        await p.keyboard.press("Escape");
        await p.setViewportSize({width:1280,height:720});
      }
    }
    await p.click("#skyTools button:first-child");
    assert(await p.isVisible("#backDesk"));
    await p.keyboard.press("Escape");
    assert(!(await p.isVisible("#backDesk")));
    await cmd("classic");
    assert(!(await p.isVisible("#skyline")));
    await p.setViewportSize({ width: 320, height: 650 });
    await p.goto(base + "#labs");
    assert(await p.isVisible("#labs"));
    for (let i = 0; i < 8; i++) {
      await p.locator("#exercises button").nth(i).click();
      await fits("exercise " + i);
      if (i === 4) {
        await p.click("#experiment button");
        await p.waitForFunction(() =>
          document.querySelector("#experiment pre").textContent.includes("65"),
        );
        console.log(await p.innerText("#experiment pre"));
      }
      if (i === 1) {
        const plan = await p.innerText("#experiment");
        assert.match(plan, /SWITCH-01.*Services .*VLAN 20.*Guest .*VLAN 30/);
        assert.match(plan, /OFFICE-01.*Guest is on VLAN 20.*Services is on VLAN 30/);
        assert.equal(await p.getAttribute("#experiment a", "href"), "work/network/");
        assert.match(await p.innerText("#experiment pre"), /blocked by policy/);
        for (const select of await p.locator("#experiment select").all())
          await select.selectOption({ index: 1 });
        assert.match(await p.innerText("#experiment pre"), /Services ✓/);
      }
    }
    await p.goto(base + "#work");
    assert(await p.isVisible("#work"));
    assert.equal(await p.locator("#picker option").count(),8);
    for(const [group,child] of [["tools","desk"],["samples","inventory"],["network","monitor"],["soc","rutgers"],["tools","onboarding"],["tools","access"],["network","reliability"]]){
      await p.selectOption("#picker",group);
      await p.click("#"+group+' .modules a[href="#'+child+'"]');
      await p.waitForSelector("#"+child+":visible");
      assert.equal(await p.inputValue("#picker"),group);
      await fits(child);
      await p.click("#"+child+' .modules a[href="#'+group+'"]');
    }
    for (const id of ["race","soc", "tools", "network", "bi", "consent","samples","assurance"]) {
      await p.selectOption("#picker", id);
      await p.waitForSelector("#" + id + ":visible");
      if (["soc", "tools", "network", "bi"].includes(id)) {
        const links = p.locator("#" + id + " .trial-actions a");
        assert.equal(await links.first().getAttribute("href"), "work/" + id + "/");
        assert.equal(await links.last().getAttribute("href"), "work/" + id + "/guide.html");
        assert(await links.first().isVisible());
      }
      await fits(id);
    }
    // Contact destination must not depend on mutable DOM text.
    await p.goto(base+"?view=site");
    await p.evaluate(() => {
      document.querySelector("#mailAddress").textContent = "changed@example.invalid";
      Object.defineProperty(navigator, "clipboard", { configurable: true,
        value: { writeText: async (value) => { window.testDraft = value; } } });
    });
    await p.fill("#sender", "Test User");
    await p.fill("#reply", "test@example.invalid");
    await p.fill("#message", "Test message");
    await p.click("#copyMessage");
    await p.waitForFunction(() => typeof window.testDraft === "string");
    assert.match(await p.evaluate(() => window.testDraft), /^To: vp376826@gmail\.com\n/);
    for (const [command, target] of [["career", "profile/"], ["projects --security", "profile/?role=security"],
      ["projects --analytics", "profile/?role=analytics"], ["projects --it-support", "profile/?role=it-support"],
      ["projects --networking", "profile/?role=networking"]]) {
      await p.goto(base+"?view=site");
      await cmd(command);
      await p.waitForURL(base + target);
    }
    // Unknown or inherited object property names must fall back to Operations.
    for (const [hash, name] of [["home","Operations"], ["ad","Active Directory"], ["access","Access requests"], ["gpo","Group Policy"], ["grc","Risk & compliance"], ["audit","IT audit"], ["log","Evidence log"], ["constructor","Operations"], ["__proto__","Operations"]]) {
      await p.goto(base + "shift/company.html#" + hash);
      await p.waitForFunction(expected => document.querySelector("#name").textContent === expected, name);
      assert(await p.locator("nav [aria-current=page]").isVisible());
    }
    await p.goto(base + "apps/");
    for (const slug of ["soc", "tools", "network", "bi"]) {
      const path = "/work/" + slug + "/guide.html";
      assert.equal(await p.locator('a[href="' + path + '"]').count(), 1);
      const response = await p.request.get(base + path.slice(1));
      assert(response.ok(), path);
    }
    // Follow each project card in a narrow viewport using only its built-in scenarios.
    await p.goto(base + "work/soc/");
    await p.waitForSelector("#lesson-title");
    await p.click('nav a[href="workspace.html"]');
    await p.selectOption("#scenario", "missing-account");
    assert.match(await p.innerText("#issues"), /Missing account/);
    await p.goto(base + "work/tools/");
    await p.waitForSelector("#lesson-title");
    await p.click('nav a[href="workspace.html"]');
    await p.selectOption("#scenario", "missing");
    assert(Number(await p.innerText("#unknown")) > 0);
    assert.equal(await p.innerText("#ok"), "0");
    await p.goto(base + "work/network/");
    await p.selectOption("#scenario", "missing-route");
    assert.equal(await p.innerText("#outcome"), "unexpected route");
    await p.selectOption("#scenario", "reference");
    await p.selectOption("#source", { label: "Guest" });
    assert.equal(await p.innerText("#outcome"), "policy denied");
    await p.goto(base + "work/bi/");
    await p.click('[data-page="sla"]');
    await p.press("#factor", "ArrowRight");
    assert.match(await p.innerText("#whatif"), /1\.25× targets: 91\.9%/);
    for (const slug of ["inventory","monitor","consent","desk","samples","assurance","onboarding"]) {
      await p.goto(base + "work/" + slug + "/");
      const launch = p.locator("a.cta").first();
      assert.equal(await launch.getAttribute("href"), "/apps/" + slug + "/");
      assert((await p.request.get(base + "apps/" + slug + "/")).ok());
    }
    await p.goto(base + "work/race/");
    assert.equal(await p.locator('a[href="/f1-race-intelligence/#atlas"]').count(), 1);
    await p.goto(base + "profile/");
    await p.getByRole("button", { name: "Security" }).click();
    assert.match(await p.innerText(".focus:visible"), /detection lab/);
    const urls = [
      ...fs
        .readFileSync("sitemap.xml", "utf8")
        .matchAll(/<loc>https:\/\/vivekp088.github.io\/(.*?)<\/loc>/g),
    ].map((m) => m[1]);
    const asteron = "work/bi/enterprise/";
    assert(urls.includes(asteron));
    assert.equal(urls.length, 51);
    assert.equal(new Set(urls).size, urls.length);
    for (const url of urls) {
      await p.goto(base + url);
      await fits(url);
      if (url === asteron) {
        // The single-page workspace keeps inactive sections hidden.
        assert.equal(await p.locator("h1:visible").count(), 1);
        assert.equal(await p.innerText("h1:visible"), "Company performance");
      } else {
        assert.equal(await p.locator("h1").count(), 1);
      }
    }
    assert.deepEqual(errors, []);
    console.log(
      "Passed utilities, tabs, controls, labs, profile and all 50 pages.",
    );
  } finally {
    await b.close();
  }
})();

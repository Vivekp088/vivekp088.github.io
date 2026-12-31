const {chromium,firefox,webkit}=require("playwright");
const assert=require("node:assert/strict");
(async()=>{
  const engine={chromium,firefox,webkit}[process.env.ENGINE||"chromium"];
  const browser=await engine.launch({executablePath:process.env.LOCAL_CHROME||undefined});
  try{
    const base="http://127.0.0.1:8921/";
    const errors=[],network=[];
    const p=await browser.newPage({reducedMotion:"reduce",timezoneId:"America/New_York",viewport:{width:390,height:844}});
    p.setDefaultTimeout(9000);
    p.on("pageerror",e=>errors.push(e.message));
    await p.route("**/*",route=>{
      const url=route.request().url();
      if(url.startsWith(base))return route.continue();
      if(url.includes("api.github.com/users/Vivekp088/repos"))return route.fulfill({json:[{name:"sample",owner:{login:"Vivekp088"},private:false},{name:"hidden",owner:{login:"Vivekp088"},private:true}]});
      if(url.endsWith("/sample/readme"))return route.fulfill({body:"Demo README",contentType:"text/plain"});
      if(url.includes("api.github.com/repos/"))return route.fulfill({json:{workflow_runs:["success","failure","cancelled"].map((conclusion,id)=>({conclusion,id,name:"Build",created_at:"2026-12-31T15:00Z"}))}});
      network.push(url);
      if(url.includes("geocoding-api.open-meteo.com"))return route.fulfill({json:{results:[{name:"London",country:"UK",latitude:51.5,longitude:0}]}});
      if(url.includes("api.open-meteo.com"))return route.fulfill({json:{current:{temperature_2m:7,wind_speed_10m:3,relative_humidity_2m:82,time:"2026-12-31T15:00"},current_units:{temperature_2m:"°C"}}});
      return route.fulfill({body:"External provider fixture",contentType:"text/html"});
    });
    await p.clock.setFixedTime(new Date("2027-03-14T14:59:59Z"));
    await p.goto(base);
    await p.waitForSelector("#next8");
    assert.equal(await p.innerText("#next8 small"),"0d 00:00:01");
    assert.equal(await p.evaluate(()=>raceClock(Date.parse("2027-03-14T15:00:00Z")).race.name),"Saudi Arabia");
    assert.equal(await p.evaluate(()=>raceClock(Date.parse("2027-12-13")).timer),"Race archive");
    assert.equal(await p.locator("#bootScreen[open]").count(),0);
    assert.equal(await p.locator(".gridLights i").count(),5);
    await p.click("#next8");
    const cal=p.frameLocator('iframe[name="vivekos-calendar"]');
    await cal.locator("#rounds summary").first().waitFor();
    assert.equal(await cal.locator("#rounds details").count(),24);
    assert.match(await cal.locator("#start").innerText(),/11:00/);
    await cal.locator("#zone").selectOption("venue");
    assert.match(await cal.locator("#start").innerText(),/6:00 PM/);
    await cal.locator("summary").first().click();
    const [download]=await Promise.all([p.waitForEvent("download"),cal.locator("details button").first().click()]);
    assert.match(require("fs").readFileSync(await download.path(),"utf8"),/DTSTART:20270314T150000Z/);
    await p.getByRole("button",{name:"Close F1 calendar"}).click();
    await p.click("#osHome");await p.click("#launchTerminal");
    const before=network.length;
    for(const [command,answer] of [["ipconfig /all","192.0.2.24"],["ping portal.test","timed out"],["nslookup portal.test","198.51.100.17"],["ipconfig /flushdns","cleared"],["ping portal.test","Ticket solved"],["ping other.test","Outside the lab"],["tracert pit.test","203.0.113.1"],["ipconfig /release","released"],["ping pit.test","No network route"],["ipconfig /renew","192.0.2.24"]]){
      await p.fill("#command",command);await p.press("#command","Enter");
      assert((await p.locator("#output>div").last().innerText()).includes(answer),command);
    }
    assert.equal(network.length,before);
    await p.click("#termHelp");
    await p.selectOption("#commandCategory",{label:"Networking"});
    await p.fill("#commandQuery","dns cache");
    await p.click("#examples button");
    assert(await p.isHidden("#guide"));
    await p.click("#termZoom");await p.click("#termZoom");
    await p.click("#termMin");await p.click("#launchTerminal");
    assert.match(await p.innerText("#output"),/flushdns/);
    await p.click("#termClose");
    await p.click("#closeWelcome");
    assert(await p.isVisible("#shelf5 #restoreWelcome"));
    await p.click("#restoreWelcome");

    await p.reload();
    await p.click("#launchTerminal");
    await p.click(".firstTasks button:first-child");
    for(let step=0;step<5;step++)await p.click(".firstTasks button");
    assert.match(await p.innerText("#output"),/You fixed it!/);
    assert.match(await p.innerText("#output"),/Ticket solved/);
    await p.goto(base+"?open=netlab");
    await p.locator("#output").getByText(/after a migration/).waitFor();
    await p.goto(base+"widgets/");
    assert.equal(await p.locator("#clocks article").count(),6);
    assert.equal(await p.locator("#quotes iframe").count(),0);
    await p.selectOption("#unit","celsius");await p.fill("#city","London");await p.click("form button");
    await p.getByText(/7 °C/).waitFor();await p.click("#load");
    assert.equal(await p.locator("#quotes iframe").count(),3);await p.click("#load");
    assert.equal(await p.locator("#quotes iframe").count(),0);
    await p.emulateMedia({reducedMotion:"no-preference"});
    await p.goto(base);await p.click("#markets8");
    assert.match(await p.getAttribute("#marketBar iframe","src"),/ticker-tape/);
    await p.click("#hideTape");assert(!await p.isVisible("#marketBar"));
    for(const [key,expected] of Object.entries({security:0,support:2,network:0,automation:0,pace:1,systems:0})){
      await p.goto(base+"practice/"+key+"/");
      const count=await p.locator("#choices button").count();
      await p.locator("#choices button").nth((expected+1)%count).click();
      assert(!await p.isVisible("#wrap"));
      await p.locator("#choices button").nth(expected).click();assert(await p.isVisible("#wrap"));
      await p.focus("#setting");await p.press("#setting","Home");
      assert(!await p.isVisible("#wrap"));
    }
    await p.goto(base+"practice/");assert.match(await p.innerText("#score"),/6 \/ 6/);
    await p.click("#forget");assert.match(await p.innerText("#score"),/0 \/ 6/);
    for(const path of ["calendar/","apps/","practice/","practice/pace/","widgets/"]){
      await p.goto(base+path);
      if(path==="apps/"){
        assert.equal(await p.locator('#repos a[href^="https://github.com/"]').count(),16);
        assert.equal(await p.locator('#coming-soon h3[id^="up-"]').count(),3);
      }
      for(const width of [320,390,768,1366]){
        await p.setViewportSize({width,height:820});
        assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),path+" "+width);
        if(process.env.CAPTURE&&[390,1366].includes(width))await p.screenshot({path:"/tmp/"+path.replaceAll("/","-")+width+".png"});
      }
    }
    await p.goto(base+"monitor/");
    await p.waitForSelector("#history a");
    assert.match(await p.innerText("#numbers"),/50%/);
    assert.equal(await p.locator("#history a").count(),3);
    await p.click("#choices button:last-child");
    assert.match(await p.innerText("#result"),/viewport/);
    await p.goto(base+"feedback/#race");
    assert.equal(await p.innerText("#to"),"theracedecoded@gmail.com");
    await p.selectOption("#area",{index:0});
    assert.equal(await p.innerText("#to"),"vp376826@gmail.com");
    await p.goto(base);
    for(const [width,height] of [[320,680],[390,844],[844,390],[1024,600],[1366,768]]){
      await p.setViewportSize({width,height});
      await p.waitForSelector("#launchpad");
      assert(await p.evaluate(()=>document.querySelector("#launchpad").getBoundingClientRect().bottom<=document.querySelector("#shelf5").getBoundingClientRect().top+1),"dock at "+width);
    }
    await p.click("#minWelcome");await p.click("#restoreWelcome");
    await p.click("#homeApps");
    await p.click("#moreViews");
    await p.click("#appList");
    assert(!await p.locator('#groups9 [data-group=Wallpapers]').first().isVisible());
    const header=await p.locator("#padTop").boundingBox();
    await p.locator("#results9").evaluate(n=>n.scrollTop=300);
    assert.deepEqual(await p.locator("#padTop").boundingBox(),header);
    assert(await p.locator("#results9").evaluate(n=>n.scrollTop>0));
    await p.locator("#filters9").getByText("Labs",{exact:true}).click();
    assert(await p.locator("#groups9 [data-group=Labs] strong").first().isVisible());
    assert.equal(await p.locator("#groups9 [data-group=Tools]:visible").count(),0);
    await p.locator("#filters9").getByText("All",{exact:true}).click();
    await p.click("#moreViews");
    await p.click("#appGrid");
    await p.fill("#find9","github");
    await p.press("#find9","Enter");
    const git=p.frameLocator('iframe[name="vivekos-github"]');
    await git.getByRole("button",{name:/sample/}).click();
    assert.equal(await git.locator("nav button").count(),1);
    await git.locator("#read").click();
    await git.getByText("Demo README",{exact:true}).waitFor();
    await p.click("#restoreWelcome");
    await p.click("#markets8",{button:"right"});
    await p.getByText("Remove widget",{exact:true}).click();
    assert(!await p.isVisible("#markets8"));
    await p.click("#editTiles");
    await p.getByLabel("Markets",{exact:true}).check();
    await p.getByText("Done",{exact:true}).click();
    assert(await p.isVisible("#markets8"));
    const clock=p.locator("#worldNow");
    const initial=await clock.boundingBox();
    await clock.press("Alt+ArrowRight");
    assert((await clock.boundingBox()).x>initial.x+15);
    await p.reload();
    await p.waitForFunction(()=>!!document.querySelector("#worldNow").style.translate);
    await p.click("[data-quick=settings]");
    await p.getByText("Reset widget positions").click();
    const utc=p.getByLabel("UTC clock",{exact:true});
    await utc.check();
    assert(await p.isVisible("#utcClock"));
    await utc.uncheck();
    assert(!await p.isVisible("#utcClock"));
    await p.click("#previewSaver");
    await p.waitForSelector("#sleepScreen canvas");
    await p.keyboard.press("Escape");
    assert.equal(await p.locator("#sleepScreen canvas").count(),0);
    await p.keyboard.press("Escape");
    assert(await p.isVisible("#shelf5 [data-quick=website]"));
    await p.keyboard.press("Escape");
    assert(Math.abs((await clock.boundingBox()).x-initial.x)<2);
    // Drop two widgets near each other and check stacking even when the widget has focus.
    await p.click("#minWelcome");
    const dragWidget=async(selector,x,y)=>{
      const bounds=await p.locator(selector).boundingBox();
      await p.mouse.move(bounds.x+25,bounds.y+24);
      await p.mouse.down();
      await p.mouse.move(x+25,y+24,{steps:6});
      await p.mouse.up();
    };
    await dragWidget("#next8",450,210);
    const raceBox=await p.locator("#next8").boundingBox();
    await dragWidget("#markets8",raceBox.x,raceBox.y);
    const movedBox=await p.locator("#markets8").boundingBox();
    assert(movedBox.x>=raceBox.x+raceBox.width-.5||raceBox.x>=movedBox.x+movedBox.width-.5||
      movedBox.y>=raceBox.y+raceBox.height-.5||raceBox.y>=movedBox.y+movedBox.height-.5);
    await dragWidget("#markets8",raceBox.x+7,raceBox.y+raceBox.height+15);
    const marketBox=await p.locator("#markets8").boundingBox();
    assert(Math.abs(raceBox.x-marketBox.x)<1);
    assert(Math.abs(marketBox.y-raceBox.y-raceBox.height-12)<1);
    await p.click("#restoreWelcome");
    const aboveRace=selector=>p.evaluate(sel=>{
      const r=document.querySelector("#next8").getBoundingClientRect();
      return !!document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest(sel);
    },selector);
    await p.locator("#next8").focus();
    assert(await aboveRace("#launchpad"));
    await p.click('[data-quick=apps]');
    await p.waitForSelector('#widgetPlane #next8');
    assert(await aboveRace(".window"));
    await p.click("#restoreWelcome");
    await p.setViewportSize({width:390,height:844});
    const mobile=await clock.boundingBox();
    await dragWidget("#worldNow",mobile.x,mobile.y+80);
    const dropped=await clock.boundingBox();
    await p.click("#minWelcome");
    assert(Math.abs((await clock.boundingBox()).y-dropped.y)<1,"Minimizing preserves mobile drop position");
    await p.click("#restoreWelcome");
    await p.setViewportSize({width:1366,height:768});
    const dock=await p.locator("#shelf5 button:visible").allTextContents();
    assert.equal(dock.length,7);
    for(const slug of ["apps/","practice/","monitor/","calendar/"]){
      await p.locator('.way a[href="/'+slug+'"]').click();
      const current=p.locator("#osWindow .front iframe");
      await current.waitFor();
      assert.equal(await current.getAttribute("src"),"/"+slug);
      assert.equal(p.url(),base);
      assert.deepEqual(await p.locator("#shelf5 button:visible").allTextContents(),dock);
      await p.click("#restoreWelcome");
      await p.goto(base+slug);
      assert.equal(await p.locator(".way [aria-current]").getAttribute("href"),"/"+slug);
      assert.equal(await p.locator(".way a").count(),6);
      await p.goto(base);
    }
    // Delay the editor bundle until the first draft already has content.
    let loaded;
    const bundleReady=new Promise(resolve=>{loaded=resolve});
    await p.route("**/notebook/notebook.js*",async route=>{
      await bundleReady;
      await route.continue();
    });
    await p.goto(base+"notebook/",{waitUntil:"commit"});
    try{await p.fill("#notes","Check the restore path")}finally{loaded()}
    await p.locator("#topics button").filter({hasText:"Race pace"}).click();
    assert.equal(await p.inputValue("#notes"),"");
    await p.click("#template");
    assert.match(await p.inputValue("#notes"),/Prediction/);
    await p.setViewportSize({width:360,height:740});
    await p.selectOption("#topic","restore");
    assert.equal(await p.inputValue("#notes"),"Check the restore path");
    assert(await p.isEnabled("#save"));
    assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth));
    assert.deepEqual(errors,[]);
    console.log("Calendar rollover, ICS, terminal, widgets, 6 labs, repository links and responsive layout passed");
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

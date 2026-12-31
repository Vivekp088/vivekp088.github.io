const {chromium}=require("playwright");
const assert=require("node:assert/strict");
(async()=>{
  const b=await chromium.launch({executablePath:process.env.LOCAL_CHROME||undefined});
  try{
    const p=await b.newPage({reducedMotion:"reduce"});
    await p.clock.setFixedTime(new Date(2027,0,1,12));
    p.setDefaultTimeout(9000);
    await p.goto("http://127.0.0.1:8921/");
    for(const [month,day,hour,topic,period] of [
      [0,2,18,"outage","dusk"],[2,12,3,"pace","night"],[2,14,13,"pace","day"],[0,1,12,"security","day"]
    ]){
      await p.clock.setFixedTime(new Date(2027,month,day,hour));
      await p.reload();
      await p.waitForSelector(".caseLaunch");
      assert.equal(await p.getAttribute("#casePicker","data-topic"),topic);
      assert.equal(await p.getAttribute("#desktop","data-period"),period);
      assert.equal(await p.innerText("#promptText"),"whoami");
    }
    await p.click("#homeApps");await p.click("#wallMenu");
    await p.locator("#osList button").filter({hasText:"Alpine winter"}).click();
    await p.click("#homeApps");
    for(const [width,height] of [[320,680],[390,844],[768,800],[844,390],[1024,768],[1366,800]]){
      await p.setViewportSize({width,height});
      await p.waitForSelector("#osView");
      assert(await p.isVisible("#deskDate"));
      assert(await p.isVisible("#deskTime")||await p.isVisible("#clock"));
      for(const id of ["wallMenu","arrangeApps","osPause","osView"]){
        const box=await p.locator("#"+id).boundingBox();
        assert(box.width>=44 && box.height>=44 && box.x>=0 && box.x+box.width<=width,id);
      }
      assert(await p.locator("#osBrowser").evaluate(n=>n.scrollWidth<=n.clientWidth+1));
      assert(!/\bNJ\b|recruiter/i.test(await p.locator("#launchpad").innerText()));
    }
    await p.click("#osPause");
    await p.getByRole("button",{name:"Pause",exact:true}).waitFor();
    await p.click("#osPause");
    await p.click("#osHome");
    for(const id of ["security","outage","support","data","pace"]){
      assert.equal(await p.getAttribute(".caseLaunch","href"),"/triage/#"+id);
      await p.click("#nextCase");
    }
    await p.click("#prevCase");
    await p.click(".caseLaunch");
    await p.frameLocator('iframe[name="vivekos-triage"]').locator("#pace").waitFor();
    console.log("Clock, date, wallpaper controls, case selection and launch passed");
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

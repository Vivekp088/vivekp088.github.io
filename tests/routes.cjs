const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LOCAL_CHROME||undefined});
  try{
    const p=await browser.newPage({reducedMotion:'reduce',viewport:{width:390,height:800}});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.setDefaultTimeout(7000);
    await p.goto('http://127.0.0.1:8921/?case=pace');
    const frame=p.frameLocator('iframe[name="vivekos-triage"]');
    await frame.locator('#pace').waitFor();
    await frame.locator('#pace [data-best] summary').click();
    await frame.getByText(/First response/).waitFor();
    await p.click('#launchTerminal');
    await p.fill('#command','case dns');
    await p.press('#command','Enter');
    await frame.locator('#outage').waitFor();
    await frame.getByText(/First response/).waitFor();
    await p.setViewportSize({width:1280,height:720});
    await frame.locator('#outage').waitFor();
    await p.getByRole('button',{name:'Close Case console'}).click();
    await p.click('#homeApps');await p.click('[data-key="brief"]');
    await p.frameLocator('iframe[name="vivekos-brief"]').locator('.links').getByRole('link',{name:'Resume',exact:true}).waitFor();
    const overview=p.frameLocator('iframe[name="vivekos-brief"]');
    await overview.getByRole('button',{name:'Security'}).click();
    assert.equal(await overview.locator('.cards a:visible').count(),1);
    await overview.getByRole('button',{name:'All',exact:true}).click();
    assert.equal(await overview.locator('.cards a:visible').count(),4);
    await p.getByRole('button',{name:'Close Overview'}).click();
    await p.route('https://api.github.com/**',route=>route.request().url().includes('soc-detection')?route.abort():route.fulfill({
      json:[{sha:'a'.repeat(40),commit:{message:'Test message',committer:{date:'2026-12-31T00:00:00Z'}}}]
    }));
    await p.click('[data-key="pulse"]');
    const pulse=p.frameLocator('iframe[name="vivekos-pulse"]');
    await pulse.getByText(/2 of 3 loaded/).waitFor();
    await pulse.locator('#refresh').click();
    await pulse.getByText(/2 of 3 loaded/).waitFor();
    assert.deepEqual(errors,[]);
    // GitHub may classify a PowerShell toolkit by the language of its demo.
    await p.route("https://api.github.com/users/Vivekp088/repos**", route=>route.fulfill({json:[
      {name:"it-automation-toolkit",language:"HTML",owner:{login:"Vivekp088"},private:false},
      {name:"hidden",language:"PowerShell",owner:{login:"Vivekp088"},private:true}
    ]}));
    await p.goto('http://127.0.0.1:8921/github/');
    await p.getByText(/Public GitHub repositories/).waitFor();
    await p.fill("#query","PowerShell");
    assert.equal(await p.locator("nav button").count(),1);
    await p.locator("nav button").press("Enter");
    assert.equal(await p.getAttribute("#demo","href"),"/work/tools/queue.html");
    await p.setViewportSize({width:390,height:800});
    await p.locator("nav button").press("Enter");
    await p.waitForFunction(()=>document.activeElement.id==="back");
    await p.keyboard.press("Enter");
    assert.equal(await p.evaluate(()=>document.activeElement.dataset.repo),"it-automation-toolkit");
    assert.deepEqual(errors,[]);
    console.log('Deep link, terminal, preserved score, resize, overview and partial GitHub response OK');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

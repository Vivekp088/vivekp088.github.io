const {chromium,firefox}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const engine=process.env.FIREFOX?firefox:chromium;
  const browser=await engine.launch({executablePath:process.env.FIREFOX||process.env.LOCAL_CHROME||undefined});
  try {
    for(const [width,height] of [[390,844],[1366,800],[320,680],[768,800],[844,390]]){
      const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
      const errors=[];
      p.on('pageerror',e=>errors.push(e.message));
      await p.clock.setFixedTime(new Date(2027,0,1,12));
      p.setDefaultTimeout(4500);
      await p.goto('http://127.0.0.1:8921/');
      await p.waitForSelector('.desktopHome .caseLaunch');
      if(process.env.CAPTURE)await p.screenshot({path:'/tmp/desk'+width+'.png'});
      await p.click('#nextCase');
      assert.match(await p.innerText('#caseLabel'),/Network/);
      await p.click('#nextCase');
      assert.match(await p.innerText('#caseLabel'),/IT support/);
      await p.click('.desktopHome .caseLaunch');
      const frame=p.frameLocator('iframe[name="vivekos-triage"]');
      await frame.locator('#support').waitFor();
      if(process.env.CAPTURE)await p.screenshot({path:'/tmp/game'+width+'.png'});
      for(const id of ['support','security','outage','data','pace']){
        await frame.locator('nav a[href="#'+id+'"]').click();
        const section=frame.locator('#'+id);
        await section.waitFor();
        assert.equal(await frame.locator('section:visible').count(),1);
        await section.locator('select').selectOption({index:1});
        await section.locator('[data-best] summary').click();
        assert(await section.evaluate(e=>e.ownerDocument.documentElement.scrollWidth<=e.ownerDocument.documentElement.clientWidth+1));
      }
      await frame.locator('nav a[href="#finish"]').click();
      await frame.getByText(/Perfect shift/).waitFor();
      assert.match(await frame.locator('#stats').innerText(),/100% complete/);
      await frame.locator('#reset').click();
      await frame.locator('#support').waitFor();
      await p.getByRole('button',{name:'Close Case console'}).click();
      await p.waitForSelector('#osBrowser.desktopHome');
      assert.deepEqual(errors,[]);
      console.log(width,height,'OK');
      await p.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

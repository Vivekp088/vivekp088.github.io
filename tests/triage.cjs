const {chromium,firefox}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
const engine=process.env.FIREFOX?firefox:chromium;
const b=await engine.launch({executablePath:process.env.FIREFOX||process.env.LOCAL_CHROME||undefined});
try{
for(const width of [320,390,1280]){
const p=await b.newPage({viewport:{width,height:840},reducedMotion:"reduce"});
p.setDefaultTimeout(3500);
const errors=[];
p.on("pageerror",e=>errors.push(e.message));
const origin='https://vivekp088.github.io';
await p.route('**/*',r=>{
const u=new URL(r.request().url()),file='.'+u.pathname+(u.pathname.endsWith('/')?'index.html':'');
if(u.origin===origin&&fs.existsSync(file))return r.fulfill({path:file});
return r.abort();
});
await p.goto(origin+'/triage/');
const root=p.locator('#vp-privacy-host');
await root.getByText("Decline",{exact:true}).click();
const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
await fit();
assert.equal(await p.locator('details[data-best]').count(),5);
await p.locator('#remember input').check();
for(let i=0;i<5;i++){
const section=p.locator('section[aria-labelledby]').nth(i);
await section.locator('[data-best] summary').click();
await p.waitForFunction(n=>document.querySelector('progress').value===n,i+1);
await section.locator('details:not([data-best]) summary').click();
await fit();
}
assert.match(await p.locator('#result').innerText(),/5\/5/);
assert(await p.evaluate(()=>!window.dataLayer));
await p.reload();
assert.match(await p.locator('#result').innerText(),/5\/5/);
await p.locator('#remember input').uncheck();
assert(await p.evaluate(()=>!localStorage.getItem('vivekos.cases.v1')));
await p.locator('#reset').click();
await p.locator('summary').first().press('Enter');
await p.waitForFunction(()=>document.querySelector('progress').value===1);
assert.match(await p.locator('output').innerText(),/0 correct/);
await p.reload();
await root.locator('#settings').click();
await root.getByText('Accept',{exact:true}).click();
for(const choice of await p.locator('details[data-best] summary').all())await choice.click();
await p.waitForFunction(()=>document.querySelector('progress').value===5);
assert.deepEqual(await p.evaluate(()=>dataLayer.filter(e=>e[0]==='event'&&e[1].startsWith('triage_')).map(e=>e[1])),['triage_start','triage_complete']);
assert.deepEqual(errors,[]);
console.log(width,'all 10 paths, score, reset, save, consent OK');
await p.close();
}
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

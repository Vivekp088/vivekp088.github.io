(() => {
  const cases=[
    ['A new hire is online but can’t open the company portal.','Wi-Fi connected|Gateway responds|Portal opens by IP|Name lookup fails',
      ['Reset the user’s password','Check the DNS settings','Replace the access point'],1,
      'The same portal responds by address. Compare the configured DNS server and its answer with a working device, then retry by name.','/work/network/wire.html','Trace a connection'],
    ['Three failed sign-ins are followed by a success.','One account|Four events|Three minutes|Device history missing',
      ['Check device and sign-in context','Mark the account compromised','Dismiss the failures'],0,
      'The sequence alone cannot distinguish a mistyped password from unauthorized access. Compare the device and source with the user’s normal activity before deciding.','/work/soc/case.html','Review the events'],
    ['A restore completed. Is the backup intact?','3 original files|3 restored files|No transfer errors|Digests not checked',
      ['Approve the restore','Compare total file sizes','Compare paths and file hashes'],2,
      'The counts can match despite a renamed, missing or altered file. Compare each path and digest against the original manifest, then test the restored content.','/apps/assurance/','Try Restore Check'],
    ['A printer ticket keeps returning after a restart.','One workstation|Other users can print|Restart helps briefly|Queue status unknown',
      ['Replace the printer','Inspect the local print queue','Reset the office network'],1,
      'Other users can print. Check the affected machine for stuck jobs and driver errors, then verify with a test page and document what changed.','/work/tools/queue.html','Triage a ticket']
  ];
  const area=document.querySelector('#vp-trial');
  const ask=area.querySelector('h3'), evidence=area.querySelector('ul'), choices=area.querySelector('.vp-choices'), result=area.querySelector('[role=status]');
  let current=0;
  function draw(){
    const [title,signals,options,answer,why,url,action]=cases[current];
    area.querySelector('small').textContent='Practice case 0'+(current+1)+' / 04';
    ask.textContent=title;
    evidence.innerHTML=signals.split('|').map(s=>'<li>'+s+'</li>').join('');
    result.replaceChildren();
    choices.replaceChildren(...options.map((label,i)=>{
      const button=document.createElement('button');
      button.textContent=label;
      button.onclick=()=>{
        for(const b of choices.children)b.setAttribute('aria-pressed',String(b===button));
        result.innerHTML=i===answer?'<strong>Correct.</strong> '+why+' <a href="'+url+'">'+action+' ↗</a>':'Look again. '+(current===1?'The device context is missing.':signals.split('|').at(-1)+'.')+' Try another step.';
      };
      return button;
    }));
  }
  area.querySelector('.vp-next').onclick=()=>{current=(current+1)%cases.length;draw();ask.focus({preventScroll:true})};
  draw();
  const map=document.querySelector('#vp-map');
  const points=[
    ['Endpoint','Inspect a device measurement and record the next step in a ticket.','/work/tools/queue.html'],
    ['Network','Follow the address lease, gateway and route to a remote service.','/work/network/wire.html'],
    ['Identity','Check a role change against the employee’s approved access.','/shift/company.html#lifecycle'],
    ['Monitoring','Compare an isolated delay with a sustained outage.','/apps/monitor/'],
    ['SOC','Inspect a timeline of sign-ins and decide what evidence is missing.','/work/soc/case.html']
  ];
  points.forEach(([name,description,path],i)=>{
    const b=map.querySelectorAll('button')[i];
    b.onclick=()=>{
      for(const el of map.querySelectorAll('button'))el.setAttribute('aria-pressed',String(el===b));
      map.querySelector('p').innerHTML=description+' <a href="'+path+'">Open '+name+' ↗</a>';
    };
  });
  map.querySelector('button').click();
})();

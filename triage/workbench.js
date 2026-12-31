(() => {
  const $ = s => document.querySelector(s);
  const cases = [...document.querySelectorAll('section[aria-labelledby]')];
  const embedded = window !== window.top;
  const sections = [...cases, $('#finish')];
  if (embedded) {
    document.body.classList.add('embedded');
    // The desktop owns consent. Keep a single prompt in the outer document.
    document.querySelectorAll('header a, footer a[href^="/"]').forEach(a => {
      if(a.pathname !== '/triage/') {
        a.target = '_blank';
        a.rel = 'noopener';
      }
    });
  }
  const tools = [
    ['Alert threshold', '10%,15%,20%', n => 15 < [10,15,20][n]
      ? 'Alert fires. The disk has less space than this rule requires.'
      : 'No alert. Free space is at or above this threshold.'],
    ['Inspect a log', 'Process tree,Change record,Endpoint status', n => [
      'A signed deployment agent started PowerShell. Check authorization before closing.',
      'The maintenance window ended 40 minutes ago. Escalate the timing discrepancy.',
      'The host is online. No quarantine is recorded. That alone cannot clear the alert.'
    ][n]],
    ['Run a lookup', 'Office DNS,Backup DNS,Web server', n => [
      'Laptop → Office resolver → NXDOMAIN. The office resolver reports no such name.',
      'Laptop → Backup resolver → 192.0.2.18. Compare the office cache and zone.',
      'Laptop → 192.0.2.18 → HTTP 200. The service responds directly.'
    ][n]],
    ['Calculate on-time rate', 'Known deadlines,All tickets,Best possible', n => [
      '76 ÷ 80 = 95%. Deadline coverage is 80%.',
      '76 ÷ 100 = 76% confirmed. The other 20 unknowns cannot be classified.',
      '(76 + 20) ÷ 100 = 96% if every unknown was on time.'
    ][n]],
    ['Compare laps', 'Both laps,Clean laps,Pit entry only', n => [
      'Mean 87.8 s. The two laps use different routes.',
      '88.2 s. One clean lap is insufficient to estimate degradation.',
      '87.4 s. The pit route looks 0.8 s faster, but it cuts out part of the circuit.'
    ][n]]
  ];
  for (const [i, section] of cases.entries()) {
    const [title, options, explain] = tools[i];
    const box = document.createElement('div');
    box.className = 'probe';
    const label = document.createElement('label');
    label.textContent = title;
    const select = document.createElement('select');
    options.split(',').forEach(name => select.add(new Option(name)));
    label.append(select);
    const reading = document.createElement('div');
    reading.setAttribute('role','status');
    const update = () => {reading.textContent = explain(select.selectedIndex)};
    select.onchange = update;
    update();
    box.append(label, reading);
    section.querySelector('.readout').after(box);
  }
  const meter = $('.meter');
  const badges = $('#awards');
  const stats = $('#stats');
  function report(){
    const count = $('progress').value;
    const score = Number($('output').textContent.match(/(\d+) correct/)?.[1] || 0);
    badges.textContent = count === 0 ? 'First badge · try one case' :
      [count>=1 && 'First response', count>=3 && 'Investigator', count===5 && 'Shift complete', score===5 && 'Perfect shift'].filter(Boolean).join('  ·  ');
    stats.textContent = count + ' of 5 explored  ·  ' + count*20 + '% complete  ·  ' + (count ? Math.round(100*score/count)+'% first-choice accuracy' : 'No answers yet');
  }
  new MutationObserver(report).observe(meter,{childList:true,subtree:true,attributes:true});
  report();
  if (!embedded) return;
  $('#awards').insertAdjacentHTML('afterend','<div class="simLabel">Simulation · First answer counts</div>');
  function display(focus){
    const current = sections.find(s=>s.id === location.hash.slice(1)) || cases[0];
    sections.forEach(s=>s.hidden=s!==current);
    document.querySelectorAll('nav a').forEach(a=>{
      if(a.hash==='#'+current.id)a.setAttribute('aria-current','step');
      else a.removeAttribute('aria-current');
    });
    if(focus){
      const heading=current.querySelector('h2');
      heading.tabIndex=-1;
      heading.focus({preventScroll:true});
    }
    window.scrollTo(0,0);
  }
  window.addEventListener('hashchange',()=>display(true));
  window.addEventListener('load',()=>requestAnimationFrame(()=>window.scrollTo(0,0)),{once:true});
  display(false);
})();

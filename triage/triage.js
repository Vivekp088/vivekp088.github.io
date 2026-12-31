(() => {
  const cases = [...document.querySelectorAll('section[aria-labelledby]')];
  const meter = document.querySelector('.meter');
  const reset = document.querySelector('#reset');
  const remember = document.querySelector('#remember input');
  const result = document.querySelector('#result');
  const store = 'vivekos.cases.v1';
  const answers = new Map();
  const daily = document.querySelector('#daily');
  const today = new Date();
  const day = Math.floor(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) / 86400000);
  const featured = cases[day % cases.length];
  daily.href = '#' + featured.id;
  daily.textContent = 'Today’s case · ' + featured.querySelector('h2').textContent;
  daily.hidden = false;

  function measure(event) {
    try {
      const metrics = window.parent;
      if (localStorage.getItem('vp-analytics-consent-portfolio-v3') !== 'yes' ||
          !metrics.__vpAnalyticsStarted || metrics['ga-disable-G-NNEPWDRP66'] ||
          typeof metrics.gtag !== 'function') return;
      metrics.gtag('event', event, {send_to:'G-NNEPWDRP66'});
    } catch { /* The exercises also work with browser storage blocked. */ }
  }
  function save() {
    try {
      if (remember.checked) localStorage.setItem(store, JSON.stringify([...answers]));
      else localStorage.removeItem(store);
    } catch {
      remember.checked = false;
      document.querySelector('#remember').append(' Storage unavailable. Check browser settings to clear old progress.');
      remember.disabled = true;
    }
  }
  function render() {
    const tried = answers.size;
    const score = [...answers.values()].filter(Boolean).length;
    meter.querySelector('progress').value = tried;
    meter.querySelector('output').textContent = tried + ' of ' + cases.length + ' tried · ' + score + ' correct';
    for (const item of cases) {
      document.querySelector('nav a[href="#' + item.id + '"]').classList.toggle('done', answers.has(item.id));
    }
    document.querySelector('#review').replaceChildren(...cases.map(item=>{
      const row=document.createElement('li');
      const link=document.createElement('a');
      link.href='#'+item.id;
      link.textContent=document.querySelector('nav a[href="#'+item.id+'"]').textContent;
      const state=document.createElement('span');
      state.textContent=!answers.has(item.id)?'Not tried':answers.get(item.id)?'Matched':'Review';
      row.append(link,state);
      return row;
    }));
    result.textContent = tried === cases.length ?
      'Shift complete · ' + score + '/' + tried + ' first choices matched. ' +
      (score === tried ? 'All five matched. Try the full shift.' : 'Review the highlighted explanations or start over.') : '';
  }
  try {
    const cached = JSON.parse(localStorage.getItem(store));
    if (Array.isArray(cached)) {
      remember.checked = true;
      for (const entry of cached) {
        if (Array.isArray(entry) && cases.some(c => c.id === entry[0]) && typeof entry[1] === 'boolean')
          answers.set(...entry.slice(0,2));
      }
    }
  } catch { /* Ignore an unavailable or malformed save. */ }
  remember.addEventListener('change', save);
  for (const item of cases) {
    for (const choice of item.querySelectorAll('details')) {
      choice.addEventListener('toggle', () => {
        if (!choice.open || answers.has(item.id)) return;
        answers.set(item.id, choice.hasAttribute('data-best'));
        if (answers.size === 1) measure('triage_start');
        if (answers.size === cases.length) measure('triage_complete');
        if (remember.checked) save();
        render();
      });
    }
  }
  document.addEventListener('click', e => {
    const link = e.target.closest('a');
    if (!link) return;
    if (link.pathname === '/Vivek-Patel.pdf') measure('triage_resume_click');
    else if (link.closest('footer') && link.pathname !== location.pathname) measure('triage_lab_click');
  });
  reset.onclick = () => {
    document.querySelectorAll('details').forEach(d => d.open = false);
    answers.clear();
    if (remember.checked) save();
    render();
    document.querySelectorAll('.probe select').forEach(el => {
      el.selectedIndex=0;
      el.dispatchEvent(new Event('change'));
    });
    location.hash = cases[0].id;
    document.querySelector('summary').focus();
  };
  meter.hidden = reset.hidden = remember.parentElement.hidden = false;
  render();
})();

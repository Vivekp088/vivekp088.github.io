const feed = document.querySelector('#feed');
const statusLine = document.querySelector('#status');
const refresh = document.querySelector('#refresh');
const projects = ['vivekp088.github.io','soc-detection-lab','f1-race-intelligence'];
async function latest(repo) {
  const link = document.createElement('a');
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.href = 'https://github.com/Vivekp088/' + repo;
  const label = document.createElement('strong');
  label.textContent = repo;
  link.append(label);
  const controller = new AbortController();
  const timeout = setTimeout(()=>controller.abort(),8000);
  try {
    const response = await fetch('https://api.github.com/repos/Vivekp088/'+repo+'/commits?per_page=1',
      {cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal});
    if(!response.ok)throw Error();
    const [head] = await response.json();
    if(!/^[a-f0-9]{40}$/.test(head.sha))throw Error();
    const date = new Date(head.commit.committer.date).toISOString().slice(0,10);
    link.href += '/commit/'+head.sha;
    link.append(date+' · '+head.commit.message.split('\n')[0].slice(0,120)+' ↗');
    return {link,ok:true};
  } catch {
    link.append('Update unavailable · View repository ↗');
    return {link,ok:false};
  } finally {clearTimeout(timeout)}
}
refresh.onclick = async () => {
  refresh.disabled = true;
  feed.replaceChildren();
  statusLine.textContent = 'Checking public commits…';
  const rows = await Promise.all(projects.map(latest));
  feed.replaceChildren(...rows.map(row=>row.link));
  statusLine.textContent = rows.filter(row=>row.ok).length+' of 3 loaded · Checked '+new Date().toLocaleString();
  refresh.disabled = false;
};

function loadPulse(){
  if(location.hash==="#activity" && !refresh.disabled && !feed.children.length) refresh.click();
}
window.addEventListener("hashchange",loadPulse);
loadPulse();

const demos = [...document.querySelectorAll('.cards a')];
const filters = document.querySelector('#filters');
for(const [index,label] of ['All','Support','Security','Networks','Analytics'].entries()){
  const button=document.createElement('button');
  button.type='button';
  button.textContent=label;
  button.setAttribute('aria-pressed',String(index===0));
  button.onclick=()=>{
    for(const option of filters.children)option.setAttribute('aria-pressed',String(option===button));
    demos.forEach((a,i)=>{a.hidden=index!==0 && i!==index-1});
  };
  filters.append(button);
}

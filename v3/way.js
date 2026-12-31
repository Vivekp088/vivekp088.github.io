(()=>{
  const nav=document.querySelector(".way");
  if(!nav)return;
  const glyphs=[
    "M3 11l9-8 9 8v10h-6v-7H9v7H3z",
    "M2 6h8l2 3h10v11H2zM2 12h20",
    "M9 3h6m-5 0v6L4 19q-1 2 2 2h12q3 0 2-2L14 9V3M8 14h8",
    "M2 12h5l3-8 4 16 3-8h5",
    "M3 6h18v15H3zM3 10h18M7 3v5m10-5v5m-9 7h2m4 0h2",
    "M8 7l-5 5 5 5m8-10 5 5-5 5m-3-13-2 16"
  ];
  Array.from(nav.querySelectorAll("a")).forEach((link,i)=>{
    const title=link.textContent.trim();
    link.innerHTML='<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" fill="none"><path d="'+glyphs[i]+'"/></svg>';
    if(link.pathname==="/calendar/"){
      const mark=new Image(21,21);mark.src="/v3/race-mark.svg";mark.alt="";link.replaceChildren(mark);
    }
    link.append(document.createTextNode(title));
  });
  if(!nav.closest("#desktop")){
    document.body.classList.add("workspace6");
    document.body.prepend(nav);
    if(window.frameElement?.name?.startsWith("vivekos-"))document.body.classList.add("inside6");
  }
  nav.addEventListener("click",e=>{
    const a=e.target.closest("a");
    if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return;
    if(a.origin===location.origin&&window.frameElement?.name?.startsWith("vivekos-")){
      e.preventDefault();parent.postMessage({portfolioRoute:a.pathname},location.origin);
    }
  });
  function reveal(){
    const target=document.getElementById(location.hash.slice(1));
    if(!target||!target.closest("details.collection"))return;
    for(let el=target;el;el=el.parentElement)if(el.matches("details.collection"))el.open=true;
    target.scrollIntoView({block:"start"});
  }
  addEventListener("hashchange",reveal);reveal();
})();

// Artwork for the launcher, project library and dock. All paths are local.
window.appArtwork=(()=>{
  const cache=new Map();
  // Layered silhouettes stay recognizable at dock and list sizes.
  const artwork={
    apps:'<path fill="#a4dcff" d="M7 16q0-4 4-4h8l4 4h14q4 0 4 4v12H7z"/><rect x="10" y="17" width="28" height="17" rx="2" fill="#4072bb"/><rect x="10" y="19" width="28" height="16" rx="2" fill="white"/><rect x="6" y="21" width="36" height="16" rx="4" fill="url(#paper)"/>',
    profile:'<circle cx="24" cy="17" r="7.5" fill="url(#paper)"/><path d="M10 35c1-12 27-12 28 0Q24 43 10 35" fill="url(#paper)"/>',
    contact:'<rect x="7" y="12" width="34" height="25" rx="5" fill="url(#paper)"/><path d="M8 16l13 10q3 2 6 0l13-10" fill="none" stroke="#d94165" stroke-width="2.4"/>',
    skills:'<rect x="9" y="24" width="8" height="13" rx="2" fill="#ffe777"/><rect x="20" y="17" width="8" height="20" rx="2" fill="#9effe7"/><rect x="31" y="10" width="8" height="27" rx="2" fill="white"/>',
    resume:'<path d="M12 11q0-3 3-3h13l9 9v20q0 3-3 3H15q-3 0-3-3Z" fill="url(#paper)"/><path fill="#83bcff" d="M27 8v10h10"/><path stroke="#3978bc" stroke-width="2" d="M17 17h6m-6 6h15m-15 5h15m-15 5h10"/>',
    notebook:'<path d="M1.5 15H46.5V47H1.5Z" fill="#fffcf5"/><path stroke="#d5d5d7" d="M1 23h46M1 31h46M1 39h46"/><path d="M2 16H46" stroke="#c3a65c" stroke-dasharray="1 1"/>',
    shift:'<path d="M10 26v-3a14 14 0 0 1 28 0v6q0 9-11 9" fill="none" stroke="white" stroke-width="3"/><rect x="6" y="20" width="10" height="14" rx="4" fill="url(#paper)"/><rect x="32" y="20" width="10" height="14" rx="4" fill="url(#paper)"/><rect x="19" y="35" width="10" height="6" rx="3" fill="white"/>',
    speed:'<circle cx="24" cy="24" r="18" fill="#10233c"/><path d="M12 32a14 14 0 1 1 24 0" stroke="#8fe7ff" stroke-width="3" stroke-dasharray="2 3" fill="none"/><path fill="#ff7656" d="m21 24 15-10-11 14z"/><circle cx="24" cy="25" r="3" fill="white"/>',
    after:'<path d="M8 21q2-9 10-6h12q8-3 10 6l3 12q-1 9-12-1H17Q6 42 5 33Z" fill="url(#paper)"/><path d="M11 24h10m-5-5v10" stroke="#344463" stroke-width="3"/><circle cx="30" cy="25" r="2.2" fill="#3470ff"/><circle cx="35" cy="21" r="2.2" fill="#ff4968"/>',
    pitlink:'<path d="M11 13h26v22H11zm0 0 26 22" fill="none" stroke="#fff" stroke-width="2.5"/><g fill="#dcfaff"><circle cx="11" cy="13" r="5"/><circle cx="37" cy="13" r="5"/><circle cx="11" cy="35" r="5"/><circle cx="37" cy="35" r="5"/></g>',
    journal:'<rect x="11" y="8" width="27" height="32" rx="4" fill="url(#paper)"/><rect x="11" y="8" width="27" height="29" rx="4" fill="#4742af"/><path stroke="#b7baff" stroke-width="2" d="M16 9v27m5-19h12m-12 5h9"/><path fill="#ffbb57" d="M27 31h6v11l-3-3-3 3z"/>',
    soc:'<path fill="url(#paper)" d="M24 7l15 6q0 21-15 28Q9 34 9 13z"/><path fill="#137977" d="M24 11v25q11-5 11-20z"/><path d="M16 23l6 6 10-11" stroke="#0c373d" stroke-width="3" fill="none"/>'
  };
  const glyphs={
    github:"M15 14V8l7 4h5l7-4v7c8 11 1 18-7 18v8m-6 0v-8C10 33 6 23 15 14m5 24c-11 2-7-6-13-6",
    profile:"M24 7a7 7 0 1 0 .1 0M9 40a15 13 0 0 1 30 0Z",
    apps:"M5 12h13l4 5h20v21H5z M5 22l37-2",
    practice:"M18 6h12m-9 0v13L9 37q-2 5 5 5h20q7 0 5-5L27 19V6M16 28q6-4 16 0M22 34h.5m6 3h.5",
    console:"M10 13l11 11-11 11m15 0h13",
    builds:"M5 26h9l5-13 8 25 5-16 3 4h8M10 8h.2m6 0h.2",
    more:"M9 10h1m13 0h1m13 0h1M9 24h1m13 0h1m13 0h1M9 38h1m13 0h1m13 0h1",
    contact:"M6 12h36v25H6z M6 13l18 14 18-14",
    skills:"M9 38V25h6v13zM21 38V16h6v22zM33 38V8h6v30z",
    journal:"M10 6h28v36H10zM17 6v36M23 15h9m-9 7h6",
    notebook:"M12 34l-2 6 7-2L40 15l-7-7zM28 13l7 7M23 40h16",
    GS:"M6 7h36v25H6zM24 32v10m-9 0h18M19 14l10 6-10 6z",
    Jv:"M7 20h27q0 17-13 17T7 20M34 23q15 0-2 10M17 14q-6-4 0-9m9 9q-6-4 0-9M8 42h29",
    enterprise:"M7 40h34M11 40V7h19v33m0-20h8v20M17 14h6m-6 8h6m-6 8h6",
    packet:"M5 11h16v12H5zM27 25h16v12H27zM24 14h13l-4-4M24 34H11l4 4",
    pitwall:"M8 39V9h32l-6 8 6 8H8m10-16v16m10-16v16M8 17h26",
    quickcases:"M7 12l4 4 6-8m5 5h18M7 25l4 4 6-8m5 5h18M8 38h32",
    json:"M19 6Q12 6 14 16T7 24q9 0 7 8t5 10M29 6q7 0 5 10t7 8q-9 0-7 8t-5 10",
    diff:"M8 16h32l-8-8M40 32H8l8 8",
    qr:"M6 6h13v13H6zM29 6h13v13H29zM6 29h13v13H6zM30 30v10h10m0-10h.2",
    base64:"M14 14L4 24l10 10m20-20 10 10-10 10M28 7l-8 34",
    timestamp:"M13 6h22M13 42h22M16 6q0 10 8 18-8 8-8 18M32 6q0 10-8 18 8 8 8 18",
    hash:"M20 6l-7 36M35 6l-7 36M7 17h35M5 31h35",
    display:"M24 7a17 17 0 1 0 .1 0M24 7v34m5-28v22m5-18v14",
    saved:"M12 7h24v34L24 30 12 41z",
    lights:"M6 14h36v20H6zM13 24h1m9 0h1m9 0h1",
    racegame:"M19 7L6 41M29 7l13 34M24 9v4m0 7v6m0 8v7",
    pong:"M7 9v18M41 21v18M19 22a4 4 0 1 0 .1 0M26 22l9-7",
    golf:"M18 36V6l20 8-20 7M10 35q-12 7 10 7t7-7M36 28h1",
    grandprix:"M6 31L23 9q9-6 15 1t-3 11L22 36Q8 45 6 31z",
    mission:"M5 8h17v32H5zM28 8h15v13H28zM28 27h15v13H28z",
    "monitor-os":"M6 9h36v26H6zM16 41h16M11 23h6l5-7 5 12 5-7h5",
    night:"M31 7A18 18 0 1 0 41 30 16 16 0 0 1 31 7M14 20h7m-4-4v8",
    arrange:"M24 5v38M5 24h38M18 11l6-6 6 6M18 37l6 6 6-6M11 18l-6 6 6 6M37 18l6 6-6 6",
    notifications:"M7 34h34l-5-8q1-17-12-17T12 26zM20 39q4 6 8 0",
    wallpapers:"M5 9h38v30H5zM6 33l11-13 6 8 8-6 11 11M30 15h1",
    website:"M24 6a18 18 0 1 0 .1 0M24 6q-15 18 0 36 15-18 0-36M6 24h36",
    soc:"M24 5l16 7v10q0 13-16 21Q8 35 8 22V12zM17 23l5 5 10-10",
    speed:"M7 32a18 18 0 1 1 34 0M24 28l11-12M12 21h2m10-10v3m-4 21h8",
    tools:"M28 8a11 11 0 0 0-12 14L6 33l8 8 11-12A11 11 0 0 0 40 16l-8 6-7-7z",
    shift:"M9 26v-5a15 15 0 0 1 30 0v11q0 7-10 7h-6M7 22h7v10H7zM34 22h7v10h-7z",
    network:"M18 5h12v10H18zM24 15v9M11 31v-7h26v7M5 31h12v10H5zM31 31h12v10H31z",
    onboarding:"M8 10h32v28H8zM17 17a4 4 0 1 0 .1 0M12 32q5-10 10 0M27 21h7m-7 6h4",
    desk:"M6 13h36v7q-8 4 0 8v7H6v-7q8-4 0-8zM29 15v4m0 5v2m0 5v3",
    assurance:"M7 19a17 17 0 1 1 2 14M6 10v11h11M24 14v11l8 5",
    consent:"M23 6a18 18 0 1 0 19 19Q28 25 31 15 23 16 23 6M15 21h1m5 10h1m9 2h1M36 9h1",
    samples:"M12 6h24M16 6v28a8 8 0 0 0 16 0V6M16 23h16m-16-7h5m-5 14h5",
    inventory:"M24 6l17 9v19l-17 9-17-9V15zM7 15l17 9 17-9M24 24v19M16 11l17 9",
    bi:"M24 6v18h18A18 18 0 1 1 24 6M30 7v11h11Q39 10 30 7",
    latency:"M6 11h36v26H6zM8 28h8l5-10 7 13 4-7h7",
    resume:"M11 6h17l9 10v26H11zM27 7v10h9M17 24h13m-13 7h9",
    pitlink:"M8 9h9v9H8zM31 30h9v9h-9zM17 14h17v8M31 35H13v-9M17 18l14 12",
    after:"M15 14h18q6 0 9 18 1 10-9 2l-4-4H19l-4 4q-10 8-9-2 3-18 9-18M12 23h8m-4-4v8m14-3h.5m4-4h.5",
    feedback:"M6 9h36v24H21l-9 7v-7H6zM15 18h18m-18 7h11",
    widgets:"M6 7h15v34H6zM28 7h14v13H28zM28 28h14v13H28z",
    pulse:"M6 34l12-14 9 7 14-17m-12 0h12v12",
    triage:"M9 10h30v31H9zM18 6h12v9H18zM16 26l6 6 11-11",
    brief:"M7 14h34v25H7zM17 14V8h14v6M7 24h34m-17-3v7",
    explorer:"M7 7h34v34H7zM17 7v34m7-24h10m-10 8h8",
    dns:"M6 21a15 15 0 1 0 30 0 15 15 0 1 0-30 0M32 32l10 10M13 21h16",
    timer:"M24 12a15 15 0 1 0 .1 0M19 6h10m-5 0v6m0 15 7-7",
    settings:"M6 12h8m9 0h19M6 24h19m9 0h8M6 36h10m9 0h17M14 12a4.5 4.5 0 1 0 9 0 4.5 4.5 0 1 0-9 0M25 24a4.5 4.5 0 1 0 9 0 4.5 4.5 0 1 0-9 0M16 36a4.5 4.5 0 1 0 9 0 4.5 4.5 0 1 0-9 0",
    cube:"M24 5l17 10v19L24 44 7 34V15zM7 15l17 10 17-10M24 25v18M15 10l17 10v19M7 25l17 10 17-10",
    drive:"M6 23l6-12h24l6 12v13H6zM6 23h36M11 30h5m16 0h5M11 37v3m26-3v3",
    labs:"M9 38V9q9-5 16 0t15 0v17q-8 5-15 0t-16 0M18 9v16m14-13v15M9 17l31 3"
  };
  const aliases={monitor:"latency",OS:"desktop",VP:"profile",SOC:"soc",IT:"tools",IP:"network",ms:"latency",ID:"onboarding",SD:"desk",BI:"bi",QC:"samples",Rx:"inventory",BA:"assurance",CC:"consent",F1:"calendar",FL:"labs",IQ:"cube",AD:"drive"};
  return function art(key){
    key=aliases[key]||key;
    if(cache.has(key))return cache.get(key).cloneNode();
    const icon=document.createElement("img");
    icon.alt="";icon.className="appArt";icon.width=icon.height=48;
    if(["race","calendar","pace"].includes(key))icon.src="/v3/race-mark.svg";
    else if(key==="desktop")icon.src="/mark.svg";
    else{
      const seed=Array.from(key).reduce((v,c)=>(v*31+c.charCodeAt(0))>>>0,0);
      const path=glyphs[key]||glyphs[key.replace(/^pair-/,"")]||glyphs.wallpapers;
      const hue=({after:258,speed:200,shift:146,pitlink:184,github:225,console:212,settings:217,apps:205,notebook:35,profile:218,resume:211,journal:249,skills:195,more:251,soc:169,contact:345})[key]??seed%360;
      const dark=["github","console","settings"].includes(key);
      const color=dark?34:57;
      const shape="M24 1C43 1 47 5 47 24S43 47 24 47 1 43 1 24 5 1 24 1Z";
      const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><defs>
      <linearGradient id="paper" x2="0" y2="1"><stop stop-color="white"/><stop offset="1" stop-color="#c4e3ff"/></linearGradient>
      <linearGradient id="g" x2=".25" y2="1"><stop stop-color="hsl(${hue},${dark?28:89}%,${color+10}%)"/><stop offset=".56" stop-color="hsl(${hue+8},${dark?30:85}%,${color-9}%)"/><stop offset="1" stop-color="hsl(${hue+13},${dark?42:76}%,${color-25}%)"/></linearGradient>
      <linearGradient id="rim" x2=".3" y2="1"><stop stop-color="#fff" stop-opacity=".85"/><stop offset=".58" stop-color="#fff" stop-opacity=".14"/><stop offset="1" stop-color="#fff" stop-opacity=".45"/></linearGradient>
      <path id="mark" transform="translate(5 5) scale(.79)" d="${path}" fill="none" stroke-width="${key==="more"?7:2.85}" stroke-linejoin="round" stroke-linecap="round"/></defs>
      <clipPath id="mask"><path d="${shape}"/></clipPath><g clip-path="url(#mask)"><path d="${shape}" fill="${key==="notebook"?"#ffcc35":"url(#g)"}"/><path d="M3 21Q3 3 20 3H28Q45 3 45 21Q24 12 3 21" fill="url(#rim)" opacity=".09"/>
      ${artwork[key]||`<use href="#mark" y=".8" stroke="#001434" opacity=".33"/><use href="#mark" stroke="${key==="console"?"#87ffdf":"white"}"/>`}</g><path d="${shape}" fill="none" stroke="url(#rim)" stroke-width=".7"/></svg>`;
      icon.src="data:image/svg+xml,"+encodeURIComponent(svg);
    }
    cache.set(key,icon);return icon;
  };
})();

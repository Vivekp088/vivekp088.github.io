"use strict";
(()=>{
  const button=document.getElementById("showTape"),strip=document.getElementById("marketBar");
  const motion=matchMedia("(prefers-reduced-motion: reduce)");
  const symbols=[["AMEX:SPY","SPY"],["SP:SPX","S&P 500"],["NASDAQ:QQQ","QQQ"],["NASDAQ:AAPL","Apple"],["NASDAQ:NVDA","NVIDIA"],["NASDAQ:MSFT","Microsoft"],["NASDAQ:AMZN","Amazon"],["NASDAQ:TSLA","Tesla"]];
  function change(enabled){
    strip.hidden=!enabled;
    document.querySelector("#markets8 small").textContent=enabled?"Hide ticker":"Show ticker ↗";
    document.querySelector("#markets8").setAttribute("aria-expanded",String(enabled));
    button.setAttribute("aria-expanded",String(enabled));
    if(enabled&&!motion.matches){
      const frame=document.createElement("iframe");
      frame.title="TradingView market ticker · quotes may be delayed";
      frame.referrerPolicy="no-referrer";
      frame.sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox";
      frame.src="https://www.tradingview-widget.com/embed-widget/ticker-tape/?locale=en#"+encodeURIComponent(JSON.stringify({
        symbols:symbols.map(([proName,title])=>({proName,title})),showSymbolLogo:true,colorTheme:"dark",isTransparent:false,displayMode:"regular",width:"100%",height:46,locale:"en"
      }));
      strip.prepend(frame);
    }else strip.querySelector("iframe")?.remove();
    window.dispatchEvent(new Event("resize"));
  }
  button.onclick=()=>change(strip.hidden);
  document.getElementById("hideTape").onclick=()=>{change(false);button.focus()};
  motion.addEventListener("change",()=>{if(motion.matches)change(false)});
  if(motion.matches)button.title="Open static quotes in Widgets";
  button.addEventListener("click",()=>{
    if(motion.matches){change(false);document.querySelector(".quickTools [data-desk=widgets]").click()}
  });
})();

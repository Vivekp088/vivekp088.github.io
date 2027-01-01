// Home and the professional profile share a choice. F1 has a separate scope.
(function () {
  if (window.top!==window.self || location.hostname !== "vivekp088.github.io" || location.pathname.startsWith("/f1-race-intelligence/")) return;
  const key = "vp-analytics-consent-portfolio-v3";
  const oldKey = "vp-analytics-consent";
  const refusalKey = key + "-withdrawn";
  let tabRefusal = false;
  try { tabRefusal = sessionStorage.getItem(refusalKey) === "no"; }
  catch { /* Local storage may still work independently. */ }
  function read() {
    if (tabRefusal) return null;
    try {
      // An outstanding profile rejection takes precedence during migration.
      if (localStorage.getItem(oldKey) === "no") localStorage.setItem(key, "no");
      localStorage.removeItem(oldKey);
      return localStorage.getItem(key);
    } catch { return null; }
  }

  // Only measure navigations that started with consent. A new opt-in applies
  // to the next load, so buffered entries never include a pre-consent period.
  let endVitals = () => {};
  if (read() === "yes" && !document.hidden && !document.prerendering &&
      typeof PerformanceObserver === "function") {
    endVitals = observeVitals();
  }

  function observeVitals() {
    const observers = [];
    const interactions = new Map();
    let stopped = false, lcp, cls, sum = 0, first = 0, last = 0;
    let lastInteraction = Infinity;
    function watch(type, consume, options = {}) {
      if (!PerformanceObserver.supportedEntryTypes?.includes(type)) return false;
      try {
        const observer = new PerformanceObserver(list => {
          if (!stopped) consume(list.getEntries());
        });
        observer.observe({type, buffered: true, ...options});
        observers.push({observer, consume});
        return true;
      } catch { return false; }
    }
    watch("largest-contentful-paint", entries => {
      for (const e of entries) if (e.startTime < lastInteraction) lcp = e.startTime;
    });
    if (watch("layout-shift", entries => {
      for (const e of entries) {
        if (e.hadRecentInput) continue;
        if (e.startTime - last >= 1000 || e.startTime - first >= 5000 || !sum) {
          first = e.startTime;
          sum = 0;
        }
        last = e.startTime;
        sum += e.value;
        cls = Math.max(cls, sum);
      }
    })) cls = 0;
    function record(entries) {
      for (const e of entries) {
        if (!e.interactionId || !Number.isFinite(e.duration)) continue;
        lastInteraction = Math.min(lastInteraction, e.startTime);
        interactions.set(e.interactionId, Math.max(e.duration, interactions.get(e.interactionId) || 0));
        if (interactions.size > 2000) {
          // Bound memory on long-running pages. Omit incomplete INP.
          interactions.clear();
          overflow = true;
          return;
        }
      }
    }
    let overflow = false;
    watch("event", record, {durationThreshold: 16});
    watch("first-input", record);
    function send(metric, value, good, poor) {
      if (!Number.isFinite(value) || value < 0 || read() !== "yes" ||
          typeof window.gtag !== "function" || window["ga-disable-G-NNEPWDRP66"]) return;
      const band = value <= good ? "good" : value <= poor ? "fair" : "poor";
      window.gtag("event", "ecc_" + metric + "_" + band, {
        send_to: "G-NNEPWDRP66", non_interaction: true, transport_type: "beacon"
      });
    }
    function finish() {
      if (stopped) return;
      for (const {observer, consume} of observers) consume(observer.takeRecords());
      stop();
      if (!window.__vpAnalyticsStarted || read() !== "yes") return;
      send("lcp", lcp, 2500, 4000);
      send("cls", cls, 0.1, 0.25);
      if (!overflow && interactions.size) {
        const durations = Array.from(interactions.values()).sort((a,b) => b-a);
        const count = performance.interactionCount || durations.length;
        const rank = Math.floor(count / 50);
        send("inp", durations[rank], 200, 500);
      }
      interactions.clear();
    }
    function visibility() { if (document.hidden) finish(); }
    function stop() {
      stopped = true;
      for (const {observer} of observers) observer.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("pagehide", finish);
      window.removeEventListener("storage", revoke);
    }
    function revoke(e) {
      if ((!e.key || e.key === key) && read() !== "yes") stop();
    }
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("pagehide", finish);
    window.addEventListener("storage", revoke);
    return stop;
  }

  function start() {
    if (window.__vpAnalyticsStarted) return;
    window.__vpAnalyticsStarted = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){window.dataLayer.push(arguments);};
    gtag("consent", "default", {analytics_storage:"granted",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});
    gtag("set", {allow_google_signals:false,allow_ad_personalization_signals:false,page_referrer:"",page_location:location.origin+location.pathname});
    window.dataLayer.push({"gtm.start":new Date().getTime(),event:"gtm.js"});
    var tag = document.createElement("script");
    tag.async = true; tag.src = "https://www.googletagmanager.com/gtm.js?id=GTM-TP3RPNCS";
    document.head.appendChild(tag);
  }

  const host = document.createElement("div");
  host.id = "vp-privacy-host";
  const root = host.attachShadow({mode:"open"});
  root.innerHTML = `
    <style>
      :host { all:initial }
      section,button { font:14px/1.45 system-ui,sans-serif; color:#fff; box-sizing:border-box }
      [hidden]{display:none!important}
      section,#settings{position:fixed;z-index:9999}
      section{inset:auto 0 0;background:#101823;color:#fff;box-shadow:0 -1px #9eabc566;
        max-height:42dvh;overflow:auto;padding:5px max(6px,env(safe-area-inset-right)) calc(5px + env(safe-area-inset-bottom)) max(6px,env(safe-area-inset-left))}
      section:not([hidden]),div{display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:5px}
      summary,button{display:flex;align-items:center;justify-content:center;cursor:pointer;
        font-size:14px;font-weight:600;min-height:44px;padding:0 14px;border-radius:10px}
      summary{text-decoration:underline;text-underline-offset:3px}
      button{background:#213552;border:1px solid #899fbc;min-width:86px}
      :focus-visible{outline:2px solid #95fced;outline-offset:1px}
      details[open]{width:100%}
      p{max-width:64ch;margin:0 auto 6px}
      span:not(:empty){width:100%;text-align:center}
      #settings{right:8px;bottom:calc(8px + env(safe-area-inset-bottom));width:44px;min-width:44px;border-radius:50%;font-size:18px;padding:0}
      @media(max-width:500px){button,summary{padding:0 6px;font-size:13px;min-width:67px}summary{min-width:0}}
      @media(max-width:310px){section:not([hidden]){display:block}summary{min-height:34px}}
    </style>
    <button id="settings" aria-label="Privacy settings" title="Privacy settings" hidden>⚙</button>
    <section aria-label="Privacy preferences" hidden>
      <details><summary>Optional analytics?</summary>
        <p>Google Analytics measures visits and performance. Microsoft Clarity provides heatmaps. Declining keeps all features available. Change your choice using Privacy settings.</p>
      </details>
      <div><button id="no">Decline</button><button id="yes">Accept</button></div>
      <span role="status"></span>
    </section>`;
  document.body.appendChild(host);
  const panel = root.querySelector("section");
  const reserve=()=>{
    document.documentElement.style.setProperty("--consent-height",panel.offsetHeight+"px");
    document.documentElement.toggleAttribute("data-consent",!panel.hidden);
    const active=document.activeElement;
    if(!panel.hidden && active && active!==document.body && active!==host &&
        active.getBoundingClientRect().bottom>panel.getBoundingClientRect().top)active.scrollIntoView({block:"nearest"});
  };
  new ResizeObserver(reserve).observe(panel);
  const space=document.createElement("style");
  space.textContent="html{scroll-padding-bottom:calc(var(--consent-height,0px) + 12px)}body:not(:has(.shell.os)){padding-bottom:calc(var(--consent-height,0px) + 60px)}";
  document.head.append(space);
  const status = root.querySelector("span");
  if (tabRefusal) status.textContent = "Analytics are off in this tab. Your previous approval may still apply elsewhere. Retry Decline to save your choice.";
  const settings = root.getElementById("settings");
  let choice = read();
  function render(focus = false) {
    const known = choice === "yes" || choice === "no";
    panel.hidden = known;
    settings.hidden = !known;
    reserve();
    if (focus) (known ? settings : root.getElementById("no")).focus();
  }
  function stop() {
    endVitals();
    window["ga-disable-G-NNEPWDRP66"] = true;
    if (window.gtag) window.gtag("consent", "update", {analytics_storage:"denied"});
    if (typeof window.clarity === "function") window.clarity("consent", false);
  }
  function choose(value) {
    try {
      localStorage.setItem(key, value);
      if (localStorage.getItem(key) !== value) throw new Error("Preference was not saved");
      if (tabRefusal) sessionStorage.removeItem(refusalKey);
      tabRefusal = false;
      status.textContent = "";
    } catch {
      // Never reload into an old "yes" when saving the withdrawal failed.
      const active = window.__vpAnalyticsStarted;
      if (active) stop();
      let safeToReload = false;
      if (value === "no") {
        try {
          if (localStorage.getItem(key) === "yes") localStorage.removeItem(key);
          safeToReload = localStorage.getItem(key) !== "yes";
        } catch { /* Fall back to a tab-scoped refusal below. */ }
      }
      if (!safeToReload && (active || value === "no")) {
        tabRefusal = true;
        try {
          sessionStorage.setItem(refusalKey, "no");
          safeToReload = sessionStorage.getItem(refusalKey) === "no";
        } catch { /* Keep the in-memory refusal and avoid a reload. */ }
      }
      if (active && safeToReload) {
        location.reload();
        return;
      }
      choice = null;
      status.textContent = "Analytics are off on this page. Could not save your choice. Retry before leaving.";
      render();
      return;
    }
    choice = value;
    if (value === "yes" && window["ga-disable-G-NNEPWDRP66"]) {
      location.reload();
      return;
    }
    if (value === "yes") start();
    else if (window.__vpAnalyticsStarted) {
      stop();
      location.reload();
      return;
    }
    render(true);
  }
  settings.onclick = () => {
    panel.hidden = false;
    settings.hidden = true;
    reserve();
    status.textContent = choice === "yes" ? "Current preference: Analytics accepted." : "Current preference: Analytics declined.";
    root.getElementById("no").focus();
  };
  panel.onkeydown = event => {
    if(event.key!=="Escape")return;
    root.querySelector("details").open=false;
    if(choice)render(true);
    else root.querySelector("summary").focus();
  };
  for (const value of ["yes","no"]) root.getElementById(value).onclick = () => choose(value);
  function sync() {
    if (tabRefusal) return;
    choice = read();
    if (choice !== "yes" && window.__vpAnalyticsStarted) {
      stop();
      location.reload();
      return;
    }
    if (choice === "yes") start();
    render();
  }
  window.addEventListener("storage", event => { if (!event.key || event.key === key) sync(); });
  window.addEventListener("pageshow", event => { if (event.persisted) sync(); });
  if (choice === "yes") start();
  render();
})();

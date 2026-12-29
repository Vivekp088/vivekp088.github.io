// Home and the professional profile share a choice. F1 has a separate scope.
(function () {
  if (location.hostname !== "vivekp088.github.io" || location.pathname.startsWith("/f1-race-intelligence/")) return;
  const key = "vp-analytics-consent-portfolio-v3";
  const oldKey = "vp-analytics-consent";
  function read() {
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
    gtag("set", {allow_google_signals:false,allow_ad_personalization_signals:false,page_location:location.origin+location.pathname});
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
      section,#settings { position:fixed; bottom:12px; right:12px; z-index:9999 }
      section { width:min(320px,calc(100vw - 24px)); max-height:calc(100% - 24px);
        overflow:auto; background:#151923; border:1px solid #697080; border-radius:12px;
        padding:16px; box-shadow:0 4px 18px #0004 }
      p { margin:6px 0 12px; color:#d5d9e2 }
      div { display:grid; grid-template-columns:1fr 1fr; gap:8px }
      summary { cursor:pointer; padding:12px 0 8px }
      button { min-height:44px; font-weight:600; cursor:pointer;
        border:1px solid #858b99; background:#242936; border-radius:7px }
      button:focus-visible,summary:focus-visible { outline:2px solid white; outline-offset:2px }
      #settings { width:44px; border-radius:50%; font-size:20px }
    </style>
    <button id="settings" aria-label="Privacy settings" title="Privacy settings" hidden>⚙</button>
    <section aria-label="Privacy preferences" hidden>
      <strong>Help improve this website</strong>
      <p>Allow optional analytics to help me understand how this site is used. You can browse everything without accepting.</p>
      <div><button id="no">Decline</button><button id="yes">Accept</button></div>
      <details><summary>Privacy details</summary>
        <p>Google Analytics measures visits, approximate location, engagement and page performance. Microsoft Clarity provides heatmaps to help improve the site. You can change your choice anytime in Privacy settings.</p>
      </details>
      <span role="status"></span>
    </section>`;
  document.body.appendChild(host);
  const panel = root.querySelector("section");
  const status = root.querySelector("span");
  const settings = root.getElementById("settings");
  let choice = read();
  function render(focus = false) {
    const known = choice === "yes" || choice === "no";
    panel.hidden = known;
    settings.hidden = !known;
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
    } catch {
      if (window.__vpAnalyticsStarted) stop();
      status.textContent = "Your preference couldn’t be saved. Analytics are disabled for this page.";
      return;
    }
    choice = value;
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
    status.textContent = choice === "yes" ? "Current preference: Analytics accepted." : "Current preference: Analytics declined.";
    root.getElementById("no").focus();
  };
  panel.onkeydown = event => { if (event.key === "Escape") render(true); };
  for (const value of ["yes","no"]) root.getElementById(value).onclick = () => choose(value);
  function sync() {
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

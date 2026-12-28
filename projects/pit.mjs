import { cities } from "./edges.mjs?route3";
import { measure, profiles, locate, describe, median } from "./connection.mjs?route4";
const $ = (id) => document.getElementById(id),
  put = (id, v) => ($(id).textContent = v);
const svg = (parent, tag, attrs) => {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  parent.append(node);
  return node;
};
const fmt = (v) => (v == null ? "—" : v >= 1000 ? String(Math.round(v)) : v.toFixed(1));
const gauges = Object.fromEntries(["down","up"].map(key=>[key, value=>put(key,fmt(value))]));
function plot(id, data, count, unit) {
  const group=$(id), peak=Math.max(1,...data);
  group.replaceChildren();
  const points=data.map((value,i)=>[6+308*i/Math.max(1,count-1),86-76*value/peak]);
  svg(group,"polyline",{points:points.join(" "),fill:"none",stroke:"currentColor","stroke-width":2.5});
  points.forEach(([cx,cy], i)=>{
    const dot=svg(group,"circle",{cx,cy,r:3.5,fill:"currentColor"});
    svg(dot,"title",{}).textContent=fmt(data[i])+" "+unit;
  });
}
function latency(rows,count) {
  const changes=rows.slice(1).map((v,i)=>Math.abs(v-rows[i]));
  plot("echoes",rows,count,"ms");
  plot("jitterGraph",changes,count-1,"ms");
  put("latency",fmt(median(rows)));
  if(changes.length)put("variation",fmt(median(changes)));
  put("jitterInfo",changes.length+" consecutive differences");
  put("radarInfo",rows.length+" of "+count+" probes");
  put("rangePing",fmt(Math.min(...rows))+"–"+fmt(Math.max(...rows)));
  const sorted=[...rows].sort((a,b)=>a-b);
  const percentile=p=>fmt(sorted[Math.ceil(sorted.length*p)-1]);
  put("distribution","Idle delay · P25 "+percentile(.25)+" ms · P50 "+percentile(.5)+" ms · P75 "+percentile(.75)+" ms · P95 "+percentile(.95)+" ms (nearest rank)");
}
let controller,
  ip = "",
  history = [];
const hiddenIp = "•••.•••.•••.•••";
function mask() {
  put("publicIp", hiddenIp);
  put("revealIp", "Reveal");
  $("revealIp").hidden = !ip;
}
$("revealIp").onclick = () => {
  if ($("revealIp").textContent === "Hide") mask();
  else {
    put("publicIp", ip);
    put("revealIp", "Hide");
  }
};
window.addEventListener("pagehide",()=>{mask();controller?.abort();});
window.addEventListener("blur",mask);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) mask();
});
function reset() {
  ip = "";
  mask();
  for (const key of ["downGraph","upGraph","echoes","jitterGraph","samples","insight","jitterInfo"]) $(key).replaceChildren();
  put("distribution","Waiting for samples.");
  for (const key of ["latency", "variation", "rangePing", "downPing", "upPing"]) put(key, "—");
  for (const k in gauges) {
    gauges[k](null);
    put(k + "Info", "Waiting for transfer");
  }
  put("radarInfo", "Idle round trips");
  put("originCity", "IP location pending");
  put("carrier", "Internet provider");
  put("protocol", "HTTPS");
  $("edgeHelp").hidden = true;
  $("edgeHelp").open = false;
  $("edgeInput").value = "";
  put("edgeMatch", "");
  put("edgeCity", "Server pending");
  put("edgeCode", "Automatic selection");
  put("elapsed", "00.0 s");
  put("phase", "READY");
  $("testProgress").value = 0;
  $("progressText").className = "";
  put("progressText", "Choose a test length and start the test. No account needed.");
}
$("edgeInput").addEventListener("input", (event) => {
  const code = event.target.value.toUpperCase();
  put("edgeMatch", code.length < 3 ? "" : cities[code] || "Unknown code. Check the trace.");
});
function route(data, observed, protocol) {
  const info = describe(data.meta, data.locations, observed);
  ip = info.ip;
  mask();
  put("originCity", info.client || "Location unavailable");
  put(
    "carrier",
    info.isp ||
      (data.mismatch
        ? "IP paths differ · details withheld"
        : $("providerLookup").checked
          ? "Provider unavailable"
          : "ISP lookup off"),
  );
  $("edgeHelp").hidden = Boolean(info.code);
  put("edgeCity", info.server || cities[info.code] || info.code || "Automatic routing");
  put(
    "edgeCode",
    info.code ? "Cloudflare · " + info.code : "Location hidden · speed test still works",
  );
  protocol = protocol || data.meta?.protocol;
  put(
    "protocol",
    { "http/2": "HTTP/2", "http/3": "HTTP/3", h2: "HTTP/2", h3: "HTTP/3", "http/1.1": "HTTP/1.1" }[
      protocol
    ] || "HTTPS",
  );
  return info.code;
}
const storeKey="vp.network.summary.v2";
function validRow(r){
  return Array.isArray(r) && r.length===6 && r.every(v=>typeof v==="string") &&
    /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2} (Quick|Comprehensive)$/.test(r[0]) &&
    r.slice(1,5).every(n=>/^\d{1,12}(\.\d+)?$/.test(n)) && /^([A-Z]{3}|—)$/.test(r[5]);
}
try {
  const stored=JSON.parse(localStorage.getItem(storeKey));
  if(Array.isArray(stored)){
    history=stored.filter(validRow).slice(0,5);
    $("remember").checked=true;
  }
} catch { /* Storage can be disabled in a private tab. */ }
function persist(){
  try{
    if($("remember").checked)localStorage.setItem(storeKey,JSON.stringify(history.filter(validRow)));
    else localStorage.removeItem(storeKey);
    put("storageNote",$("remember").checked?"Saved locally without IP, city or provider.":"Results stay in this page only.");
  }catch{put("storageNote","Browser storage unavailable. Changes could not be saved.");}
}
$("remember").onchange=persist;
function compare(){
  const current=history[0],other=history[Number($("baseline").value)];
  if(!current||!other||other===current)return put("compare","Run another test to compare results.");
  const change=(i)=>{const d=Number(current[i])-Number(other[i]);return (d>0?"+":"")+d.toFixed(1);};
  const different=current[0].split(" ").at(-1)!==other[0].split(" ").at(-1)||current[5]!==other[5];
  put("compare","Latest change · Download "+change(1)+" Mbps · Upload "+change(2)+" Mbps · Latency "+change(3)+" ms · Jitter "+change(4)+" ms."+(different?" Test length or edge differs.":""));
}
$("baseline").onchange=compare;
function renderHistory() {
  $("baseline").replaceChildren(...history.slice(1).map((r,i)=>new Option(r[0],String(i+1))));
  $("baseline").parentElement.hidden=history.length<2;
  compare();
  document.querySelector(".pit-history").hidden = !history.length;
  $("runs").replaceChildren(
    ...history.map((values) => {
      const tr = document.createElement("tr");
      for (const val of values) {
        const td = document.createElement("td");
        td.textContent = val;
        tr.append(td);
      }
      return tr;
    }),
  );
}
$("pitSave").onclick = () => {
  const csv = [
    "Local time and mode,Down Mbps,Up Mbps,Idle ms,Jitter ms,Edge",
    ...history.map((r) => r.join(",")),
  ].join("\r\n");
  const a = document.createElement("a");
  a.download = "connection-results.csv";
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
};
$("pitClear").onclick = () => {
  history = [];
  persist();
  renderHistory();
  reset();
  put("startTest", "Start test");
};
reset();
renderHistory();
$("startTest").onclick = async () => {
  if (controller) {
    controller.abort();
    return;
  }
  reset();
  controller = new AbortController();
  const { signal } = controller,
    mode = $("distance").value,
    plan = profiles[mode],
    start = performance.now();
  const timer = setTimeout(() => controller.abort("timeout"), mode === "full" ? 120000 : 50000);
  const meta = new AbortController();
  const metaTimeout = setTimeout(() => meta.abort(), 4500);
  signal.addEventListener("abort", () => meta.abort(), { once: true });
  const updateTime = () => put("elapsed", ((performance.now() - start) / 1000).toFixed(1) + " s");
  const tick = setInterval(updateTime, 100);
  $("pit").classList.add("running");
  $("providerLookup").disabled = $("distance").disabled = $("pitClear").disabled = true;
  $("testProgress").max = plan.probes + plan.count * 2;
  put("startTest", "Cancel");
  let phase = "idle";
  try {
    put("phase", "ROUTE");
    put("progressText", "Checking the Cloudflare edge…");
    const data = await locate(meta.signal, fetch, $("providerLookup").checked).catch(() => ({}));
    signal.throwIfAborted();
    route(data);
    const result = await measure({
      mode,
      signal,
      loaded: true,
      phase(k) {
        phase = k;
        put("phase", { idle: "LATENCY", down: "DOWNLOAD", up: "UPLOAD" }[k]);
        put(
          "progressText",
          {
            idle: "Measuring idle round trips…",
            down: "Receiving generated data…",
            up: "Sending generated data…",
          }[k],
        );
      },
      sampled(k, s) {
        $("testProgress").value++;
        if (k === "idle") latency(s.idle, plan.probes);
        else {
          const rates = s[k],
            pings = s[k + "Ping"];
          plot(k+"Graph",rates,plan.count,"Mbps");
          gauges[k](rates.at(-1));
          put(
            k + "Info",
            rates.length + " / " + plan.count + " · Peak " + fmt(Math.max(...rates)) + " Mbps",
          );
          if (pings.length) put(k + "Ping", fmt(median(pings)));
        }
      },
      report(k, v) {
        if (gauges[k]) gauges[k](v);
        else put(k, fmt(v));
      },
    });
    const edge = route(data, result.edge, result.protocol);
    const s = result.samples,
      base = median(s.idle);
    const deltas = [s.downPing, s.upPing].filter((a) => a.length).map((a) => median(a) - base);
    const note = deltas.length
      ? "Largest median delay increase under load was " + fmt(Math.max(0, ...deltas)) + " ms."
      : "No loaded probes completed.";
    put("phase", "FINISH");
    put("progressText", "Complete. " + note + " Run again to compare.");
    const spread=Math.max(...s.idle)-Math.min(...s.idle);
    put("insight","Idle round trips varied by "+fmt(spread)+" ms across "+s.idle.length+" probes. "+
      (deltas.length && Math.max(...deltas)>base ? "Delay more than doubled during a transfer. Repeat with background traffic paused to check whether this persists." : "Repeat at different times to check whether the pattern is consistent."));
    for(const [name,values,unit] of [["Idle",s.idle,"ms"],["Download",s.down,"Mbps"],["Upload",s.up,"Mbps"],["During download",s.downPing,"ms"],["During upload",s.upPing,"ms"]]){
      const line=document.createElement("p");
      line.textContent=name+" · "+(values.length?values.map(fmt).join(", ")+" "+unit:"No samples");
      $("samples").append(line);
    }
    const now=new Date();
    history.unshift([
      new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,19).replace("T"," ") + (mode === "full" ? " Comprehensive" : " Quick"),
      ...["down", "up", "latency", "variation"].map((k) => $(k).textContent),
      edge || "—",
    ]);
    history = history.slice(0, 5);
    if($("remember").checked)persist();
    renderHistory();
  } catch {
    put("phase", "STOPPED");
    $("progressText").className = "error";
    put(
      "progressText",
      signal.aborted
        ? signal.reason === "timeout"
          ? "Time limit reached. Try Quick."
          : "Cancelled. No run saved."
        : "Could not finish " +
            { idle: "latency", down: "download", up: "upload" }[phase] +
            ". Check your connection or try Cloudflare below.",
    );
    for (const key of ["down", "up"]) {
      if (key === "down" && phase === "up") continue;
      gauges[key](null);
      put(key + "Info", "Incomplete run");
    }
  } finally {
    clearInterval(tick);
    updateTime();
    clearTimeout(timer);
    clearTimeout(metaTimeout);
    meta.abort();
    $("pit").classList.remove("running");
    $("providerLookup").disabled = $("distance").disabled = $("pitClear").disabled = false;
    put("startTest", "Run again");
    controller = null;
  }
};

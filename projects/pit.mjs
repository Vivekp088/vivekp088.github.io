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
const point = (degrees, r) => {
  const a = (degrees * Math.PI) / 180;
  return [r * Math.sin(a), -r * Math.cos(a)];
};
const fmt = (v) => (v == null ? "—" : v >= 1000 ? String(Math.round(v)) : v.toFixed(1));
function dial(key) {
  const face = $(key).closest(".pit-face").querySelector("svg");
  const g = svg(face, "g", { transform: "translate(150 137)" });
  const arc = {
    d: "M-98.73 57 A114 114 0 1 1 98.73 57",
    fill: "none",
    "stroke-width": 7,
    pathLength: 100,
  };
  svg(g, "path", { ...arc, stroke: "#293849" });
  const live = svg(g, "path", { ...arc, stroke: "var(--paint)", class: "boost" });
  const labels = [];
  for (let i = 0; i <= 60; i++) {
    const angle = -120 + 4 * i,
      major = i % 10 === 0;
    const [x1, y1] = point(angle, major ? 91 : 100),
      [x2, y2] = point(angle, 106);
    svg(g, "line", {
      x1,
      y1,
      x2,
      y2,
      stroke: major ? "#fff" : "#7690a7",
      "stroke-width": major ? 2 : 1,
    });
    if (major) {
      const [x, y] = point(angle, 78);
      labels.push(svg(g, "text", { x, y: y + 3, "text-anchor": "middle" }));
    }
  }
  const needle = svg(g, "g", { class: "needle" });
  svg(needle, "path", { d: "M -4 -54 L 0 -109 L 4 -54 Z", fill: "var(--paint)" });
  return (value) => {
    const max =
      [60, 120, 300, 600, 1200, 3000, 6000, 12000, 60000].find((v) => v >= (value || 0)) || 60000;
    const progress = Math.min(1, (value || 0) / max);
    labels.forEach((node, i) => {
      const n = (max * i) / 6;
      node.textContent = n >= 1000 ? n / 1000 + "k" : n;
    });
    needle.style.transform = "rotate(" + (-120 + 240 * progress) + "deg)";
    live.setAttribute("stroke-dasharray", progress * 100 + " 100");
    put(key, fmt(value));
  };
}
const gauges = { down: dial("down"), up: dial("up") };
for (const r of [45, 63, 81, 100])
  svg($("rings"), "circle", { r, stroke: "#285249", fill: "none" });
for (let a = 0; a < 360; a += 6) {
  const [x1, y1] = point(a, a % 45 === 0 ? 40 : 96),
    [x2, y2] = point(a, 100);
  svg($("rings"), "line", { x1, y1, x2, y2, stroke: "#35675f" });
}
function radar(rows, count) {
  const max = Math.max(10, Math.ceil(Math.max(...rows) / 10) * 10);
  $("echoes").replaceChildren();
  rows.forEach((v, i) => {
    const [cx, cy] = point((i * 360) / count, 45 + (50 * v) / max);
    const echo = svg($("echoes"), "circle", { cx, cy, r: 4, fill: "#81ffd5" });
    svg(echo, "title", {}).textContent = fmt(v) + " ms";
  });
  put("radarInfo", rows.length + " / " + count + " probes · " + max + " ms scale");
  put("latency", fmt(median(rows)));
  put("rangePing", fmt(Math.min(...rows)) + "–" + fmt(Math.max(...rows)));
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
$("connection").addEventListener("toggle", () => {
  if (!$("connection").open) {
    mask();
    controller?.abort();
  }
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) mask();
});
function reset() {
  ip = "";
  mask();
  $("echoes").replaceChildren();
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
function renderHistory() {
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
  renderHistory();
  reset();
  put("startTest", "Start test");
};
reset();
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
        if (k === "idle") radar(s.idle, plan.probes);
        else {
          const rates = s[k],
            pings = s[k + "Ping"];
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
    history.unshift([
      new Date().toTimeString().slice(0, 8) + " " + (mode === "full" ? "GP" : "Sprint"),
      ...["down", "up", "latency", "variation"].map((k) => $(k).textContent),
      edge || "—",
    ]);
    history = history.slice(0, 5);
    renderHistory();
  } catch {
    put("phase", "STOPPED");
    $("progressText").className = "error";
    put(
      "progressText",
      signal.aborted
        ? signal.reason === "timeout"
          ? "Time limit reached. Try Sprint."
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

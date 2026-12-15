// Fixed public endpoints. No user-supplied targets, files, or identifiers.
export function median(values) {
  if (!values.length || values.some((v) => !Number.isFinite(v) || v < 0))
    throw Error("Invalid sample");
  const sorted = [...values].sort((a, b) => a - b);
  return (sorted[Math.floor((sorted.length - 1) / 2)] + sorted[Math.floor(sorted.length / 2)]) / 2;
}
export function mbps(bytes, ms) {
  if (![bytes, ms].every((x) => Number.isFinite(x) && x > 0)) throw Error("Invalid transfer");
  return (bytes * 8) / ms / 1000;
}
const host = "https://speed.cloudflare.com/";
function options(signal) {
  return {
    signal,
    cache: "no-store",
    credentials: "omit",
    referrerPolicy: "no-referrer",
    redirect: "error",
  };
}
export const profiles = {
  quick: { probes: 7, count: 3, down: 2000000, up: 500000 },
  full: { probes: 15, count: 5, down: 10000000, up: 2000000 },
};
function edgeCode(value) {
  const code = String(value ?? "")
    .trim()
    .toUpperCase();
  return /^[A-Z]{3}$/.test(code) ? code : "";
}
function responseEdge(response) {
  const header = (key) => response.headers?.get(key);
  return edgeCode(header("cf-meta-colo")) || edgeCode(header("cf-ray")?.split("-").pop());
}
export async function measure({
  signal,
  report = () => {},
  sampled = () => {},
  phase = () => {},
  request = fetch,
  clock = () => performance.now(),
  mode = "quick",
  loaded = false,
}) {
  const config = profiles[mode];
  const samples = { idle: [], down: [], up: [], downPing: [], upPing: [] };
  let edge = "",
    protocol = "";
  async function transfer(bytes, upload = false) {
    signal?.throwIfAborted();
    const url = host + (upload ? "__up" : "__down?bytes=" + bytes);
    const init = options(signal);
    if (upload) Object.assign(init, { method: "POST", body: new Uint8Array(bytes) });
    const start = clock(),
      response = await request(url, init);
    if (!response.ok) throw Error("Service unavailable");
    const body = await response.arrayBuffer();
    const elapsed = clock() - start;
    if (!upload && body.byteLength !== bytes) throw Error("Incomplete transfer");
    const code = responseEdge(response);
    if (/^[A-Z]{3}$/.test(code)) edge = code;
    protocol = globalThis.performance?.getEntriesByName?.(url)?.at(-1)?.nextHopProtocol || protocol;
    return elapsed;
  }
  phase("idle");
  await transfer(0);
  for (let i = 0; i < config.probes; i++) {
    const ms = await transfer(0);
    samples.idle.push(ms);
    sampled("idle", samples);
  }
  report("latency", median(samples.idle));
  report("variation", median(samples.idle.slice(1).map((v, i) => Math.abs(v - samples.idle[i]))));
  for (const k of ["down", "up"]) {
    phase(k);
    for (let i = 0; i < config.count; i++) {
      const size = config[k];
      let done = false;
      const work = transfer(size, k === "up").finally(() => {
        done = true;
      });
      // Skip a loaded probe if the transfer has already ended.
      const probe = loaded
        ? new Promise((resolve) => setTimeout(resolve, 12))
            .then(() => (done ? null : transfer(0)))
            .catch(() => null)
        : null;
      const [elapsed, ping] = await Promise.all([work, probe]);
      signal?.throwIfAborted();
      if (ping !== null) samples[k + "Ping"].push(ping);
      samples[k].push(mbps(size, elapsed));
      sampled(k, samples);
    }
    report(k, median(samples[k]));
  }
  return { samples, edge, protocol };
}
const clean = (x) => (typeof x === "string" ? x.trim().slice(0, 95) : "");
export function describe(meta = {}, locations = [], observed = "") {
  const code = [observed, meta.colo].find((v) => /^[A-Z]{3}$/.test(v)) || "";
  const place = Array.isArray(locations)
    ? locations.find((row) => row?.iata === code && code)
    : null;
  const addr = clean(meta.clientIp || meta.clientIP || meta.ip);
  const asn = String(meta.asn || "").replace(/^AS/i, "");
  return {
    code,
    ip: /^[a-f\d:.]{3,45}$/i.test(addr) ? addr : "",
    client: [...new Set([meta.city, meta.region, meta.country].map(clean).filter(Boolean))].join(
      ", ",
    ),
    isp: [clean(meta.asOrganization || meta.asOrg), /^\d+$/.test(asn) ? "AS" + asn : ""]
      .filter(Boolean)
      .join(" · "),
    server: [place?.city, place?.cca2 || place?.country].map(clean).filter(Boolean).join(", "),
  };
}
export async function locate(signal, request = fetch, extended = false) {
  async function trace() {
    let primary = {};
    try {
      const res = await request(host + "cdn-cgi/trace", options(signal));
      if (res.ok) {
        const fields = Object.fromEntries(
          (await res.text()).split("\n").map((line) => line.trim().split("=")),
        );
        primary = {
          ip: fields.ip,
          country: fields.loc,
          colo: edgeCode(fields.colo) || responseEdge(res),
          protocol: fields.http,
        };
      }
    } catch {
      /* Some browser networks filter trace requests. */
    }
    if (primary.colo || signal?.aborted) return primary;
    try {
      const res = await request(host + "meta", options(signal));
      if (res.ok) {
        const data = await res.json();
        primary.colo = edgeCode(data.colo) || responseEdge(res);
        primary.ip ||= data.clientIp || data.clientIP;
        primary.country ||= data.country;
      }
    } catch {
      /* Transfers can still report their own edge. */
    }
    return primary;
  }
  const lookup = async () => {
    const res = await request("https://api.ipapi.is/", options(signal));
    if (!res.ok) throw Error();
    const data = await res.json();
    if (!data.ip || data.error) throw Error();
    // Public and extended lookup responses use different address and ASN shapes.
    const network = typeof data.asn === "string" ? data.asn.match(/^(?:AS)?(\d+)\s*(.*)$/i) : null;
    const company = typeof data.company === "string" ? data.company : data.company?.name;
    return {
      ip: data.ip,
      city: data.location?.city || data.city,
      region: data.location?.state || data.region,
      country: data.location?.country_code || data.country,
      asn: data.asn?.asn || network?.[1] || data.asn,
      asOrganization: data.asn?.org || company || data.isp || data.org || network?.[2],
    };
  };
  const [meta, details] = await Promise.all([
    trace().catch(() => ({})),
    extended ? lookup().catch(() => null) : null,
  ]);
  if (!details) return { meta };
  if (meta.ip && meta.ip !== details.ip) return { meta, mismatch: true };
  return { meta: { ...meta, ...details, country: details.country || meta.country } };
}

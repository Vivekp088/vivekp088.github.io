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
export async function measure({
  signal,
  report,
  request = fetch,
  clock = () => performance.now(),
}) {
  async function sample(bytes, upload = false) {
    const path = upload ? "__up" : "__down?bytes=" + bytes;
    const options = {
      signal,
      cache: "no-store",
      credentials: "omit",
      referrerPolicy: "no-referrer",
      redirect: "error",
    };
    if (upload) Object.assign(options, { method: "POST", body: new Uint8Array(bytes) });
    const start = clock();
    const response = await request("https://speed.cloudflare.com/" + path, options);
    if (!response.ok) throw Error("Service unavailable");
    const payload = await response.arrayBuffer();
    if (!upload && payload.byteLength !== bytes) throw Error("Incomplete transfer");
    return clock() - start;
  }
  const delays = [];
  await sample(0);
  for (let i = 0; i < 5; i++) delays.push(await sample(0));
  report("latency", median(delays));
  report("variation", median(delays.slice(1).map((v, i) => Math.abs(v - delays[i]))));
  for (const [name, size] of [
    ["down", 2000000],
    ["up", 500000],
  ]) {
    const rates = [];
    for (let i = 0; i < 3; i++) rates.push(mbps(size, await sample(size, name === "up")));
    report(name, median(rates));
  }
}

import test from "node:test";
import assert from "node:assert/strict";
import { budget } from "../projects/reliability.mjs";
import { review } from "../projects/access-review.mjs";
const person = { id: "a", active: true, roles: ["Viewer"] };
const grant = { id: "a", role: "Viewer" };
test("allowed grant is omitted", () => assert.deepEqual(review([person], [grant]), []));
test("one finding per distinct grant", () =>
  assert.deepEqual(review([], [grant, grant]), [{ ...grant, issue: "Missing owner" }]));
test("inactive owner takes priority", () =>
  assert.equal(
    review([{ ...person, active: false, roles: [] }], [grant])[0].issue,
    "Inactive owner",
  ));
test("unexpected role is flagged", () =>
  assert.equal(review([{ ...person, roles: [] }], [grant])[0].issue, "Outside role"));
test("duplicate IDs stop reconciliation", () => assert.throws(() => review([person, person], [])));
test("incomplete grant rejected", () => assert.throws(() => review([], [{}])));
test("unsorted overlapping and nested windows", () =>
  assert.equal(
    budget(43200, 99.9, [
      [20, 40],
      [0, 30],
      [8, 9],
    ]).remaining,
    3.2,
  ));
test("boundary clipping", () =>
  assert.equal(
    budget(60, 99, [
      [-10, 5],
      [55, 80],
      [90, 100],
    ]).outage,
    10,
  ));
test("exact target", () => assert.equal(budget(100, 99, [[0, 1]]).remaining, 0));
test("perfect service", () => assert.equal(budget(60, 100, []).availability, 100));
test("over budget", () => assert.equal(budget(43200, 99.99, [[0, 40]]).remaining, -35.68));
test("bad interval rejected", () => assert.throws(() => budget(60, 99, [[3, 1]])));

import { measure, median, mbps } from "../projects/connection.mjs";
test("median resists spikes and handles even samples", () => {
  assert.equal(median([60, 12, 10, 14]), 13);
  assert.equal(mbps(2000000, 200), 80);
  assert.throws(() => mbps(100, 0));
});
test("speed test has a bounded payload and reports real elapsed rates", async () => {
  let time = 0,
    bytes = 0;
  const result = {};
  await measure({
    clock: () => time,
    report: (k, v) => (result[k] = v),
    request: async (url, options) => {
      assert.equal(options.credentials, "omit");
      const count = options.body?.length ?? Number(new URL(url).searchParams.get("bytes"));
      bytes += count;
      time += 100;
      return { ok: true, arrayBuffer: async () => new ArrayBuffer(count) };
    },
  });
  assert.deepEqual(result, { down: 160, up: 40, latency: 100, variation: 0 });
  assert.equal(bytes, 7500000);
});
test("failed or incomplete downloads do not produce speed scores", async () => {
  for (const ok of [true, false])
    await assert.rejects(
      measure({
        report: () => {},
        request: async () => ({ ok, arrayBuffer: async () => new ArrayBuffer(1) }),
      }),
    );
});

import { describe, locate } from "../projects/connection.mjs";
test("separate the client city and the responding edge", () => {
  const info = describe(
    { clientIp: "2001:db8::1", city: "Boston", colo: "BOS", asn: 64500 },
    [{ iata: "EWR", city: "Newark", cca2: "US" }],
    "EWR",
  );
  assert.equal(info.client, "Boston");
  assert.equal(info.server, "Newark, US");
  assert.equal(info.ip, "2001:db8::1");
  assert.equal(info.isp, "AS64500");
  assert.equal(describe({ ip: "not an address" }).ip, "");
});
test("metadata can fail without inventing a location", async () => {
  const { meta, locations } = await locate(undefined, async () => {
    throw Error();
  });
  assert.equal(describe(meta, locations).server, "");
});
test("long profile has bounded transfers with loaded probes", async () => {
  let bytes = 0,
    clock = 0;
  const { samples } = await measure({
    mode: "full",
    loaded: true,
    clock: () => clock,
    request: async (url, options) => {
      const size = options.body?.length ?? Number(new URL(url).searchParams.get("bytes"));
      bytes += size;
      if (size) await new Promise((resolve) => setTimeout(resolve, 25));
      clock += 50;
      return { ok: true, arrayBuffer: async () => ({ byteLength: size }) };
    },
  });
  assert.equal(bytes, 60000000);
  assert.equal(samples.idle.length, 15);
  assert.equal(samples.downPing.length, 5);
  assert.equal(samples.upPing.length, 5);
});
test("abort before a run makes no requests", async () => {
  let hits = 0;
  await assert.rejects(measure({ signal: AbortSignal.abort(), request: () => hits++ }));
  assert.equal(hits, 0);
});

test("ISP lookup is opt-in and a different IP is never attributed to the edge connection", async () => {
  const urls = [];
  const mock = async (url) => {
    urls.push(url);
    return {
      ok: true,
      text: async () => "loc=US\ncolo=EWR\nip=192.0.2.1\n",
      json: async () => ({
        ip: "192.0.2.2",
        location: { city: "Elsewhere" },
        asn: { org: "Unrelated" },
      }),
    };
  };
  const standard = await locate(undefined, mock);
  assert.deepEqual(urls, ["https://speed.cloudflare.com/cdn-cgi/trace"]);
  assert.equal(standard.meta.colo, "EWR");
  const extra = await locate(undefined, mock, true);
  assert(extra.mismatch);
  assert.equal(extra.meta.ip, "192.0.2.1");
  assert.equal(extra.meta.city, undefined);
});
test("resolve flat provider fields without including hostnames or coordinates", async () => {
  const { meta } = await locate(
    undefined,
    async (url) => ({
      ok: true,
      text: async () => "ip=192.0.2.1\nloc=US\ncolo=EWR",
      json: async () => ({
        ip: "192.0.2.1",
        city: "Test city",
        company: "Example Co",
        asn: "AS64512 Example Co",
        hostname: "private",
        lat: 42,
      }),
    }),
    true,
  );
  assert.equal(describe(meta).isp, "Example Co · AS64512");
  assert.equal(describe(meta).client, "Test city, US");
  assert(!("hostname" in meta || "lat" in meta));
});

import { readFileSync } from "node:fs";
test("directory shortcuts resolve to the matching project even without scripts", () => {
  const html = readFileSync(new URL("../apps/index.html", import.meta.url), "utf8");
  const links = [...html.matchAll(/href="#([^"]+)"/g)].map(match => match[1]);
  const projects = [...html.matchAll(/<article\b([^>]*)>([\s\S]*?)<\/article>/g)];
  assert.ok(links.length && projects.length);
  const ids = projects.map(([, attrs, body]) => {
    const id = attrs.match(/\bid="([^"]+)"/)?.[1];
    assert.ok(id);
    assert.equal(id, body.match(/data-kind="([^"]+)"/)?.[1]);
    return id;
  });
  assert.equal(new Set(ids).size, ids.length);
  for (const link of links) {
    if (["practice", "coming-soon", "repos", "public-demos", "up-lab", "up-cubeiq", "up-apexdrive"].includes(link)) {
      assert.equal(html.split(`id="${link}"`).length, 2);
    } else assert.ok(ids.includes(link), link);
  }
});

const portfolioFile = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");
test("the roadmap separates planned work from playable demos", () => {
  for (const page of ["index.html", "apps/index.html"]) {
    const roadmap = portfolioFile(page).split('id="coming-soon"')[1].split("</section>")[0];
    for (const title of ["F1 Engineering Labs", "CubeIQ", "ApexDrive", "Unified Enterprise Intelligence Platform"]) {
      assert.ok(roadmap.replace(/<h3[^>]*>(?:<i [^>]*>[^<]*<\/i>)?/g, "<h3>").includes("<h3>" + title + "</h3>"));
    }
    assert.match(roadmap, /Enterprise · Planned/);
    assert.match(roadmap, /read-only OBD-II/);
    assert.doesNotMatch(roadmap, /href=/);
  }
});
test("intro keeps career numbers in context and uses plain Resume labels", () => {
  for (const page of ["index.html", "profile/index.html"]) {
    const html = portfolioFile(page);
    assert.doesNotMatch(html, /résumé|vp-proof|class="facts"/i);
    assert.doesNotMatch(html.split("<h1>")[1].split("</div>")[0], /CompTIA|certification/i);
    assert.match(html, /over 150 client installations/);
  }
});
test("every role has a PDF and the library has twelve distinct demo links", () => {
  for (const file of ["Vivek-Patel", "v3/it-support", "v3/security", "v3/networking", "v3/analytics", "v3/automation"]) {
    assert.equal(portfolioFile(file + ".pdf").slice(0, 5), "%PDF-");
  }
  const rows = JSON.parse(portfolioFile("v3/catalog.js").split("const rows = ")[1].split(/;\r?\n/)[0].replace(/,\s*\]$/, "]"));
  assert.equal(new Set(rows.map(row => row[6])).size, 12);
});

test("skills are visible, the terminal label is short and the abstracts stand alone", () => {
  const home = portfolioFile("index.html");
  assert.match(home, /whoami<\/div>/);
  assert.ok(home.indexOf('id="skills"') > home.indexOf('id="selected"'));
  assert.ok(home.indexOf('id="skills"') < home.indexOf('id="vp-trial"'));
  const abstracts = page => portfolioFile(page).split('id="coming-soon"')[1].split("</section>")[0];
  assert.equal(abstracts("apps/index.html"), abstracts("index.html"));
  assert.doesNotMatch(abstracts("index.html"), /<details/);
});
test("the downloadable contact contains only the public identity and portfolio", () => {
  const properties = portfolioFile("v3/Vivek-Patel.vcf").trim().split(/\r?\n/);
  assert.deepEqual(properties.map(line => line.split(":")[0]),
    ["BEGIN", "VERSION", "N", "FN", "EMAIL;TYPE=INTERNET", "URL", "END"]);
  const email = properties[4].split(":")[1];
  assert.ok(portfolioFile("index.html").includes('href="mailto:' + email + '"'));
  assert.equal(properties[5], "URL:https://vivekp088.github.io/");
});

test("the recruiter profile foregrounds experience and keeps future work on the portfolio", () => {
  const html = portfolioFile("profile/index.html");
  const sections = [...html.matchAll(/<section id="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(sections, ["career", "projects", "skills", "education", "notes", "contact"]);
  const hero = html.split('<section class="intro"')[1].split("</section>")[0];
  assert.equal((hero.match(/<a href=|<a class="cta"/g) || []).length, 4);
  assert.ok(hero.includes('href="/practice/"'));
  assert.doesNotMatch(hero, /certification|CompTIA|pharmaceutical|first guess/i);
  assert.doesNotMatch(html, /coming soon/i);
  for (const role of ["all", "it-support", "networking", "analytics", "automation", "security"]) {
    assert.ok(html.includes('data-role="' + role + '"'));
    assert.ok(html.includes('data-view="' + role + '"'));
  }
});

test("local recruiter links, section anchors and assets resolve", () => {
  const html = portfolioFile("profile/index.html");
  for (const [, link] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    const url = new URL(link, "https://portfolio.test/profile/");
    if (url.origin !== "https://portfolio.test") continue;
    const file = url.pathname.slice(1) + (url.pathname.endsWith("/") ? "index.html" : "");
    const content = readFileSync(new URL("../" + file, import.meta.url));
    assert.ok(content.length, file);
    if (url.hash) assert.ok(content.includes('id="' + url.hash.slice(1) + '"'), link);
  }
});

test("Desktop apps have independent routes and diagnostics stay off the homepage", () => {
  assert.doesNotMatch(portfolioFile("index.html"), /id="connection"|projects\/pit.mjs/);
  for (const app of ["network", "explorer", "notebook"]) {
    assert.match(portfolioFile(app + "/index.html"), /<title>/);
    assert.ok(portfolioFile("v3/os.js").includes("/" + app + "/"));
  }
});

test("Portfolio controls have unique IDs", () => {
  const ids = [...portfolioFile("index.html").matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
  assert.ok(ids.includes("phoneConsole"));
  assert.equal(new Set(ids).size, ids.length);
});

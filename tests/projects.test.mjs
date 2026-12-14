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

const test = require("node:test"),
  assert = require("node:assert/strict"),
  fs = require("node:fs"),
  vm = require("node:vm");
const env = { crypto: require("node:crypto").webcrypto };
vm.runInNewContext(
  ["runtime.js", "model.js"].map((f) => fs.readFileSync(__dirname + "/" + f, "utf8")).join("\n") +
    "\nthis.m=model;",
  env,
);
const { m, batch, parse, csv } = env;
const run = (list = m.example(), prev = []) =>
  batch(
    m,
    prev,
    list.map(([action, data]) => ({ action, data, at: Date.now() })),
  );
const sample = run();
test("round trip and report", () => {
  const restored = batch(m, [], JSON.parse(JSON.stringify(sample.events)));
  assert.equal(JSON.stringify(m.report(restored.state)), JSON.stringify(m.report(sample.state)));
  assert.ok(sample.events.length);
});
test("template import", () => {
  const data = parse(csv([m.template]))[0];
  run([[m.importAction, m.adapt ? m.adapt(data) : data]]);
  assert.match(csv([{ formula: "=1" }]), /'=1/);
});
test("invalid batch leaves history untouched", () => {
  const before = JSON.stringify(sample.events);
  assert.throws(() => run([["constructor", {}]], sample.events));
  assert.equal(JSON.stringify(sample.events), before);
});
const next = (...rows) => run(rows, sample.events).state;
const close = ["close", { id: "T1", actor: "B", to: "C", note: "Reviewed" }];
test("failed check blocks", () => assert.throws(() => next(close), /six/));
test("repair then close", () => {
  const fix = ["gate", { id: "T1", gate: "device", result: "pass", actor: "B", note: "Assigned" }];
  assert.ok(next(fix, close).rows[0].closed);
  assert.throws(() => next(fix, close, fix), /closed/);
});

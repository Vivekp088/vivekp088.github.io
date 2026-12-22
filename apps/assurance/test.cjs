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
test("four outcomes", () =>
  assert.equal(new Set(m.report(sample.state).tables.Comparison.map((r) => r.result)).size, 4));
test("hash bytes and match paths", async () => {
  let f = { name: "a", size: 3, arrayBuffer: () => Buffer.from("abc") };
  const rows = await m.actions.sourceFiles.read([f]);
  assert.equal(rows[1].data.sha256, "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
  assert.throws(() => batch(m, [], [...rows, rows[1]]), /Duplicate/);
});

test("baseline path identity and quoted punctuation", () => {
  const digest = "a".repeat(64);
  const path = 'logs/a:b"file';
  const pairs = env.parseBaseline(JSON.stringify({ [path]: digest }));
  assert.equal(pairs[0][0], path);
  const duplicate = '{"a":"' + digest + '","\\u0061":"' + digest + '"}';
  assert.throws(() => env.parseBaseline(duplicate), /Duplicate manifest/);
  for (const k of ["C:/a", "dir\\a", "../a", "dir//a", "/a", "./a", "a\u0000b"]) {
    assert.throws(() => env.parseBaseline(JSON.stringify({[k]: digest})), /relative/i);
    assert.throws(() => next(["item", {side:"baseline", path:k, sha256:digest}]), /relative/i);
  }
});

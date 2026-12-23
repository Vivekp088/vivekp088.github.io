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
const leave = ["leave", { id: "T1" }],
  back = ["back", { id: "A1", note: "Good" }];
test("offboarding blocked by both dependencies", () => {
  assert.throws(() => next(leave), /assets/);
  assert.throws(() => next(back, leave), /tickets/);
});
test("resolve then leave", () =>
  assert.equal(
    next(back, ["close", { id: "I1", resolution: "Reconnected" }], leave).people[0].active,
    false,
  ));

test("Staff and assets require valid references through offboarding", () => {
  const person = ["join", {id:"LAB-72", role:"support"}];
  const device = ["asset", {id:"L-1",type:"Laptop"}];
  const assign = ["assign", {id:"L-1",owner:"LAB-72"}];
  const leave = ["leave", {id:"LAB-72"}];
  for (const bad of [[person,person],[device,device],[person,assign],[device,assign],
    [person,device,assign,assign],[person,device,assign,leave],[person,device,leave,assign]])
    assert.throws(() => run(bad));
  const complete = run([person,device,assign,["back",{id:"L-1",note:"Returned"}],leave]);
  assert.equal(complete.state.people[0].active,false);
  assert.equal(complete.state.assets[0].owner,"");
});

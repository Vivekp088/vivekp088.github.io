import { line } from "d3-shape";
const $ = (id) => document.getElementById(id),
  svg = $("map"),
  points = [
    [84, 180],
    [264, 180],
    [453, 180],
    [711, 85],
    [711, 300],
  ],
  names = ["Client", "Switch", "Router", "DNS", "Web"],
  hops = [0, 1, 2, 3, 2, 1, 0, 1, 2, 4, 2, 1, 0];
const original = points.map(pair => pair.slice());
for (const name of names) $("device").add(new Option(name));
document.querySelectorAll("[data-move]").forEach(button => {
  button.onclick = () => {
    stop();
    const index = $("device").selectedIndex;
    const point = points[index];
    const [dx,dy] = button.dataset.move.split(",").map(Number);
    point[0] = Math.max(58, Math.min(742, point[0] + dx));
    point[1] = Math.max(38, Math.min(342, point[1] + dy));
    $("moved").textContent = names[index] + " at " + point.map(Math.round).join(", ");
    draw();
  };
});
$("restore").onclick = () => {
  stop();
  points.splice(0, points.length, ...original.map(pair => pair.slice()));
  $("moved").textContent = "Original positions restored.";
  draw();
};
let i = 0,
  timer,
  drag;
const add = (name, attrs, p = svg) => {
  const n = document.createElementNS(svg.namespaceURI, name);
  for (let k in attrs) n.setAttribute(k, attrs[k]);
  p.append(n);
  return n;
};
function stop() {
  clearInterval(timer);
  timer = null;
  $("run").textContent = "Trace request";
}
function end() {
  return +$("fault").value ? hops.indexOf(+$("fault").value) : 12;
}
function draw() {
  svg.replaceChildren();
  const route = (a, b, color, width, dash = "") =>
    add("path", {
      d: line()([points[a], points[b]]),
      stroke: color,
      "stroke-width": width,
      "stroke-dasharray": dash,
    });
  for (let [a, b] of [
    [0, 1],
    [1, 2],
    [2, 3],
    [2, 4],
  ]) {
    route(a, b, "#b6c7de", 5);
    if ($("overlay").checked) route(a, b, "#00856b", 9, "5 9");
  }
  for (let j = 1; j <= i; j++)
    route(
      hops[j - 1],
      hops[j],
      j === end() && j < 12 ? "#bf421a" : "#1a59d2",
      5,
    );
  points.forEach(([x, y], j) => {
    const g = add("g", {
        "data-i": j,
        transform: "translate(" + x + " " + y + ")",
      }),
      active = j === hops[i];
    add(
      "rect",
      {
        x: -55,
        y: -31,
        width: 110,
        height: 62,
        rx: 9,
        stroke: "#1752ad",
        fill: active ? "#1858c6" : "white",
        "stroke-width": 3,
      },
      g,
    );
    add(
      "text",
      { y: 8, fill: active ? "white" : "#143765", "text-anchor": "middle" },
      g,
    ).textContent = names[j];
  });
  if (i && !drag)
    add(
      "animateMotion",
      {
        path: line()([points[hops[i - 1]], points[hops[i]]]),
        dur: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "0.01s"
          : "0.47s",
        fill: "freeze",
      },
      add("circle", { r: 7, fill: "#ffbe47", stroke: "#222" }),
    );
  $("where").textContent =
    "Hop " + (i + 1) + " / " + (end() + 1) + " · " + names[hops[i]];
  const stage = index => index === end()
      ? [
          "HTTP response delivered",
          "Link down before the switch",
          "Gateway has no route",
          "No DNS reply. The web connection has not started.",
          "Web service timed out",
        ][+$("fault").value]
      : ["DNS lookup", "DNS reply", "Web request", "Web response"][
          Math.floor(index / 3)
        ];
  $("reason").textContent = stage(i);
  $("step").disabled = i === end();
  $("log").replaceChildren(
    ...hops.slice(0, i + 1).map((n, j) => {
      let b = document.createElement("button");
      const row = document.createElement("tr");
      b.textContent = String(j + 1);
      b.setAttribute("aria-label", "Hop " + (j + 1) + ", " + names[n] + ", " + stage(j));
      if (j === i) b.setAttribute("aria-current", "step");
      row.insertCell().append(b);
      row.insertCell().textContent = names[n];
      row.insertCell().textContent = stage(j);
      b.onclick = () => {
        stop();
        i = j;
        draw();
        $("log").querySelector("[aria-current]").focus();
      };
      return row;
    }),
  );
  if (i === end()) stop();
}
function step() {
  if (i < end()) i++;
  draw();
}
$("step").onclick = () => {
  stop();
  step();
};
$("run").onclick = () => {
  if (timer) return stop();
  if (i === end()) i = 0;
  timer = setInterval(step, 850);
  $("run").textContent = "Pause";
  step();
};
$("fault").onchange = () => {
  stop();
  i = 0;
  draw();
};
$("overlay").onchange = draw;
$("reset").onclick = () => {
  stop();
  i = 0;
  $("overlay").checked = false;
  $("restore").click();
};
svg.onpointerdown = (e) => {
  const g = e.target.closest("g");
  if (g) {
    stop();
    drag = points[+g.dataset.i];
    svg.setPointerCapture(e.pointerId);
  }
};
svg.onpointermove = (e) => {
  if (!drag) return;
  let p = new DOMPoint(e.clientX, e.clientY).matrixTransform(
    svg.getScreenCTM().inverse(),
  );
  drag[0] = Math.max(58, Math.min(742, p.x));
  drag[1] = Math.max(38, Math.min(342, p.y));
  draw();
};
svg.onlostpointercapture = () => (drag = null);
draw();

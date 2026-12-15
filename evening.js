"use strict";
const worldNames = {
  classic: "Classic",
  matrix: "Digital rain",
  aquarium: "ASCII aquarium",
  hacker: "Signal room",
  coffee: "Midnight café",
  winter: "Alpine winter",
  aurora: "Northern lights",
};
const tones = ["#ffac72", "#70ff97", "#5ae5ff", "#71f9b6", "#ffbb80", "#b3defe", "#95edd8"];
const sky = one("#skyline"),
  paintSky = sky.getContext("2d", { alpha: false });
const toolsSky = el("div");
toolsSky.id = "skyTools";
toolsSky.hidden = true;
const full = btn("Show scenery ↗", () => focusSky(true)),
  stopSky = btn("Pause", pauseSky),
  resetSky = btn("Reset", () => setWorld("classic"));
toolsSky.append(full, stopSky, resetSky);
one(".hero").after(toolsSky);
let world = "classic",
  frozen = false,
  skyTime = 0,
  skyId = 0,
  previousSky = 0;
function chooseWorld() {
  const grid = el("div");
  grid.className = "worldGrid";
  Object.entries(worldNames).forEach(([key, name], i) => {
    const b = btn(name, () => {
      panel.close();
      setWorld(key);
    });
    b.style.setProperty("--chip", tones[i]);
    b.setAttribute("aria-pressed", world === key);
    b.append(
      el(
        "small",
        [
          "Restore project artwork",
          "Falling green glyphs",
          "Shoals, bubbles and kelp",
          "Fictional instruments only",
          "Rain on the window",
          "Snowfall over a cabin",
          "Moving ribbons of light",
        ][i],
      ),
    );
    grid.append(b);
  });
  show(
    "Scenes",
    grid,
    el(
      "p",
      "Choose a background for the entire page. Use Show scenery to hide the interface and Esc to return.",
    ),
  );
}
function focusSky(on) {
  document.body.classList.toggle("immersive", on);
  one("#viewBar").hidden = !on;
  if (on) one("#backDesk").focus();
  else if (world !== "classic") full.focus({ preventScroll: true });
}
function pauseSky() {
  frozen = !frozen;
  stopSky.textContent = one("#stopSky").textContent = frozen ? "Play" : "Pause";
  scheduleSky();
}
function scheduleSky() {
  cancelAnimationFrame(skyId);
  previousSky = 0;
  if (world === "classic") return;
  drawWorld();
  if (!frozen && !document.hidden) skyId = requestAnimationFrame(frameSky);
}
function frameSky(ms) {
  if (world === "classic" || document.hidden || frozen) return;
  if (!previousSky || ms - previousSky > 56) {
    skyTime += previousSky ? Math.min(100, ms - previousSky) / 1000 : 0;
    previousSky = ms;
    drawWorld();
  }
  skyId = requestAnimationFrame(frameSky);
}
function fitSky() {
  if (world === "classic") return;
  const scale = Math.min(1, 1440 / innerWidth, 1050 / innerHeight);
  sky.width = Math.round(innerWidth * scale);
  sky.height = Math.round(innerHeight * scale);
  scheduleSky();
}
function setWorld(value) {
  world = value;
  frozen = reduced.matches || !animate;
  skyTime = 0;
  stopSky.textContent = one("#stopSky").textContent = frozen ? "Play" : "Pause";
  sky.hidden = toolsSky.hidden = value === "classic";
  if (value === "classic") {
    delete document.body.dataset.world;
    focusSky(false);
    cancelAnimationFrame(skyId);
    return;
  }
  full.textContent = worldNames[value] + " · Show scenery ↗";
  document.body.dataset.world = value;
  document.body.style.setProperty("--tone", tones[Object.keys(worldNames).indexOf(value)]);
  fitSky();
}
one("#worlds").onclick = chooseWorld;
one("#backDesk").onclick = () => focusSky(false);
one("#stopSky").onclick = pauseSky;
one("#cycleSky").onclick = () => {
  const order = Object.keys(worldNames).slice(1);
  setWorld(order[(order.indexOf(world) + 1) % order.length]);
};
addEventListener("resize", fitSky);
document.addEventListener("visibilitychange", scheduleSky);
document.addEventListener(
  "keydown",
  (e) => {
    if (document.body.classList.contains("immersive")) {
      if (e.key === "Escape") focusSky(false);
      if (!["Tab", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    }
  },
  true,
);
function drawWorld() {
  const g = paintSky,
    w = sky.width,
    h = sky.height,
    t = skyTime,
    pi = Math.PI * 2,
    sin = Math.sin,
    cos = Math.cos;
  const seed = (n) => {
    const z = sin(n * 143.22 + 24) * 36241;
    return z - Math.floor(z);
  };
  function rect(x, y, a, b, c) {
    g.fillStyle = c;
    g.fillRect(x, y, a, b);
  }
  function circle(x, y, r, c) {
    g.fillStyle = c;
    g.beginPath();
    g.arc(x, y, r, 0, pi);
    g.fill();
  }
  function poly(points, c) {
    g.beginPath();
    for (const [x, y] of points) g.lineTo(x, y);
    g.closePath();
    g.fillStyle = c;
    g.fill();
  }
  function text(x, y, s, c, size = 15) {
    g.font = "bold " + size + "px monospace";
    g.fillStyle = c;
    g.fillText(s, x, y);
  }
  function grad(...colors) {
    const v = g.createLinearGradient(0, 0, 0, h);
    colors.forEach((c, i) => v.addColorStop(i / (colors.length - 1), c));
    rect(0, 0, w, h, v);
  }
  function glow(x, y, r, c) {
    const v = g.createRadialGradient(x, y, 0, x, y, r);
    v.addColorStop(0, c);
    v.addColorStop(1, "transparent");
    circle(x, y, r, v);
  }
  function rings(x, y, r) {
    g.save();
    g.translate(x, y);
    g.strokeStyle = "#53ffb654";
    g.lineWidth = 1;
    for (let i = 1; i <= 5; i++) {
      g.beginPath();
      g.arc(0, 0, (r * i) / 5, 0, pi);
      g.stroke();
    }
    for (let i = 0; i < 12; i++) {
      g.rotate(pi / 12);
      rect(0, 0, r, 1, "#80ffd94a");
    }
    g.rotate(t * 1.3 + x);
    for (let i = 0; i < 42; i++) {
      rect(0, 0, r, 2, "rgba(54,255,171," + 0.7 / (1 + i * 0.3) + ")");
      g.rotate(-0.017);
    }
    g.restore();
    for (let i = 0; i < 14; i++)
      circle(
        x + r * (seed(i) - 0.5) * 1.32,
        y + r * (seed(i + 32) - 0.5) * 1.32,
        1.6 + sin(t * 2 + i),
        "#83ffd6",
      );
  }
  if (world === "matrix") {
    rect(0, 0, w, h, "#010d09");
    for (let i = 0; i < w / 17; i++) {
      const y = (seed(i) * 1700 + t * (50 + seed(i + 22) * 146)) % (h + 550);
      for (let j = 0; j < 30; j++) {
        const py = Math.floor(y / 18) * 18 - j * 18;
        if (py < 0 || py > h + 16) continue;
        const v = "010101ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789><{}";
        text(
          i * 17,
          py,
          v[Math.floor(seed(i * 331 + py + Math.floor(t * 2)) * v.length)],
          j === 0 ? "#dcffec" : "rgba(45,255,132," + Math.pow(1 - j / 30, 2) + ")",
          16,
        );
      }
    }
    return;
  }
  if (world === "aquarium") {
    grad("#062e46", "#052436", "#020d1e");
    for (let i = 0; i < 9; i++) {
      const x = w * seed(i) + sin(t * 0.4 + i) * 25;
      poly(
        [
          [x, 0],
          [x + 60, 0],
          [x - 125, h],
          [x - 280, h],
        ],
        "#67e4ff09",
      );
    }
    for (let i = 0; i < 64; i++) {
      const y = h - ((seed(i) * h + t * (10 + (i % 23))) % h);
      text(w * seed(i + 123) + 10 * sin(i + t), y, "o", "#77ddff77", 10 + (i % 5));
    }
    for (let i = 0; i < 17; i++) {
      let x = w * seed(i + 9);
      for (let k = 0; k < 4 + seed(i) * 10; k++)
        text(x + sin(t + i + k * 0.4) * k, h - k * 14, k % 2 ? "(/)" : "\\|/", "#2fbaa890");
    }
    for (let i = 0; i < Math.max(5, w / 105); i++) {
      const x = ((seed(i + 33) * (w + 190) + t * (14 + (i % 8) * 5)) % (w + 190)) - 95,
        y = h * (0.13 + seed(i + 70) * 0.65) + 9 * sin(t + i);
      const dir = i % 2;
      text(
        dir ? w - x : x,
        y,
        dir ? ["<°)))><", "<><", "<o))><"][i % 3] : ["><(((°>", "><>", "><((o>"][i % 3],
        ["#ffba79", "#9bfde8", "#80bde8"][i % 3],
        15 + (i % 5) * 2,
      );
    }
    return;
  }
  if (world === "hacker") {
    grad("#041612", "#020b0c");
    for (let x = 0; x < w; x += 32) rect(x, 0, 1, h, "#49eea615");
    for (let y = 0; y < h; y += 32) rect(0, y, w, 1, "#49eea615");
    const r = Math.min(w * 0.19, h * 0.29);
    rings(w * 0.75, h * 0.33, r);
    rings(w * 0.25, h * 0.74, r * 0.76);
    text(w * 0.055, h * 0.08, "SIMULATED  /  SIGNAL ROOM", "#a8ffda", 14);
    for (let i = 0; i < 12; i++)
      text(
        w * 0.055,
        h * 0.12 + i * 17,
        "SIM-" +
          String(i + 1).padStart(2, "0") +
          "  " +
          Array.from({ length: 11 }, (_, k) =>
            "•*#0X7".charAt(Math.floor(seed(k + Math.floor(t * 3) + i * 10) * 6)),
          ).join(""),
        i === Math.floor(t * 2) % 12 ? "#afffe6" : "#2f9f73",
        12,
      );
    for (let i = 0; i < 62; i++) {
      const y = h * 0.72 + sin(i * 0.32 + t * 3) * 14 + sin(i * 0.83 + t) * 9;
      rect(w * 0.54 + i * w * 0.006, y, 3, 3, "#55ecab");
      rect(w * 0.54 + i * w * 0.006, h * 0.89, 3, -seed(i + Math.floor(t * 3)) * h * 0.08, "#54f7a977");
    }
    rect(0, h * ((t / 8) % 1), w, 2, "#59f5b358");
    return;
  }
  const cafe = world === "coffee",
    winter = world === "winter";
  if (cafe) grad("#241831", "#a56554", "#24161e");
  else if (winter) grad("#0c1939", "#779fce", "#c1e2ef");
  else grad("#080e28", "#103449", "#247381");
  for (let i = 0; i < 110; i++)
    circle(w * seed(i), h * seed(i + 23) * 0.6, seed(i + 44) * 1.3, "#fffddbca");
  if (world === "aurora") {
    for (let x = 0; x < w; x += 3) {
      const y = h * (0.25 + 0.13 * sin(x * 0.009 + t * 0.35) + 0.05 * cos(x * 0.018 + t * 0.4));
      const v = g.createLinearGradient(0, y - h * 0.24, 0, y + h * 0.15);
      v.addColorStop(0, "transparent");
      v.addColorStop(0.72, "#71ffcb99");
      v.addColorStop(1, "transparent");
      rect(x, y - h * 0.24, 3, h * 0.39, v);
    }
  }
  const sunX = w * 0.76,
    sunY = h * 0.225;
  glow(sunX, sunY, h * 0.19, "#ffd79b88");
  circle(sunX, sunY, Math.min(h * 0.065, w * 0.088), "#fff1cd");
  if (cafe) {
    for (let i = 0; i < w / 43; i++) {
      const y = h * (0.35 + 0.3 * seed(i));
      rect(i * 43, y, 43, h, "#241a2b");
      for (let j = 0; j < 7; j++)
        for (let k = 0; k < 3; k++)
          if (seed(i * 100 + j * 3 + k) > 0.57)
            rect(i * 43 + 6 + 11 * k, y + 10 + j * 21, 5, 8, "#ffa75cac");
    }
    for (let i = 0; i < 110; i++) {
      const y = (seed(i) * h + t * (48 + (i % 7) * 19)) % h;
      rect(w * seed(i + 62), y, 1, 12, "#ffeccd4e");
    }
    for (let i = 0; i < 5; i++) rect((i * w) / 4, 0, 12, h, "#211520");
    rect(0, h * 0.76, w, h * 0.24, "#542e24");
    for (let i = 0; i < 20; i++)
      rect(w * seed(i), h * (0.76 + seed(i + 32) * 0.24), w * 0.3, 2, "#92533b66");
    const x = w * 0.675,
      y = h * 0.625,
      u = Math.min(w / 600, h / 490);
    g.save();
    g.translate(x, y);
    g.scale(u, u);
    glow(0, 10, 155, "#ffac456e");
    circle(36, 33, 23, "#ffdda7");
    circle(36, 33, 15, "#4c291d");
    rect(-42, 0, 83, 58, "#ffe7c2");
    rect(-35, 58, 69, 9, "#d59c69");
    rect(-38, 1, 75, 6, "#552a20");
    text(-22, 39, ">_", "#663b31", 26);
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 40; i++)
        rect(
          -24 + j * 21 + sin(t * 2 + i * 0.15 + j) * 5,
          -i * 2 - 7,
          4,
          3,
          "rgba(255,227,187," + (0.6 - i * 0.015) + ")",
        );
    g.restore();
    return;
  }
  for (let j = 0; j < 3; j++) {
    let pts = [[0, h]];
    for (let x = 0; x <= w + 5; x += 5)
      pts.push([x, h * (0.51 + j * 0.12 + 0.085 * sin(x * 0.011 + j) + 0.024 * cos(x * 0.031 + j))]);
    poly([...pts, [w, h]], ["#375277", "#213657", "#101f37"][j]);
  }
  for (let j = 0; j < 56; j++) {
    const x = seed(j) * w,
      y = h * (0.72 + seed(j + 60) * 0.15),
      a = h * (0.05 + seed(j + 91) * 0.17);
    for (let k = 0; k < 3; k++)
      poly(
        [
          [x - a * 0.27, y - k * a * 0.2],
          [x, y - a * 0.6 - k * a * 0.2],
          [x + a * 0.27, y - k * a * 0.2],
        ],
        "#081829",
      );
  }
  if (winter) {
    rect(0, h * 0.83, w, h * 0.17, "#9dbedd");
    const x = w * 0.7,
      y = h * 0.73,
      u = Math.min(w / 600, h / 500);
    g.save();
    g.translate(x, y);
    g.scale(u, u);
    rect(-59, -26, 118, 79, "#512f35");
    poly(
      [
        [-80, -22],
        [0, -85],
        [80, -22],
      ],
      "#dceeff",
    );
    rect(-39, -10, 34, 29, "#ffce7a");
    rect(17, -10, 21, 63, "#281e29");
    glow(-25, 3, 83, "#ffc363ac");
    g.restore();
    for (let i = 0; i < 230; i++)
      circle(
        (seed(i) * w + sin(t * 0.6 + i) * 16 + w) % w,
        (seed(i + 299) * h + t * (12 + (i % 35))) % h,
        0.6 + seed(i + 8) * 2.5,
        "#fcffffdf",
      );
  }
}

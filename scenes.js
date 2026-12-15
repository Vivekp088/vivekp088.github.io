// Draw at low resolution so the illustration stays crisp on high-density displays.
const backgrounds = new Map();
function paint(canvas, kind, color) {
  const c = canvas.getContext("2d");
  if (!c) return;
  const phase = performance.now() / 1000;
  const hour = new Date().getHours();
  const evening = hour < 6 || hour >= 20;
  let seed = 768;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  function box(x, y, w, h, t) {
    c.fillStyle = t;
    c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  function line(x, y, u, v, t) {
    const n = Math.max(Math.abs(x - u), Math.abs(y - v), 1);
    for (let i = 0; i <= n; i++) box(x + ((u - x) * i) / n, y + ((v - y) * i) / n, 1, 1, t);
  }
  function disk(x, y, r, t) {
    for (let i = -r; i <= r; i++) {
      let w = Math.round(Math.sqrt(r * r - i * i));
      box(x - w, y + i, 2 * w + 1, 1, t);
    }
  }
  const night = "#0b0e18",
    white = "#ffecc9";
  const home = kind === "home";
  const key = kind + color + hour;
  const cached = backgrounds.get(key);
  if (cached) {
    c.drawImage(cached.layer, 0, 0);
    seed = cached.seed;
  } else {
    const sky = c.createLinearGradient(0, 0, 0, 178);
    [
      night,
      home ? "#292241" : color + "40",
      home ? (evening ? "#385785" : hour < 15 ? "#387b99" : "#a54b67") : color + "ad",
      home ? (evening ? "#8075ad" : hour < 15 ? "#ffdb94" : "#ff995c") : color,
      night,
    ].forEach((s, i) => sky.addColorStop(i * 0.25, s));
    box(0, 0, 420, 200, night);
    box(0, 0, 420, 200, sky);
    for (let j = 0; j < 120; j++) {
      const x = random() * 420,
        y = random() * 92;
      box(x, y, 1, 1, "#ffffff85");
      if (j % 18 === 2) {
        box(x - 1, y, 3, 1, white);
        box(x, y - 1, 1, 3, white);
      }
    }
    const sun = c.createLinearGradient(0, 42, 0, 120);
    sun.addColorStop(0, white);
    sun.addColorStop(1, color);
    disk(270, 87, 43, sun);
    for (let i = 0; i < 76; i++)
      box(
        random() * 420,
        62 + random() * 63,
        random() * 54,
        random() * 2,
        home ? "#ef839344" : color + "44",
      );
    function hill(points, shade, trees) {
      let rough = 0;
      for (let x = 0; x < 420; x++) {
        let j = 0;
        while (points[j + 1][0] < x) j++;
        const [a, b] = points[j],
          [d, e] = points[j + 1];
        rough = 0.89 * rough + (random() - 0.5) * 3;
        const y = b + ((e - b) * (x - a)) / (d - a) + rough;
        box(x, y, 1, 200 - y, shade);
        if (trees && random() < 0.35) {
          const h = 3 + random() * trees;
          for (let k = 0; k < h; k++) {
            let w = Math.floor(((k % 5) + k * 0.7) * 0.27);
            box(x - w, y - h + k + 1, 2 * w + 1, 2, shade);
          }
        }
      }
    }
    hill(
      [
        [0, 80],
        [105, 130],
        [180, 77],
        [216, 106],
        [244, 92],
        [280, 117],
        [340, 82],
        [420, 106],
      ],
      home ? "#74405e" : "#33283e",
      0,
    );
    hill(
      [
        [0, 112],
        [148, 81],
        [248, 144],
        [270, 119],
        [292, 124],
        [365, 88],
        [420, 95],
      ],
      home ? "#482e52" : "#202438",
      0,
    );
    hill(
      [
        [0, 150],
        [165, 110],
        [264, 164],
        [420, 106],
      ],
      "#201d34",
      7,
    );
    hill(
      [
        [0, 180],
        [177, 129],
        [233, 160],
        [278, 164],
        [335, 136],
        [420, 157],
      ],
      "#111323",
      9,
    );
    if (home) {
      // Relay station, antenna, cable and cabin
      const ink = "#10111e";
      line(323, 32, 308, 147, ink);
      line(323, 32, 338, 147, ink);
      for (let i = 0; i < 8; i++) {
        const y = 42 + i * 12,
          w = i * 1.55 + 1;
        line(323 - w, y, 323 + w, y, ink);
        line(323 - w, y, 325 + w, y + 12, ink);
        line(323 + w, y, 321 - w, y + 12, ink);
      }
      box(322, 19, 2, 81, ink);
      box(316, 50, 14, 2, ink);
      box(319, 34, 8, 1, ink);
      box(322, 18, 2, 2, "#ff7650");

      box(323, 18, 1, 1, white);
      for (let x = 0; x < 100; x++) box(323 + x, 61 + 1.32 * x - 0.008 * x * x, 1, 2, ink);
      box(336, 123, 37, 18, ink);
      for (let j = 0; j < 8; j++) box(337 + j, 122 - j, 37 - j * 2, 1, ink);
      for (let j = 0; j < 5; j++) box(340 + j * 6, 127, 4, 5, j === 2 ? "#ae5c48" : white);
      hill(
        [
          [0, 130],
          [120, 177],
          [190, 150],
          [264, 199],
          [343, 165],
          [420, 150],
        ],
        night,
        26,
      );
    } else {
      box(0, 139, 420, 61, night);
      for (let x = 0; x < 420; x += 14) line(x, 140, 310 + (x - 310) * 2, 199, color + "38");
      for (let j = 1; j <= 7; j++) box(0, 139 + j * j, 420, 1, color + "33");
    }
    const layer = document.createElement("canvas");
    layer.width = 420;
    layer.height = 200;
    layer.getContext("2d").drawImage(canvas, 0, 0);
    if (backgrounds.size >= 16) backgrounds.delete(backgrounds.keys().next().value);
    backgrounds.set(key, { layer, seed });
  }
  if (home) {
    disk(323, 18, Math.round(1.8 + Math.sin(phase * 2)), "#ffad7066");
    return;
  }
  if (kind === "race") {
    for (let i = 0; i < 32; i++)
      box(
        65 + ((random() * 160 + 160 - ((phase * 60) % 160)) % 160),
        87 + random() * 75,
        random() * 96,
        1,
        color,
      );
    box(132, 157, 277, 3, color);
    // Front wing, rear wing, sidepod, cockpit and slicks
    box(169, 118, 210, 26, night);
    box(157, 140, 232, 9, night);
    box(166, 93, 10, 46, color);
    box(156, 92, 38, 7, color);
    box(160, 92, 34, 2, white);
    box(197, 108, 75, 19, color);
    box(240, 91, 16, 29, color);
    for (let i = 0; i < 23; i++) box(240 - i * 2, 91 + i, i * 2, 1, color);
    box(279, 98, 18, 17, "#101321");
    box(282, 97, 13, 5, white);
    box(290, 104, 7, 3, "#dfbd56");
    box(267, 94, 39, 3, night);
    line(306, 95, 314, 115, night);
    for (let i = 0; i < 24; i++) box(212, 113 + i, 100 + i * 3, 1, i < 3 ? white : color);
    box(362, 132, 33, 12, color);
    box(370, 132, 25, 2, white);
    box(234, 128, 54, 5, night);
    box(261, 117, 12, 7, white);
    for (const [x, r] of [
      [202, 27],
      [333, 24],
    ]) {
      disk(x, 154 - r, r, night);
      disk(x, 154 - r, r - 4, color);
      disk(x, 154 - r, r - 6, "#151824");
      disk(x, 154 - r, 10, "#353744");
      disk(x, 154 - r, 7, night);
      disk(x, 154 - r, 3, white);
      disk(x + Math.sin(phase * 5) * 8, 154 - r + Math.cos(phase * 5) * 8, 1, white);
    }
    for (let x = 0; x < 40; x++)
      for (let y = 0; y < 3; y++)
        if ((x + y) % 2 === 0) box(6 * x + 178, 170 + y * 6, 6, 6, "#ffffff60");
    return;
  }
  function node(x, y) {
    disk(x, y, 7, night);
    disk(x, y, 4, color);
    disk(x, y, 2, white);
  }
  if (["desk", "inventory", "assurance"].includes(kind)) {
    for (let i = 0; i < 3; i++) {
      const y = 50 + i * 34;
      box(210, y, 137, 30, night);
      box(218, y + 6, 16, 17, color);
      for (let k = 0; k < 3; k++)
        box(241, y + 7 + k * 6, 45 + ((k + i) % 3) * 12, 2, k === 0 ? white : color);
      disk(331, y + 14, 4, Math.floor(phase) % 3 === i ? white : color);
    }
    if (kind === "inventory")
      for (let i = 0; i < 5; i++) {
        box(193 + i * 33, 128, 30, 24, "#ab7143");
        box(204 + i * 33, 128, 6, 13, white);
      }
    if (kind === "assurance") {
      disk(314, 121, 30, night);
      disk(314, 121, 25, color);
      for (let j = 0; j < 5; j++) {
        line(300, 120 + j, 310, 129 + j, night);
        line(310, 129 + j, 329, 107 + j, night);
      }
    }
  } else if (kind === "samples") {
    for (let i = 0; i < 3; i++) {
      const x = 225 + i * 46,
        y = 65 + i * 12;
      box(x - 4, y - 8, 38, 8, night);
      box(x, y, 30, 70, night);
      disk(x + 15, y + 69, 14, night);
      box(x + 4, y + 22, 22, 48, color);
      disk(x + 15, y + 69, 10, color);
      box(x + 9, y + 3, 3, 54, white);
      for (let j = 0; j < 4; j++) box(x + 19, y + 8 + 12 * j, 8, 2, white);
    }
  } else if (kind === "onboarding") {
    box(214, 43, 132, 116, night);
    box(219, 48, 122, 106, color);
    box(251, 37, 58, 18, night);
    for (let j = 0; j < 3; j++) {
      const y = 68 + j * 29;
      box(234, y, 19, 19, night);
      box(264, y + 6, 62 - j * 6, 6, night);
      if (j < 2) {
        line(237, y + 9, 243, y + 14, white);
        line(243, y + 14, 250, y + 3, white);
      }
    }
  } else if (kind === "monitor") {
    for (let j = 0; j < 3; j++) {
      const y = 57 + j * 33;
      box(212, y, 133, 30, night);
      box(216, y + 4, 125, 22, color);
      box(218, y + 6, 121, 18, night);
      for (let i = 0; i < 10; i++) box(226 + i * 7, y + 11, 4, 8, color);
      disk(324, y + 15, 4, Math.floor(phase) % 3 === j ? "#ffae62" : white);
    }
  } else if (kind === "consent") {
    disk(277, 100, 59, night);
    disk(277, 100, 54, color);
    for (const [x, y] of [
      [250, 80],
      [274, 59],
      [265, 121],
      [308, 107],
      [299, 135],
      [236, 105],
      [282, 92],
    ])
      disk(x, y, 6, night);
    for (const [x, y, r] of [
      [326, 64, 23],
      [300, 49, 14],
      [330, 87, 12],
    ])
      disk(x, y, r, night);
    disk(332, 37, 5, color);
    disk(352, 61, 4, color);
  } else if (kind === "network") {
    for (const [x, y] of [
      [197, 62],
      [331, 42],
      [363, 128],
      [246, 158],
      [202, 124],
    ]) {
      line(280, 96, x, y, night);
      line(280, 98, x, y, color);
      node(x, y);
      const t = (phase * 0.36 + x) % 1;
      disk(280 + (x - 280) * t, 98 + (y - 98) * t, 2, white);
    }
    disk(280, 96, 21, night);
    node(280, 96);
  } else if (kind === "bi") {
    [40, 72, 54, 95, 78, 112].forEach((h, i) => {
      box(193 + i * 30, 151 - h, 22, h, night);
      box(196 + i * 30, 155 - h, 17, h - 4, color);
      box(196 + i * 30, 155 - h, 17, 3, white);
    });
  } else if (kind === "reliability") {
    const data = [118, 118, 107, 123, 58, 144, 94, 118, 118, 118, 87, 119, 119];
    data.slice(1).forEach((v, i) => {
      for (let k = 0; k < 6; k++)
        line(164 + i * 19, data[i] + k, 183 + i * 19, v + k, k === 2 ? white : night);
    });
  } else if (kind === "soc") {
    for (let r = 64; r > 0; r -= 15) {
      disk(277, 98, r, night);
      disk(277, 98, r - 2, "#184144");
    }
    line(277, 98, 277 + Math.cos(phase) * 61, 98 + Math.sin(phase) * 61, white);
    line(214, 98, 340, 98, color);
    line(277, 35, 277, 161, color);
    node(306, 81);
    node(255, 130);
  } else {
    box(214, 62, 129, 84, night);
    box(217, 65, 123, 78, color);
    box(220, 68, 117, 72, night);
    if (kind === "rutgers") {
      line(218, 68, 278, 110, white);
      line(278, 110, 338, 68, white);
      node(278, 110);
    }
    if (kind === "access") {
      disk(257, 103, 21, color);
      disk(257, 103, 12, night);
      box(274, 99, 47, 8, color);
      box(312, 105, 9, 11, color);
      box(302, 105, 6, 6, color);
    }
    if (kind === "tools") {
      for (let i = 0; i < 4; i++) {
        line(238, 85 + i, 258, 102 + i, white);
        line(258, 102 + i, 238, 119 + i, white);
      }
      box(269, 120, 40, 4, color);
    }
  }
}

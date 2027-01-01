"use strict";
export function launchGame(cmd) {
  if (cmd === "racegame") {
    arcade(cmd);
    return;
  }
  const mode = cmd === "golf" ? "golf" : ["formula", "grandprix"].includes(cmd) ? "grandprix" : "pong";
  const c = el("canvas"),
    g = c.getContext("2d"),
    status = el("p"),
    controls = el("div"),
    keys = new Set();
  c.width = 960;
  c.height = 540;
  c.setAttribute("aria-label", gamesList[mode][0]);
  controls.className = "chips";
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)),
    pi = Math.PI;
  const box = (x, y, w, h, color) => {
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  };
  const disk = (x, y, r, col) => {
    g.fillStyle = col;
    g.beginPath();
    g.arc(x, y, r, 0, 2 * pi);
    g.fill();
  };
  const caption = (txt, x, y, size = 24, col = "white") => {
    g.fillStyle = col;
    g.font = "bold " + size + "px monospace";
    g.fillText(txt, x, y);
  };
  let paused = true,
    ended = false,
    frame,
    last = 0,
    x,
    y,
    vx,
    vy,
    cpu,
    paddle,
    score,
    opponent,
    aim,
    power,
    hole,
    strokes,
    total,
    dist,
    speed,
    offset,
    rivals,
    time,
    finish;
  const toggle = btn("Play", () => {
    if (ended) reset();
    paused = !paused;
    toggle.textContent = paused ? "Play" : "Pause";
    last = 0;
    cancelAnimationFrame(frame);
    if (!paused) frame = requestAnimationFrame(loop);
  });
  function end(message) {
    paused = ended = true;
    toggle.textContent = "Restart";
    status.textContent = message;
  }
  function serve(side) {
    x = 480;
    y = 270;
    vx = side * 355;
    vy = (Math.random() - 0.5) * 350;
  }
  const greens = [
    [120, 375, 810, 145, 430, 80, 46, 215],
    [112, 135, 841, 395, 455, 224, 50, 280],
    [110, 400, 830, 123, 308, 174, 394, 45],
  ];
  function place() {
    [x, y] = greens[hole];
    vx = vy = 0;
    aim = 0;
    power = 65;
    strokes = 0;
  }
  function reset() {
    ended = false;
    paddle = cpu = 270;
    score = opponent = 0;
    hole = total = 0;
    dist = offset = time = 0;
    speed = 0;
    rivals = [0.013, 0.025];
    finish = [];
    if (mode === "pong") serve(-1);
    else if (mode === "golf") place();
  }
  function drawPong(dt) {
    status.textContent = "You play on the left. Use ↑ ↓ or drag on the table. First to 7 wins.";
    const dir = +keys.has("ArrowDown") - keys.has("ArrowUp");
    paddle = clamp(paddle + dir * 525 * dt, 84, 456);
    cpu = clamp(cpu + clamp(y + 38 * Math.sin(x * 0.013) - cpu, -310 * dt, 310 * dt), 84, 456);
    x += vx * dt;
    y += vy * dt;
    if (y < 34 || y > 506) {
      vy *= -1;
      y = clamp(y, 34, 506);
    }
    if (
      (x <= 69 && x >= 40 && vx < 0 && Math.abs(y - paddle) < 64) ||
      (x >= 891 && x <= 920 && vx > 0 && Math.abs(y - cpu) < 64)
    ) {
      vy = 6 * (y - (vx < 0 ? paddle : cpu));
      vx = -Math.sign(vx) * Math.min(Math.abs(vx) * 1.07, 850);
    }
    if (x < 0) {
      opponent++;
      serve(1);
    } else if (x > 960) {
      score++;
      serve(-1);
    }
    box(0, 0, 960, 540, "#0b2634");
    box(25, 22, 910, 496, "#126866");
    box(25, 267, 910, 4, "#9ed4ba");
    for (let n = 22; n < 514; n += 17) box(478, n, 5, 9, "#edffe9");
    box(44, paddle - 55, 16, 110, "#ffb085");
    box(900, cpu - 55, 16, 110, "#8cf4ff");
    caption("YOU  " + score, 287, 81, 33, "#ffcfa8");
    caption(opponent + "  CPU", 564, 81, 33, "#c0fbff");
    disk(x + 4, y + 7, 11, "#002e33");
    disk(x, y, 10, "#fff7db");
    if (score === 7 || opponent === 7)
      end((score > opponent ? "You won" : "CPU won") + " · " + score + " – " + opponent);
  }
  function putt() {
    if (ended || Math.hypot(vx, vy) > 0) return;
    if (paused) toggle.click();
    vx = Math.cos(aim) * power * 5;
    vy = Math.sin(aim) * power * 5;
    strokes++;
    total++;
  }
  function drawGolf(dt) {
    const [, , gx, gy, wx, wy, ww, wh] = greens[hole];
    if (vx || vy) {
      const v = Math.hypot(vx, vy),
        sand = Math.hypot((x - 665) / 98, (y - 316) / 55) < 1;
      const factor = Math.max(0, 1 - ((sand ? 500 : 132) * dt) / v);
      const ox = x;
      x += vx * dt;
      y += vy * dt;
      vx *= factor;
      vy *= factor;
      if (x < 42 || x > 918) {
        x = clamp(x, 42, 918);
        vx *= -0.8;
      }
      if (y < 82 || y > 498) {
        y = clamp(y, 82, 498);
        vy *= -0.8;
      }
      if (x > wx - 9 && x < wx + ww + 9 && y > wy - 9 && y < wy + wh + 9) {
        if (ox <= wx - 9 || ox >= wx + ww + 9) {
          x = ox;
          vx *= -0.8;
        } else {
          y = vy > 0 ? wy - 9 : wy + wh + 9;
          vy *= -0.8;
        }
      }
      if (Math.hypot(x - gx, y - gy) < 17 && v < 285) {
        if (hole === 2) {
          end("Course complete · " + total + " strokes");
          x = gx;
          y = gy;
          vx = vy = 0;
        } else {
          hole++;
          place();
          drawGolf(0);
          return;
        }
      }
    } else {
      aim += dt * 1.7 * (+keys.has("ArrowRight") - keys.has("ArrowLeft"));
      power = clamp(power + dt * 50 * (+keys.has("ArrowUp") - keys.has("ArrowDown")), 8, 100);
    }
    box(0, 0, 960, 540, "#102b2c");
    box(30, 70, 900, 440, "#31835f");
    for (let i = 0; i < 9; i++) box(30 + 100 * i, 70, 50, 440, "#69b87935");
    box(wx, wy, ww, wh, "#202e36");
    box(wx, wy, ww, 6, "#a6ccbc");
    g.fillStyle = "#dfbd7c";
    g.beginPath();
    g.ellipse(665, 316, 98, 55, 0, 0, pi * 2);
    g.fill();
    disk(gx, gy, 17, "#092426");
    box(gx, gy - 70, 3, 68, "white");
    box(gx + 3, gy - 70, 36, 21, "#ff774b");
    for (let i = 1; i <= 9; i++)
      if (!vx && !vy)
        disk(x + i * power * 0.19 * Math.cos(aim), y + i * power * 0.19 * Math.sin(aim), 3, "#f8fcd1");
    disk(x, y, 9, "white");
    caption(
      "HOLE " + (hole + 1) + "/3    STROKES " + total + "    POWER " + Math.round(power) + "%",
      40,
      46,
    );
    if (!ended)
      status.textContent =
        "Tap the green to aim and set power, then Putt. Arrow keys adjust angle and power. Sand slows the ball.";
  }
  function car(a, b, scale, color) {
    g.save();
    g.translate(a, b);
    g.scale(scale, scale);
    for (const j of [-1, 1]) {
      box(j * 32 - 9, -29, 18, 32, "#111621");
      box(j * 33 - 10, 15, 20, 34, "#111621");
    }
    box(-37, -43, 74, 10, color);
    box(-12, -40, 24, 66, color);
    box(-23, -5, 46, 42, color);
    disk(0, -3, 12, "#061524");
    disk(0, 0, 7, "#e7f9fd");
    box(-42, 32, 84, 13, color);
    box(-37, 35, 74, 4, "#171f2d");
    g.restore();
  }
  function circuit(dt) {
    time += dt;
    const bend = Math.sin(dist * pi * 6) * 0.95 + 0.4 * Math.sin(dist * pi * 14);
    const steer = +keys.has("ArrowRight") - keys.has("ArrowLeft");
    const brake = keys.has("ArrowDown");
    speed = clamp(speed + (brake ? -135 : keys.has("ArrowUp") ? 66 : 34) * dt, 0, 248);
    offset += dt * (steer * 1.65 - (bend * speed * speed) / 43000);
    if (Math.abs(offset) > 0.94) speed = Math.max(0, speed - dt * 150);
    offset = clamp(offset, -1.22, 1.22);
    dist += (speed * dt) / 4000;
    rivals = rivals.map((r, i) => r + ((163 + 21 * i + 18 * Math.sin(time + i)) * dt) / 4000);
    box(0, 0, 960, 540, "#7cb7d5");
    disk(734, 66, 40, "#ffe4a1");
    for (let i = 0; i < 100; i++) box(i * 10, 120 + 24 * Math.sin(i * 0.18), 10, 75, "#244d48");
    const center = (u) => 480 + 240 * bend * (1 - u) ** 2;
    for (let v = 0; v < 390; v += 3) {
      const u = v / 390,
        a = center(u),
        width = 48 + 406 * u,
        alt = Math.floor(16 / (u + 0.12) + dist * 240) % 2;
      box(0, 150 + v, 960, 3, alt ? "#437453" : "#467c54");
      box(a - width - 24 * u, 150 + v, width * 2 + 48 * u, 3, alt ? "#faf6eb" : "#df5140");
      box(a - width, 150 + v, width * 2, 3, "#373a42");
      if (alt) box(a - 3 * u, 150 + v, 6 * u, 3, "#d8d6bd");
    }
    for (let i = 0; i < 2; i++) {
      const ahead = rivals[i] - dist,
        u = 0.75 - ahead * 7;
      if (u > 0.02 && u < 1)
        car(center(u) + (i ? 1 : -1) * 150 * u, 150 + 390 * u, u, i ? "#53e2ea" : "#ffbf36");
    }
    car(480 + offset * 344, 442, 1, "#ff513f");
    const pos = 1 + rivals.filter((x) => x > dist).length;
    box(18, 15, 617, 47, "#0c101eeb");
    caption(
      "LAP " +
        Math.min(3, 1 + Math.floor(dist)) +
        "/3    P" +
        pos +
        "    " +
        Math.round(speed) +
        " km/h    " +
        time.toFixed(1) +
        " s",
      35,
      47,
    );
    box(0, 533, 960 * (dist % 1), 7, "#fff095");
    status.textContent =
      "Auto throttle · ← → steer · ↑ boost · ↓ brake. Stay between the curbs. Rivals are time ghosts.";
    if (dist >= 3) end("Finish · P" + pos + " of 3 · " + time.toFixed(2) + " seconds");
  }
  const draw = mode === "pong" ? drawPong : mode === "golf" ? drawGolf : circuit;
  function loop(ms) {
    if (paused) return;
    let elapsed = last ? Math.min(0.065, (ms - last) / 1000) : 0.001;
    last = ms;
    while (elapsed > 0 && !ended) {
      const dt = Math.min(elapsed, 0.012);
      draw(dt);
      elapsed -= dt;
    }
    if (!paused) frame = requestAnimationFrame(loop);
  }
  const key = (e) => {
    if (["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown"].includes(e.key)) {
      e.preventDefault();
      if (e.type === "keyup") keys.delete(e.key);
      else keys.add(e.key);
    }
    if (e.code === "Space" && e.type === "keydown" && !e.repeat) {
      e.preventDefault();
      if (mode === "golf" && !ended) putt();
      else toggle.click();
    }
  };
  const blur = () => {
    keys.clear();
    if (!paused) toggle.click();
  };
  const aimAt = (e) => {
    const r = c.getBoundingClientRect(),
      a = ((e.clientX - r.left) * 960) / r.width,
      b = ((e.clientY - r.top) * 540) / r.height;
    if (mode === "pong") paddle = clamp(b, 84, 456);
    if (mode === "golf" && !vx && !vy) {
      aim = Math.atan2(b - y, a - x);
      power = clamp(Math.sqrt(Math.hypot(a - x, b - y) * 264) / 5, 8, 100);
    }
    if (paused && !ended) draw(0);
  };
  c.onpointerdown = (e) => {
    c.setPointerCapture(e.pointerId);
    aimAt(e);
  };
  c.onpointermove = (e) => {
    if (e.buttons) aimAt(e);
  };
  for (const [name, symbol] of [
    ["Left", "←"],
    ["Right", "→"],
    ["Up", "↑"],
    ["Down", "↓"],
  ]) {
    if (mode === "pong" && ["Left", "Right"].includes(name)) continue;
    const k = "Arrow" + name,
      b = btn(symbol, () => {});
    b.setAttribute("aria-label", name);
    b.onpointerdown = (e) => {
      b.setPointerCapture(e.pointerId);
      keys.add(k);
      if (paused && !ended) toggle.click();
    };
    b.onlostpointercapture = b.onpointerup = b.onpointercancel = () => keys.delete(k);
    controls.append(b);
  }
  if (mode === "golf") controls.append(btn("Putt", putt));
  controls.append(btn("Arcade", chooseGame), toggle);
  show(gamesList[mode][0], c, status, controls);
  reset();
  draw(0);
  addEventListener("blur", blur);
  document.addEventListener("keydown", key);
  document.addEventListener("keyup", key);
  release = () => {
    cancelAnimationFrame(frame);
    removeEventListener("blur", blur);
    document.removeEventListener("keydown", key);
    document.removeEventListener("keyup", key);
  };
}

function arcade(kind) {
  const rain = kind === "matrix",
    c = el("canvas"),
    ctx = c.getContext("2d"),
    status = el("p"),
    keys = el("div");
  keys.className = "chips";
  c.width = 320;
  c.height = 180;
  c.setAttribute("aria-label", rain ? "Green falling characters" : "Three lane night race");
  let lane = 1,
    other = 0,
    y = -20,
    score = 0,
    paused = true,
    over = false,
    last = 0,
    frame,
    elapsed = 0;
  const drops = Array.from({ length: 40 }, () => Math.random() * 160);
  const move = (d) => {
    lane = Math.max(0, Math.min(2, lane + d));
    if (paused && !rain) drawGame();
  };
  const toggle = btn("Play", () => {
    if (over) {
      score = 0;
      y = -20;
      other = 0;
      over = false;
      lane = 1;
    }
    paused = !paused;
    toggle.textContent = paused ? "Play" : "Pause";
    last = 0;
    if (!paused) frame = requestAnimationFrame(step);
    else cancelAnimationFrame(frame);
  });
  if (!rain)
    keys.append(
      btn("← Left", () => move(-1)),
      btn("Right →", () => move(1)),
    );
  keys.append(toggle);
  function rect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }
  function car(n, h, color) {
    const x = 104 + n * 56;
    rect(x - 10, h + 4, 20, 19, "#06090c");
    rect(x - 7, h, 14, 26, color);
    rect(x - 5, h + 6, 10, 8, "#111829");
    rect(x - 9, h + 21, 18, 3, "#ffe9af");
  }
  function drawGame() {
    rect(0, 0, 320, 180, "#101223");
    rect(75, 0, 170, 180, "#272b40");
    for (let i = -1; i < 10; i++) {
      const h = i * 20 + (y % 20);
      for (const x of [132, 188]) rect(x, h, 2, 10, "#9494b9");
      for (const x of [70, 245]) rect(x, h, 5, 14, "#ff925e");
    }
    car(lane, 143, "#67f4f6");
    car(other, y, "#fc7057");
    status.textContent =
      (over ? "Run over · " : "") + "Passed " + score + " · Steer with ← and → or tap the buttons.";
  }
  function paintRain() {
    rect(0, 0, 320, 180, "#01090533");
    ctx.font = "9px monospace";
    drops.forEach((h, i) => {
      ctx.fillStyle = i % 4 ? "#33ed87" : "#b1ffcd";
      ctx.fillText(Math.random().toString(16)[2], i * 8, h);
      drops[i] = h > 190 ? 0 : h + 7;
    });
  }
  function step(t) {
    if (paused) return;
    const dt = last ? Math.min(45, t - last) : 0;
    last = t;
    if (rain) {
      elapsed += dt;
      if (elapsed > 75) {
        paintRain();
        elapsed = 0;
      }
    } else {
      y += dt * Math.min(0.32, 0.095 + score * 0.009);
      if (y > 117 && y < 169 && lane === other) {
        over = true;
        paused = true;
        toggle.textContent = "Restart";
      }
      if (y > 180) {
        score++;
        other = Math.floor(Math.random() * 3);
        y = -30;
      }
      drawGame();
    }
    if (!paused) frame = requestAnimationFrame(step);
  }
  const control = (e) => {
    if (!rain && ["ArrowLeft", "ArrowRight"].includes(e.key)) {
      e.preventDefault();
      move(e.key === "ArrowLeft" ? -1 : 1);
    }
  };
  show(rain ? "Digital rain" : "Night shift", c, status, keys);
  document.addEventListener("keydown", control);
  release = () => {
    paused = true;
    cancelAnimationFrame(frame);
    document.removeEventListener("keydown", control);
  };
  if (rain) {
    for (let i = 0; i < 10; i++) paintRain();
    if (!reduced.matches && animate) toggle.click();
  } else drawGame();
}

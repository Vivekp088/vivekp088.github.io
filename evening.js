"use strict";
const worldNames = {
  classic: "Classic",
  paddock: "F1 · Sunset straight",
  summit: "Summit observatory",
  matrix: "Digital rain",
  aquarium: "ASCII aquarium",
  hacker: "Signal room",
  coffee: "Midnight café",
  winter: "Alpine winter",
  aurora: "Northern lights",
  city:"Night city", watchfloor:"SOC · Night watch", depot:"Warehouse", backbone:"Network exchange", bench:"The lab", campus:"Rutgers", links:"Back nine", mara:"Maasai Mara", rail:"Twilight express", orbit:"Low Earth orbit",
};
const tones = ["#ffac72", "#ff8276", "#d2c5ff", "#70ff97", "#5ae5ff", "#71f9b6", "#ffbb80", "#b3defe", "#95edd8","#ffb29b","#7bddfe","#fec484","#9bfed2","#81edfc","#ff9999","#9ae49d","#fdc879","#ffba95","#95e7ff"];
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
           "Back to familiar ground.",
          "One last lap before dark.",
          "Stay up for a shooting star.",
          "Let the world scroll by.",
          "Take five below the surface.",
          "Send a pulse into the dark.",
          "A window seat on a rainy night.",
          "Come in from the cold.",
          "Look up. You caught them.",
          "The city’s still awake.",
          "Something just lit up.",
          "Beat the last truck out.",
          "Follow a signal home.",
          "One more check before release.",
          "Back on the banks.",
          "Nine holes before sundown.",
          "First light. Camera ready.",
          "Last train through the mountains.",
          "A quiet pass above Earth.",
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
      "Show scenery for a full view. Esc brings you back.",
    ),
  );
}
let pulses = 0;
function pulse() {
  pulses++;
  advance.textContent = "Pulse " + (pulses % 100);
  drawWorld();
}
const advance = btn("Pulse", pulse);
advance.id = "pulse";
advance.hidden = true;
one("#viewBar").append(advance);
function focusSky(on) {
  document.body.classList.toggle("immersive", on);
  one("#viewBar").hidden = !on;
  placeScene();
  if (on) one("#backDesk").focus();
  else if (world !== "classic") {
    const back = shell.classList.contains("os") ? (one("#osView").offsetWidth ? one("#osView") : one("#osHome")) : full;
    back.focus({ preventScroll: true });
  }
}
function pauseSky() {
  frozen = !frozen;
  window.syncDesktopScene?.();
  stopSky.textContent = one("#stopSky").textContent = frozen ? "Play" : "Pause";
  scheduleSky();
}
let skyInView = true;
new IntersectionObserver(([entry]) => {
  skyInView = entry.isIntersecting;
  scheduleSky();
}).observe(sky);
function scheduleSky() {
  cancelAnimationFrame(skyId);
  previousSky = 0;
  if (world === "classic" || !sky.clientWidth) return;
  drawWorld();
  if (skyInView && !frozen && !document.hidden) skyId = requestAnimationFrame(frameSky);
}
function frameSky(ms) {
  if (world === "classic" || document.hidden || frozen) return;
  if (typeof movingSurfaces!=="undefined" && movingSurfaces){skyId=requestAnimationFrame(frameSky);return;}
  if (!previousSky || ms - previousSky >= (sky.width <= 600 ? 82 : 56)) {
    skyTime += previousSky ? Math.min(100, ms - previousSky) / 1000 : 0;
    previousSky = ms;
    drawWorld();
  }
  skyId = requestAnimationFrame(frameSky);
}
function placeScene() {
  const immersive = document.body.classList.contains("immersive");
  const target = immersive ? document.body : shell.classList.contains("os") ? one("#wallpaper") : one(".hero");
  if (sky.parentNode !== target) target.append(sky);
  window.syncDesktopScene?.();
  fitSky();
}
new ResizeObserver(() => {
  if (sky.clientWidth && sky.clientHeight) fitSky();
  else cancelAnimationFrame(skyId);
}).observe(sky);
function fitSky() {
  if (world === "classic") return;
  const w = sky.clientWidth, h = sky.clientHeight;
  if (!w || !h) return;
  const scale = Math.min(1, 1440 / w, 1050 / h, Math.sqrt((w <= 600 ? 275000 : 950000) / (w*h)));
  const width=Math.round(w*scale),height=Math.round(h*scale);
  if(sky.width!==width)sky.width=width;
  if(sky.height!==height)sky.height=height;
  scheduleSky();
}
function setWorld(value) {
  world = value;window.visitFloor?.(value);
  pulses = 0;
  advance.hidden = world !== "hacker";
  advance.textContent = "Pulse";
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
  full.textContent =
    value === "hacker" ? "Enter Signal room ↗" : worldNames[value] + " · Show scenery ↗";
  document.body.dataset.world = value;
  document.body.style.setProperty("--tone", tones[Object.keys(worldNames).indexOf(value)]);
  placeScene();
}
one("#worlds").onclick = chooseWorld;
one("#backDesk").onclick = () => focusSky(false);
one("#stopSky").onclick = pauseSky;
one("#cycleSky").onclick = () => {
  const order = Object.keys(worldNames).slice(1);
  setWorld(order[(order.indexOf(world) + 1) % order.length]);
};
reduced.addEventListener("change",()=>{
  if(reduced.matches && !frozen && world!=="classic")pauseSky();
});
document.addEventListener("visibilitychange", scheduleSky);
document.addEventListener(
  "keydown",
  (e) => {
    if (document.body.classList.contains("immersive")) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (world === "hacker" && !e.repeat && /^[a-z0-9]$/i.test(e.key)) pulse();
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
  if(world==="rail" || world==="orbit")return horizon(g,world,w,h,t,seed);
  if(window.pixelFloor?.(world,g,w,h,t,seed))return;
  if (world === "paddock" || world === "summit") {
    const racing=world==="paddock",u=Math.max(1,Math.floor(Math.min(w/240,h/142)));
    const W=Math.ceil(w/u),H=Math.ceil(h/u),y=Math.floor(H*.58);
    grad(...(racing?["#090922","#503568","#fa8061","#1b1231"]:["#050922","#222a58","#9b7198","#1f2038"]));
    g.save();g.scale(u,u);
    for(let i=0;i<165;i++)rect(Math.floor(seed(i)*W),Math.floor(seed(i+300)*y),1,1,sin(i+t)>.4?"#fff":"#ffffff60");
    const mx=Math.floor(W*.76),my=Math.floor(y*.45);
    circle(mx,my,17,"#ffdfae");
    if(racing)for(let j=0;j<6;j++)rect(mx-18,my+j*3,36,1,"#b76562");
    for(let l=0;l<3;l++){
      for(let x=0;x<=W;x+=2){
        const z=y-Math.floor(10+12*sin(x*.038+l*3)+5*sin(x*.13)+seed(x)*3)+l*10;
        rect(x,z,2,H,["#463058","#322346","#16152e"][l]);
      }
    }
    if(!racing){
      const x=Math.floor(W*.35),z=y+12;
      rect(x-19,z-12,38,28,"#7b6683");circle(x,z-13,19,"#c1b3c3");
      rect(x-20,z-14,40,6,"#35344c");rect(x-14,z,7,5,"#ffc36b");
      g.save();g.translate(x,z-17);g.rotate(-.65+sin(t*.3)*.25);rect(0,-4,35,8,"#cbcde1");rect(30,-6,6,12,"#414572");g.restore();
      const streak=(t%6)*.9;
      if(streak<1)for(let j=0;j<18;j++)rect(Math.floor(W*.62-78*streak+j),Math.floor(6+43*streak-j*.55),1,1,j<4?"white":"#fbcdaa88");
      for(let i=0;i<W;i+=5){
        const top=H*.81+sin(i*.045)*9;
        poly([[i-9,H],[i,top-seed(i)*17],[i+9,H]],"#090f22")
      }
    }else{
      for(let i=0;i<W;i+=13){
        const top=y-Math.floor(seed(i)*y*.42);
        rect(i,top,12,H,"#201933");
        for(let a=top+3;a<y;a+=4)for(let b=1;b<11;b+=4)if(seed(a+b+i)>.49)rect(i+b,a,2,2,"#ffb576")
      }
      for(let i=9;i<W;i+=58){
        rect(i,y-37,1,44,"#100f20");rect(i-6,y-37,13,3,"#fffbcb");
        poly([[i-6,y-34],[i+7,y-34],[i+24,y],[i-22,y]],"#fff7bd20")
      }
      rect(0,y,W,7,"#f64331");rect(0,y+7,W,H,"#292738");
      for(let i=0;i<W;i+=20){rect(i,y,10,7,"white");rect(i,y+22,9,1,"#9393a3")}
      for(let a=0;a<3;a++)for(let b=0;b<Math.ceil((H-y)/3);b++)rect(mx+a*3,y+7+b*3,3,3,(a+b)%2?"#eee":"#0d0e14");
      for(const [i,c] of ["#1dbbd1","#ffbc27","#ff3024"].entries()){
        const z=y+14+i*Math.floor((H-y-19)/3),x=Math.floor(((t*.24+i*.32)%1)*(W+70))-40;
        rect(x-25,z,56,2,c+"4a");rect(x,z-6,4,8,c);rect(x-1,z-7,7,2,c);rect(x,z,36,3,c);rect(x+7,z-3,14,4,c);rect(x+14,z-5,6,3,"white");rect(x+31,z+1,6,2,"white");
        for(const a of [6,27]){circle(x+a,z+1,4,"#070711");circle(x+a,z+1,1,"#888")}
      }
      rect(0,H-6,W,6,"#161425")
    }
    g.restore();return;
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
    const mint = "#79ffc4",
      dim = "#368971",
      cyan = "#78e1ff",
      amber = "#ffca79";
    grad("#061a17", "#020a0c");
    const compact = w < 650,
      gap = compact ? 8 : 16,
      top = compact ? 48 : 65;
    const bottom = h - (document.body.classList.contains("immersive") ? 96 : gap);
    const row = Math.max(50, (bottom - top - gap) / 2),
      left = Math.floor(w * 0.56);
    const n = Math.floor(t * 2) + pulses * 4;
    function windowBox(x, y, width, height, label, render) {
      g.save();
      g.translate(x, y);
      g.beginPath();
      g.rect(0, 0, width, height);
      g.clip();
      rect(0, 0, width, height, "#031513");
      rect(0, 0, width, 26, "#0d322a");
      g.strokeStyle = "#246252";
      g.strokeRect(0.5, 0.5, width - 1, height - 1);
      text(10, 17, label, mint, 11);
      for (let i = 0; i < 3; i++) circle(width - 12 - i * 9, 13, 2, i === 0 ? mint : dim);
      g.translate(0, 26);
      g.beginPath();
      g.rect(0, 0, width, height - 26);
      g.clip();
      render(width, height - 26);
      g.restore();
    }
    text(gap, 26, "NIGHTSHIFT   /   SIMULATION", mint, compact ? 13 : 18);
    text(
      gap,
      compact ? 40 : 47,
      "Type or tap Pulse to advance fictional signals",
      dim,
      compact ? 10 : 13,
    );
    if (!compact)
      text(w - 183, 31, "●  LOCAL  /  NODE " + String(pulses % 100).padStart(2, "0"), cyan, 13);
    const span = compact ? w - 2 * gap : left - 2 * gap,
      second = top + row + gap;
    windowBox(gap, top, span, row, "01   RELAY CONSOLE", (a, b) => {
      const log = [
        "link > ORBIT-07",
        "sync clock ... ready",
        "signal +24 dB",
        "route > POLARIS",
        "read relay buffer",
        "checksum ... OK",
        "awaiting beacon",
        "frame locked",
        "relay > CASSINI",
        "handshake ... OK",
        "update orbital map",
        "end transmission",
      ];
      const count = Math.floor((b - 15) / 19);
      for (let i = 0; i < count; i++) {
        const j = i + n,
          line = log[j % log.length];
        text(12, 20 + i * 19, String(j % 10000).padStart(4, "0"), dim, 12);
        text(
          58,
          20 + i * 19,
          i === count - 1 ? line.slice(0, Math.floor(t * 46) % 23) + "▌" : line,
          i === count - 1 ? "white" : j % 3 ? mint : cyan,
          13,
        );
        if (a > 390)
          text(
            a - 100,
            20 + i * 19,
            "0x" +
              Math.floor(seed(j) * 1e9)
                .toString(16)
                .toUpperCase(),
            dim,
            12,
          );
      }
    });
    function scope(a, b) {
      for (let x = 0; x < a; x += 22) rect(x, 0, 1, b, "#49eea615");
      for (let y = 0; y < b; y += 22) rect(0, y, a, 1, "#49eea615");
      const r = Math.min(a, b) * 0.41;
      rings(a / 2, b / 2, r);
      const u = pulses * 0.73 + t * 0.1;
      circle(a / 2 + cos(u) * r * 0.7, b / 2 + sin(u) * r * 0.7, 4, amber);
      if (a > 300) text(12, b - 12, "AZ " + Math.floor(((u * 360) / pi) % 360) + "°", amber, 12);
    }
    if (!compact) windowBox(left, top, w - left - gap, row, "02   TRACKING", scope);
    else windowBox(gap, second, (span - gap) / 2, row, "02   SCOPE", scope);
    windowBox(
      compact ? gap + (span + gap) / 2 : gap,
      second,
      compact ? (span - gap) / 2 : span,
      row,
      "03   CIPHER",
      (a, b) => {
        const cols = Math.max(1, Math.floor((a - 16) / 11)),
          rows = Math.floor((b - 45) / 18);
        for (let j = 0; j < rows; j++) {
          const hit = (j + n) % rows === 0;
          text(
            10,
            20 + 18 * j,
            Array.from(
              { length: cols },
              (_, k) => "0123456789ABCDEF"[Math.floor(seed(k + j * 79 + Math.floor(n / 2)) * 16)],
            ).join(""),
            hit ? amber : dim,
            15,
          );
        }
        text(10, b - 21, ["STANDBY", "LINK OPEN", "RELAY BUSY", "LOCKED"][pulses % 4], mint, 12);
        rect(10, b - 14, a - 20, 4, "#123c36");
        rect(10, b - 14, ((a - 20) * (n % 40)) / 40, 4, mint);
      },
    );
    if (!compact)
      windowBox(left, second, w - left - gap, row, "04   ORBITAL FEED", (a, b) => {
        const r = Math.min(a * 0.32, b * 0.41);
        for (let lat = -8; lat <= 8; lat++)
          for (let lon = 0; lon < 42; lon++) {
            const q = (pi * lon) / 42 + t * 0.33 + pulses * 0.1,
              y = (lat * pi) / 36;
            const z = cos(q) * cos(y);
            circle(
              a * 0.42 + sin(q) * cos(y) * r,
              b * 0.5 + sin(y) * r,
              1.3 + z * 0.85,
              z < 0 ? "#125046" : seed(lon + lat) > 0.88 ? mint : "#338fa2",
            );
          }
        for (let i = 0; i < 22; i++)
          rect(
            a * 0.76 + i * a * 0.009,
            b * 0.83,
            2,
            -b * (0.09 + 0.47 * seed(n + i)),
            i % 4 ? mint : cyan,
          );
        text(a * 0.76, b * 0.93, "RX / 07", cyan, 11);
      });
    for (let y = 0; y < h; y += 4) rect(0, y, w, 1, "#00000027");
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
      pts.push([
        x,
        h * (0.51 + j * 0.12 + 0.085 * sin(x * 0.011 + j) + 0.024 * cos(x * 0.031 + j)),
      ]);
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

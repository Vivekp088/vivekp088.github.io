(() => {
  const flow = {
    race: [
      "OpenF1 samples → worker → SVG replay",
      "A fast lap under yellow can distort the comparison. Change the flag filter below and check the median.",
      "paddock",
    ],
    soc: [
      "Sysmon → detection rule → incident timeline",
      "A matching command can have a legitimate reason. I keep missing context separate from a confirmed alert.",
      "watchfloor",
    ],
    tools: [
      "Endpoint → PowerShell checks → ticket",
      "A rounded disk reading hid a warning. Compare the original number before formatting it.",
      "city",
    ],
    network: [
      "Device → route table → access check",
      "A default route survived a failure. I check isolation again after recovery.",
      "backbone",
    ],
    bi: [
      "Ticket rows → SQL → service report",
      "Counting open work in the denominator changed the answer. Reconcile the eligible rows first.",
      "city",
    ],
    rutgers: [
      "Fictional inbox → reporting decision → handoff",
      "A familiar name can hide a sender mismatch. The exercise keeps all messages inside the page.",
      "campus",
    ],
    access: [
      "Request → approval → access review",
      "A new job can leave old permissions behind. Compare both roles.",
      "watchfloor",
    ],
    reliability: [
      "Dependency → failure test → recovery check",
      "A successful ping leaves the application untested. Check the user journey.",
      "backbone",
    ],
    monitor: [
      "Probe samples → threshold → incident brief",
      "One lost sample can look like an outage. Inspect the surrounding checks.",
      "backbone",
    ],
    consent: [
      "Visitor choice → request gate → inspector",
      "A late decision cannot undo an earlier request. Inspect the first page load.",
      "city",
    ],
    samples: [
      "Sample → validation → audit record",
      "A corrected result needs the original value and a reason. Follow the history.",
      "bench",
    ],
    onboarding: [
      "Employee → readiness checks → owner",
      "A working login can still leave someone without a device. Track that gate separately.",
      "city",
    ],
    desk: [
      "Intake → assignment → closeout",
      "Closing an account can strand a laptop. Check the return task.",
      "depot",
    ],
    inventory: [
      "Barcode → lot status → allocation",
      "An on-hand count includes lots on hold. Compare shelf stock with available stock.",
      "depot",
    ],
    assurance: [
      "Files → digest comparison → recovery report",
      "An unchanged file count can hide a replacement. Compare the actual contents.",
      "bench",
    ],
  };
  let state = { seen: [], saved: [], recent: [] };
  try {
    Object.assign(state, JSON.parse(localStorage.getItem("floor1")));
  } catch {}
  function save() {
    try {
      localStorage.setItem("floor1", JSON.stringify(state));
    } catch {}
  }
  function row(...items) {
    const r = el("div");
    r.className = "insideRow";
    r.append(...items);
    return r;
  }
  const place = linkTo("", "/");
  place.className = "roomLink";
  toolsSky.append(place);
  const places = {
    city: ["Take a shift", "shift/"],
    paddock: ["Race director", "f1-race-intelligence/studio.html"],
    watchfloor: ["Triage", "work/soc/case.html"],
    depot: ["Scan a lot", "apps/inventory/"],
    bench: ["Lab log", "apps/samples/"],
    backbone: ["Trace", "work/network/path.html"],
    campus: ["Case file", "work/rutgers/"],
    mara: ["Field journal", "#after-hours"],
    links: ["Play golf", "#golf"],
  };
  window.visitFloor = (k) => {
    place.hidden = !places[k];
    if (places[k]) {
      place.textContent = places[k][0] + " ↗";
      place.href = places[k][1];
      place.onclick =
        k === "links"
          ? (e) => {
              e.preventDefault();
              run("golf");
            }
          : null;
    }
    if (!state.seen.includes(k) && k !== "classic") {
      state.seen.push(k);
      save();
    }
    if (k === "paddock") nextRace();
  };
  let next;
  async function nextRace() {
    try {
      next ??= [
        {
          name: "Bahrain",
          race_start_utc: "2027-03-14T15:00:00Z",
          track_id: "bahrain-1",
        },
        {
          name: "Saudi Arabia",
          race_start_utc: "2027-03-21T18:00:00Z",
          track_id: "jeddah-1",
        },
        {
          name: "Australia",
          race_start_utc: "2027-04-04T05:00:00Z",
          track_id: "melbourne-2",
        },
        {
          name: "Japan",
          race_start_utc: "2027-04-11T06:00:00Z",
          track_id: "suzuka-2",
        },
        {
          name: "China",
          race_start_utc: "2027-04-18T07:00:00Z",
          track_id: "shanghai-1",
        },
        {
          name: "Miami",
          race_start_utc: "2027-05-02T20:00:00Z",
          track_id: "miami-1",
        },
        {
          name: "Canada",
          race_start_utc: "2027-05-23T19:00:00Z",
          track_id: "montreal-6",
        },
        {
          name: "Monaco",
          race_start_utc: "2027-06-06T13:00:00Z",
          track_id: "monaco-6",
        },
        {
          name: "Portugal",
          race_start_utc: "2027-06-20T14:00:00Z",
          track_id: "portimao-1",
        },
        {
          name: "Great Britain",
          race_start_utc: "2027-07-04T14:00:00Z",
          track_id: "silverstone-8",
        },
        {
          name: "Austria",
          race_start_utc: "2027-07-11T13:00:00Z",
          track_id: "spielberg-3",
        },
        {
          name: "Belgium",
          race_start_utc: "2027-07-25T13:00:00Z",
          track_id: "spa-francorchamps-4",
        },
        {
          name: "Hungary",
          race_start_utc: "2027-08-01T13:00:00Z",
          track_id: "hungaroring-3",
        },
        {
          name: "Italy",
          race_start_utc: "2027-09-05T13:00:00Z",
          track_id: "monza-7",
        },
        {
          name: "Spain",
          race_start_utc: "2027-09-12T13:00:00Z",
          track_id: "madring-1",
        },
        {
          name: "Azerbaijan",
          race_start_utc: "2027-09-26T11:00:00Z",
          track_id: "baku-1",
        },
        {
          name: "Türkiye",
          race_start_utc: "2027-10-03T12:00:00Z",
          track_id: "istanbul-1",
        },
        {
          name: "Singapore",
          race_start_utc: "2027-10-10T12:00:00Z",
          track_id: "marina-bay-4",
        },
        {
          name: "United States",
          race_start_utc: "2027-10-24T20:00:00Z",
          track_id: "austin-1",
        },
        {
          name: "Mexico",
          race_start_utc: "2027-10-31T20:00:00Z",
          track_id: "mexico-city-3",
        },
        {
          name: "Brazil",
          race_start_utc: "2027-11-07T17:00:00Z",
          track_id: "interlagos-2",
        },
        {
          name: "Las Vegas",
          race_start_utc: "2027-11-21T04:00:00Z",
          track_id: "las-vegas-1",
        },
        {
          name: "Qatar",
          race_start_utc: "2027-12-05T16:00:00Z",
          track_id: "lusail-1",
        },
        {
          name: "Abu Dhabi",
          race_start_utc: "2027-12-12T13:00:00Z",
          track_id: "yas-marina-2",
        },
      ];
      const race = (await next).find(
        (r) => Date.parse(r.race_start_utc) > Date.now(),
      );
      if (race && world === "paddock")
        place.textContent =
          "Next · " +
          (race.track_id === "austin-1" ? "Austin, Texas" : race.name) +
          " ↗";
      return race
        ? race.name + " · " + new Date(race.race_start_utc).toLocaleString()
        : "Season complete.";
    } catch {
      return "Open the calendar for the latest schedule.";
    }
  }
  function remember() {
    const k = location.hash.slice(1);
    if (getCard(k)) {
      state.recent = [k, ...state.recent.filter((x) => x !== k)].slice(0, 5);
      save();
    }
  }
  addEventListener("hashchange", remember);
  remember();
  for (const card of panels) {
    const id = card.id,
      [path, note, room] = flow[id];
    const d = el("details"),
      body = el("div"),
      pin = btn("", () => {
        state.saved = state.saved.includes(id)
          ? state.saved.filter((k) => k !== id)
          : [...state.saved, id];
        save();
        sync();
      });
    function sync() {
      pin.textContent = state.saved.includes(id) ? "★ Saved" : "☆ Save project";
      pin.setAttribute("aria-pressed", state.saved.includes(id));
    }
    sync();
    d.className = "diagram";
    body.className = "buildBody";
    const repo =
      card
        .querySelector('a[href*="github.com/Vivekp088/"]')
        ?.href.split("/")
        .slice(0, 5)
        .join("/") || "https://github.com/Vivekp088/vivekp088.github.io";
    body.append(
      el("strong", path),
      el("p", note),
      row(
        pin,
        btn(worldNames[room], () => {
          setWorld(room);
          window.scrollTo(0, 0);
        }),
        linkTo("Commits ↗", repo + "/commits/main/"),
        linkTo(
          "Test runs ↗",
          "https://github.com/Vivekp088/" +
            (id === "race" ? "f1-race-intelligence" : "vivekp088.github.io") +
            "/actions",
        ),
      ),
    );
    if (id === "race") {
      const track =
        "M44 70 L69 25 Q74 12 90 21 L126 49 Q134 55 150 51 L239 23 Q276 12 262 46 L245 85 Q239 101 217 95 L139 73 Q121 69 109 81 L80 103 Q52 122 44 70Z";

      const thumb = el("div");
      thumb.innerHTML =
        '<svg viewBox="0 0 300 125" role="img" aria-label="Illustrative pursuit"><path fill="none" stroke="#475267" stroke-width="8" d="' +
        track +
        '"/>' +
        (reduced.matches
          ? ""
          : ["#ff4b40", "#fff", "#ffba65"]
              .map(
                (c, i) =>
                  '<circle r="4" fill="' +
                  c +
                  '"><animateMotion dur="6s" begin="-' +
                  i * 0.42 +
                  's" repeatCount="indefinite" path="' +
                  track +
                  '"/></circle>',
              )
              .join("")) +
        "</svg>";
      body.append(
        thumb,
        el(
          "p",
          "From one lap to five ghosts to a full field. The loop above is a sketch. In the director, timing comes from recorded crossings and movement between them is modeled.",
        ),
        linkTo(
          "See the build notes ↗",
          "https://github.com/Vivekp088/f1-race-intelligence/wiki/Race-Studio",
        ),
      );
    }
    d.append(el("summary", "Behind the build"), body);
    const cover=card.querySelector(".cover")
    if(cover)cover.after(d);else card.prepend(d)
    function reveal(){
      if(location.hash==="#"+id&&new URLSearchParams(location.search).get("build")==="open"){
       d.open=true;requestAnimationFrame(()=>d.scrollIntoView({block:"center"}))
      }
    }
    addEventListener("hashchange",reveal);reveal()
  }
  function shelf() {
    const list = (keys) =>
      row(
        ...keys.filter(getCard).map((id) =>
          btn(getCard(id).querySelector("h3").textContent, () => {
            panel.close();
            go(id);
          }),
        ),
      );
    show(
      "Your shelf",
      el(
        "p",
        state.saved.length
          ? "Saved projects"
          : "Open Behind the build to save a project.",
      ),
      list(state.saved),
      el("p", "Recently visited"),
      list(state.recent),
      el(
        "p",
        state.seen.length +
          " scenes found · " +
          (state.seen.length >= 5
            ? "Night owl ✦"
            : "Visit five to earn Night owl"),
      ),
      btn("Scenes", chooseWorld),
    );
  }
  one("#shelf").onclick = shelf;
  function tour() {
    show(
      "Pick a path",
      el("p", "A few minutes on the clock? Start with a decision."),
      row(
        linkTo("Keep a shipment moving →", "shift/"),
        linkTo(
          "Find a close finish →",
          "f1-race-intelligence/studio.html?view=detective",
        ),
        linkTo("Investigate a login →", "work/soc/case.html"),
      ),
      el("p", "Explore my work by role"),
      row(
        ...["IT support", "Security", "Analytics", "Networking"].map((s) =>
          linkTo(s, "profile/?role=" + s.toLowerCase().replace(" ", "-")),
        ),
      ),
      row(
        btn("Scenes", chooseWorld),
        btn("Field journal", () => loadPhotos().then(album)),
        btn("Saved", shelf),
      ),
    );
  }
  one("#walk").onclick = tour;
  let photos = [];
  async function loadPhotos() {
    for (const url of [
      "safari/photos.json",
      "https://api.github.com/repos/Vivekp088/vivekp088.github.io/contents/safari?ref=main",
    ]) {
      try {
        const items = await (await fetch(url, { cache: "no-cache" })).json();
        photos = items
          .map((x) => x.name || x)
          .filter((x) => /^[^/]+\.(avif|webp|png|jpe?g)$/i.test(x))
          .sort();
        break;
      } catch {}
    }
    if (photos.length) {
      const b = btn("", album);
      b.append(photo(photos[0]));
      one("#photoStrip").replaceChildren(b);
    }
  }
  function photo(name) {
    const img = el("img");
    img.loading = "lazy";
    img.src = "safari/" + encodeURIComponent(name);
    img.alt = name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " ");
    return img;
  }
  function album() {
    const box = el("div");
    box.className = "album";
    for (const name of photos) {
      const img = photo(name),
        a = linkTo("", img.src),
        f = el("figure");
      a.append(img);
      f.append(a, el("figcaption", img.alt));
      box.append(f);
    }
    show(
      "Maasai Mara",
      photos.length ? box : el("p", "Some mornings are worth the wait."),
      btn("First light", () => {
        panel.close();
        setWorld("mara");
        focusSky(true);
      }),
    );
  }
  one("#after-hours").addEventListener("toggle", () => {
    if (one("#after-hours").open) loadPhotos();
  });
  if (one("#after-hours").open) loadPhotos();
  window.floorCommand = (s) => {
    if(s==="build"||s==="builds"){
      const card=panels.find(c=>!c.hidden)||panels[0]
      go(card.id);const d=card.querySelector(".diagram");d.open=true;requestAnimationFrame(()=>d.scrollIntoView({block:"center"}));return "Behind the build"
    }
    if(s==="enterprise"||s==="audit"){location.href="shift/company.html"+(s==="audit"?"#audit":"");return "Opening Juniper"}
    if (s === "tour") {
      tour();
      return "";
    }
    if (s === "race next") {
      nextRace().then(write);
      return "Checking the calendar…";
    }
    if (s === "photo safari") {
      loadPhotos().then(album);
      return "Maasai Mara";
    }
    if (["achievements", "saved"].includes(s)) {
      shelf();
      return "";
    }
    if (s === "uptime")
      return Math.floor(performance.now() / 1000) + " seconds in this tab.";
    if (s === "status")
      return (
        (navigator.onLine ? "Online" : "Offline") +
        " · " +
        state.saved.length +
        " saved here"
      );
    if (s === "theme ferrari" || s === "theme matrix") {
      setWorld(s === "theme ferrari" ? "paddock" : "matrix");
      return worldNames[world];
    }
    if (s === "git log" || s === "changelog") {
      show(
        "What I shipped",
        el("p", "Full-field replay · On shift · Eight new scenes"),
        row(
          linkTo(
            "Portfolio history",
            "https://github.com/Vivekp088/vivekp088.github.io/commits/main/",
          ),
          linkTo(
            "Race history",
            "https://github.com/Vivekp088/f1-race-intelligence/commits/main/",
          ),
        ),
      );
      return "";
    }
    // Route only to literal, trusted destinations; never construct a URL from command text.
    switch (s) {
      case "career": location.href = "profile/"; break;
      case "shift": location.href = "shift/"; break;
      case "race replay": location.href = "f1-race-intelligence/studio.html"; break;
      case "projects --security": location.href = "profile/?role=security"; break;
      case "projects --analytics": location.href = "profile/?role=analytics"; break;
      case "projects --it-support": location.href = "profile/?role=it-support"; break;
      case "projects --networking": location.href = "profile/?role=networking"; break;
      default: return;
    }
    return "Opening…";
  };
  const grip = one("#panelTitle");
  grip.onpointerdown = (e) => {
    if (innerWidth < 700) return;
    grip.setPointerCapture(e.pointerId);
    const b = panel.getBoundingClientRect(),
      x = e.clientX,
      y = e.clientY;
    grip.onpointermove = (v) => {
      panel.style.margin = "0";
      panel.style.left =
        Math.max(0, Math.min(innerWidth - b.width, b.left + v.clientX - x)) +
        "px";
      panel.style.top =
        Math.max(0, Math.min(innerHeight - b.height, b.top + v.clientY - y)) +
        "px";
    };
  };
  grip.onlostpointercapture = () => (grip.onpointermove = null);
  function reset() {
    for (const prop of ["margin", "left", "top"]) panel.style[prop] = "";
  }
  panel.addEventListener("close", reset);
  addEventListener("resize", reset);
  new MutationObserver(reset).observe(grip, { childList: true });
  let audio;
  toolsSky.append(
    btn("Sound off", async (e) => {
      if (audio) {
        audio.close();
        audio = null;
        e.target.textContent = "Sound off";
        return;
      }
      audio = new AudioContext();
      await audio.resume();
      for (const hz of [110, 165, 220.3, 330]) {
        const osc = audio.createOscillator(),
          gain = audio.createGain();
        gain.gain.value = 0.009;
        osc.frequency.value = hz;
        osc.connect(gain).connect(audio.destination);
        osc.start();
      }
      e.target.textContent = "Sound on";
    }),
  );
  window.pixelFloor = (key, g, w, h, t, random) => {
    if (
      ![
        "city",
        "watchfloor",
        "depot",
        "backbone",
        "bench",
        "campus",
        "links",
        "mara",
      ].includes(key)
    )
      return false;
    const u = Math.max(1, Math.floor(Math.min(w / 230, h / 134))),
      W = w / u,
      H = h / u,
      Y = Math.floor(0.65 * H),
      X = Math.floor(W * 0.5);
    g.save();
    g.scale(u, u);
    const r = (x, y, a, b, c) => {
        g.fillStyle = c;
        g.fillRect(Math.floor(x), Math.floor(y), Math.ceil(a), Math.ceil(b));
      },
      lamp = "#ffce84",
      ink = "#10152b",
      mint = "#60edd4";
    const day = ["links", "mara", "campus"].includes(key);
    for (let i = 0; i < 15; i++)
      r(
        0,
        (Y * i) / 15,
        W,
        Y / 15 + 1,
        "hsl(" +
          (day ? 335 + i * 3 : 240 + i * 2) +
          " 49% " +
          ((day ? 21 : 7) + i * (day ? 3 : 1.9)) +
          "%)",
      );
    for (let i = 0; i < 80; i++)
      r(
        W * random(i),
        Y * random(i + 94),
        1,
        1,
        Math.sin(t + i) > 0 ? "white" : "#ffffff50",
      );
    for (let i = -14; i <= 14; i++) {
      const a = Math.sqrt(205 - i * i);
      r(X + W * 0.23 - a, Y * 0.44 + i, a * 2, 1, lamp);
    }
    r(
      0,
      Y,
      W,
      H - Y,
      key === "links" ? "#426c44" : key === "mara" ? "#9e4b36" : ink,
    );
    if (day) {
      for (let i = 0; i < W; i += 6) {
        const a = 5 + 5 * Math.sin(i * 0.047) + 3 * random(i);
        r(i, Y - a, 7, a + 1, "#411f45");
      }
      if (key === "campus") {
        for (let i = -3; i <= 3; i++) {
          let a = i ? 31 : 53;
          r(X + i * 27 - 13, Y - a, 26, a + 4, "#842f3d");
          r(X + i * 27 - 14, Y - a, 28, 3, ink);
          for (let j = 0; j < 3; j++)
            r(X + i * 27 - 9 + j * 7, Y - a + 9, 4, 11, lamp);
        }
        r(X - 6, Y - 10, 12, 15, ink);
        r(X - 1, Y - 70, 1, 18, ink);
        r(X, Y - 70, 12 + Math.sin(t * 3), 7, "#ff4147");
      } else if (key === "links") {
        r(X, Y - 16, 1, 37, "white");
        r(X + 1, Y - 16, 12 + Math.sin(t * 2), 8, "#ed3c36");
        r(X - 4, Y + 21, 9, 2, ink);
        r(X - 96 + Math.min(96, (t * 21) % 135), Y + 18, 3, 3, "white");
      } else {
        for (const x of [X - 65, X + 73]) {
          r(x, Y - 30, 4, 40, ink);
          for (let j = -6; j < 7; j++)
            r(x + j * 5, Y - 33 + j * j * 0.22, 8, 9, ink);
        }
        for (let i = 0; i < 6; i++)
          r((i * 6 + t * 9) % W, Y * 0.36 + Math.sin(i + t) * 3, 3, 1, ink);
      }
    } else {
      for (let i = 0; i < W; i += 17) {
        let a = 13 + random(i) * Y * 0.54;
        r(i, Y - a, 17, a, "#161830");
        for (let j = 5; j < a; j += 6)
          for (let z = 2; z < 16; z += 5)
            if (random(i + j * z) > 0.4)
              r(
                i + z,
                Y - j,
                2,
                2,
                Math.sin(t * 0.8 + i * j + z) > 0.5 ? lamp : "#524778",
              );
      }
      if (key === "city") {
        for (let i = 0; i < 6; i++)
          r(
            (i * 81 + t * (i + 9)) % W,
            Y + 4 + i * 5,
            10,
            2,
            i % 2 ? lamp : "#ff564a",
          );
      }
      if (key === "depot") {
        for (let i = -4; i <= 4; i++)
          for (let j = 0; j < 3; j++) {
            r(X + i * 25 - 11, Y - 28 + j * 13, 23, 12, "#ab6546");
            r(X + i * 25 - 4, Y - 27 + j * 13, 6, 4, lamp);
          }
        let x = ((t * 26) % (W + 60)) - 60;
        r(x, Y + 13, 49, 17, "#dce7fd");
        r(x + 49, Y + 18, 12, 12, "#e65335");
        for (let i of [5, 45]) r(x + i, Y + 28, 7, 6, "#343955");
      }
      if (key === "bench") {
        for (let i = -4; i <= 4; i++) {
          const x = X + i * 16;
          r(x - 1, Y - 18, 6, 30, "#bfe5fb");
          r(x - 5, Y, 14, 17, "#bfe5fb");
          r(x - 4, Y + 3, 12, 13, i % 2 ? mint : "#fe7ba7");
          r(x, Y + 14 - ((t * 8 + i * 5) % 12), 2, 2, "white");
        }
      }
      if (key === "watchfloor" || key === "backbone") {
        for (let i = -2; i <= 2; i++) {
          let x = X + i * 44;
          r(x - 21, Y - 27, 42, 41, "#343c59");
          r(x - 19, Y - 25, 38, 36, ink);
          for (let j = 0; j < 7; j++) {
            let y = Y - 22 + 4 * j;
            r(
              x - 16,
              y,
              key === "backbone" ? 31 : 8 + random(i + j) * 24,
              2,
              "#316575",
            );
            r(x - 16 + ((t * 12 + j * 7) % 30), y, 2, 2, j === i ? lamp : mint);
          }
        }
      }
    }
    g.restore();
    return true;
  };
})();

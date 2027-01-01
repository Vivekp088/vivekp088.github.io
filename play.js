"use strict";
const bench = one("#experiment");
function decision(question, answers) {
  const buttons = el("div"),
    feedback = el("p");
  buttons.className = "chips";
  feedback.className = "response";
  for (const [label, value] of answers)
    buttons.append(
      btn(label, (e) => {
        for (const x of buttons.children) x.setAttribute("aria-pressed", x === e.currentTarget);
        feedback.textContent = value;
      }),
    );
  bench.append(el("p", question), buttons, feedback);
}
function select3(label, options, update) {
  const l = el("label", label),
    control = el("select");
  options.forEach((o) => control.append(el("option", o)));
  control.onchange = update;
  l.append(control);
  bench.append(l);
  return control;
}
const labs3 = [
  [
    "SOC",
    "What should go into the alert queue?",
    () => {
      decision(
        "Event 47 · The command resembles a scheduled maintenance task, but the process owner and change record are missing.",
        [
          [
            "Close as routine",
            "A familiar string alone cannot confirm who ran it. Leave the record open.",
          ],
          [
            "Declare compromise",
            "The record is incomplete. There is no corroborating evidence yet.",
          ],
          [
            "Request context",
            "Good call. Retrieve the process owner, parent and approved change window before classifying the event.",
          ],
        ],
      );
    },
  ],
  [
    "Network",
    "Build a path to Services",
    () => {
      bench.append(
        el(
          "p",
          "SWITCH-01 · Connect Staff (VLAN 10) to Services (VLAN 20). Keep Guest (VLAN 30) isolated.",
        ),
      );
      const host = select3("Laptop → switch", ["Guest · VLAN 30", "Staff · VLAN 10"], trace),
        sw = select3("Switch → router", ["Disconnected", "Trunk carries 10 and 20"], trace),
        rt = select3("Router → Services", ["Default route only", "Local VLAN 20 route"], trace),
        out = el("pre");
      const office = el("a", "Try the office network →");
      office.href = "work/network/";
      bench.append(
        out,
        el("p", "OFFICE-01 uses a different plan. Guest is on VLAN 20 and Services is on VLAN 30."),
        office,
      );
      function trace() {
        out.textContent = !host.selectedIndex
          ? "Guest → blocked by policy"
          : !sw.selectedIndex
            ? "Staff → switch → no uplink"
            : !rt.selectedIndex
              ? "Staff → switch → router → wrong route"
              : "Staff → switch → router → Services ✓\nGuest access remains blocked.";
      }
      trace();
    },
  ],
  [
    "Help desk",
    "One laptop lost access",
    () =>
      decision(
        "A laptop can reach an internal service by address, but the service name fails. A colleague can use the name.",
        [
          [
            "Replace the switch",
            "The address still works. Check the affected laptop before disrupting other users.",
          ],
          [
            "Review DNS settings",
            "Correct. Compare the configured resolver and search suffix with a working client, then retest the name.",
          ],
          [
            "Reset the password",
            "The failure happens before sign-in. Check how the name is resolved.",
          ],
        ],
      ),
  ],
  [
    "Directory",
    "Provision an analyst",
    () => {
      const ok = select3("Manager approval", ["Pending", "Approved"], test),
        role = select3("Group", ["Administrators", "Reporting readers"], test),
        mfa = select3("Second factor", ["Missing", "Enrolled"], test),
        out = el("p");
      function test() {
        out.textContent = !ok.selectedIndex
          ? "Hold until the request is approved."
          : !role.selectedIndex
            ? "Too much access. The analyst only needs reports."
            : !mfa.selectedIndex
              ? "Enroll MFA before handoff."
              : "Ready for handoff in this simulated directory.";
      }
      bench.append(out);
      test();
    },
  ],
  [
    "SQL",
    "Who took longest to resolve tickets?",
    () => {
      const sql = el("textarea"),
        out = el("pre");
      sql.setAttribute("aria-label", "SQLite query");
      sql.maxLength = 1500;
      sql.value =
        "SELECT team, AVG(minutes) AS mean_time\nFROM tickets GROUP BY team ORDER BY mean_time DESC";
      let worker, timer;
      const runSql = btn("Run SQL", () => {
        worker?.terminate();
        clearTimeout(timer);
        out.textContent = "Opening SQLite…";
        worker = new Worker("query.js");
        function done(text) {
          worker.terminate();
          out.textContent = text;
          clearTimeout(timer);
        }
        timer = setTimeout(() => done("Time limit reached. Simplify the query or retry."), 8000);
        worker.onmessage = (e) => done(e.data);
        worker.onerror = () => done("SQLite failed to load. Reload and retry.");
        worker.postMessage(sql.value);
      });
      bench.append(
        el(
          "p",
          "Five fictional tickets with id, team and minutes. A NULL duration means open. Compare COUNT(*) with COUNT(minutes) to see why it matters.",
        ),
        sql,
        runSql,
        out,
        el("p", "One SELECT per run · up to 50 rows · fresh local SQLite database."),
      );
    },
  ],
  [
    "Samples",
    "Validate a new sample ID",
    () => {
      const sample = el("input"),
        out = el("p"),
        used = new Set(["LAB-007", "LAB-008"]);
      sample.value = "lab-007";
      sample.maxLength = 32;
      sample.setAttribute("aria-label", "Sample ID");
      bench.append(
        el(
          "p",
          "LAB-007 and LAB-008 already exist. Try variations of case or spacing, then register a new ID.",
        ),
        sample,
        btn("Register", () => {
          const id = sample.value.trim().toUpperCase();
          out.textContent = !/^LAB-\d{3}$/.test(id)
            ? "Use LAB and three digits, like LAB-009."
            : used.has(id)
              ? "Duplicate after normalization. No new record."
              : "Registered " + id + " in memory.";
          if (/^LAB-\d{3}$/.test(id)) used.add(id);
        }),
        out,
      );
    },
  ],
  [
    "Outage",
    "Three teams report a service failure",
    () =>
      decision(
        "The failures started after a release. Monitoring confirms elevated errors. A tested rollback is available.",
        [
          [
            "Wait for more tickets",
            "The reports already span teams. Start an incident record and assign an owner.",
          ],
          [
            "Coordinate recovery",
            "Good call. Record impact, assign an incident lead, communicate the next update and follow the approved rollback. Confirm error rates recover.",
          ],
          [
            "Close after rollback",
            "Recovery needs a technical check and user confirmation. Record the timeline before closing.",
          ],
        ],
      ),
  ],
  [
    "Strategy",
    "Pit now or stay out?",
    () => {
      const slider = el("input"),
        out = el("pre"),
        l = el("label", "Time lost in the pits · seconds");
      slider.type = "range";
      slider.min = 10;
      slider.max = 35;
      slider.value = 20;
      l.append(slider);
      const tyre = select3("Fresh compound", ["Soft", "Medium"], calc);
      function calc() {
        const gain = tyre.selectedIndex ? 1.45 : 2.1,
          wear = tyre.selectedIndex ? 0.04 : 0.14;
        const total = 12 * gain - wear * 66,
          delta = total - slider.value;
        out.textContent =
          "Pit loss " +
          slider.value +
          " s · pace gain " +
          total.toFixed(2) +
          " s\n" +
          (delta > 0 ? "Pit" : "Stay out") +
          " by " +
          Math.abs(delta).toFixed(2) +
          " s";
      }
      slider.oninput = calc;
      bench.append(
        l,
        out,
        el(
          "p",
          "A fictional 12-lap stint. Soft starts 2.10 s faster and loses 0.14 s of advantage per lap. Medium starts 1.45 s faster and loses 0.04 s. Traffic and cautions are excluded.",
        ),
      );
      calc();
    },
  ],
];
labs3.forEach(([name, title, build], i) => {
  const b = btn(name, () => {
    for (const x of one("#exercises").children) x.setAttribute("aria-pressed", x === b);
    bench.replaceChildren(el("small", "Exercise 0" + (i + 1) + " / 08"), el("h3", title));
    build();
  });
  one("#exercises").append(b);
  if (i === 0) b.click();
});

(() => {
  "use strict";
  const $ = (id) => document.getElementById(id),
    page = $("page");
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (x) => "&#" + x.charCodeAt(0) + ";");
  const scopes = {
    Warehouse: "Shipping",
    Quality: "Release",
    Finance: "Payments",
    Technology: "Helpdesk",
  };
  const groups = [
    ...Object.values(scopes),
    "Purchasing",
    "Domain Admins",
    "Audit readers",
  ];
  const pages = {
    home: "Operations",
    lifecycle: "Employee lifecycle",
    ad: "Active Directory",
    access: "Access requests",
    gpo: "Group Policy",
    grc: "Risk & compliance",
    audit: "IT audit",
    log: "Evidence log",
  };
  const key = "juniper-corp-1",
    operators = ["IT operator", "Data owner", "Auditor"];
  function fresh() {
    const staff = [
      ["J17", "Maya Shah", "Warehouse", ["Shipping"], true, false, "W4", true],
      [
        "J18",
        "Theo Reed",
        "Warehouse",
        ["Shipping", "Release"],
        true,
        false,
        "W5",
        false,
      ],
      ["J20", "Nora Lee", "Quality", ["Release"], true, false, "Q1", true],
      [
        "J24",
        "Jordan Kim",
        "Technology",
        ["Helpdesk", "Domain Admins"],
        true,
        false,
        "T4",
        true,
      ],
      [
        "J32",
        "Sam Roy",
        "Finance",
        ["Payments", "Purchasing"],
        true,
        false,
        "F8",
        true,
      ],
      ["J38", "Sofia Diaz", "Quality", ["Release"], true, true, "Q7", false],
      ["J41", "Alex Hall", "Technology", ["Helpdesk"], true, false, "T9", true],
      ["J52", "Imani Bell", "Finance", ["Payments"], true, false, "F1", true],
    ];
    return {
      staff: staff.map(
        ([id, name, ou, groups, active, left, device, encrypted]) => ({
          id,
          name,
          ou,
          groups,
          active,
          left,
          device,
          encrypted,
        }),
      ),
      policies: {
        Domain: 20,
        Warehouse: 0,
        Finance: 10,
        Technology: 10,
        Quality: 5,
      },
      requests: [],
      events: [],
      findings: [],
      tests: [],
      plans: {},
      revision: 0,
    };
  }
  let db = fresh(),
    permanent = true,
    person = "J38",
    scope = "Domain",
    rev = 0;
  try {
    db = JSON.parse(localStorage.getItem(key)) || db;
    rev = db.revision;
  } catch {
    permanent = false;
  }
  const role = () => $("role").value,
    employee = (id) => db.staff.find((x) => x.id === id),
    enabled = () => db.staff.filter((x) => x.active);
  const policy = (p) => db.policies[p.ou] || db.policies.Domain;
  function check() {
    return [
      [
        "AC-01",
        "Departed staff have no access",
        "People operations",
        5,
        enabled().filter((x) => x.left),
        "Disable the account, revoke memberships and recover the device.",
      ],
      [
        "AC-02",
        "Separate purchasing from payment",
        "Controller",
        5,
        enabled().filter(
          (x) =>
            x.groups.includes("Purchasing") && x.groups.includes("Payments"),
        ),
        "Remove either conflicting entitlement.",
      ],
      [
        "AC-03",
        "Restrict elevated privileges",
        "IT manager",
        5,
        enabled().filter((x) => x.groups.includes("Domain Admins")),
        "Remove standing administrator access from standard accounts.",
      ],
      [
        "AC-04",
        "Limit release to Quality",
        "Quality lead",
        4,
        enabled().filter(
          (x) => x.ou !== "Quality" && x.groups.includes("Release"),
        ),
        "Revoke the release group or correct the assigned department.",
      ],
      [
        "EP-01",
        "Lock idle workstations within 10 minutes",
        "Endpoint team",
        3,
        enabled().filter((x) => policy(x) > 10),
        "Review inherited lock times under Group Policy.",
      ],
      [
        "EP-02",
        "Encrypt assigned devices",
        "Endpoint team",
        4,
        db.staff.filter((x) => x.device && !x.encrypted),
        "Complete encryption or recover the device.",
      ],
      [
        "IT-01",
        "Recover equipment after departure",
        "Asset manager",
        3,
        db.staff.filter((x) => x.left && x.device),
        "Return the device to inventory.",
      ],
    ].map(([id, name, owner, impact, bad, help]) => ({
      id,
      name,
      owner,
      impact,
      help,
      ids: bad.map((x) => x.id),
      score: impact * Math.min(5, bad.length + 1) * (bad.length ? 1 : 0),
    }));
  }
  const pending = () => db.requests.filter((x) => !x.decision);
  const btn = (text, id, cls = "") =>
    '<button type=button data-act="' +
    esc(id) +
    '" class="' +
    cls +
    '">' +
    esc(text) +
    "</button>";
  const card = (title, body) =>
    "<article class=card><h2>" + esc(title) + "</h2>" + body + "</article>";
  const chip = (v, warning = false) =>
    '<span class="pill ' + (warning ? "warn" : "") + '">' + esc(v) + "</span>";
  const line = (a, b, c = "") =>
    "<div class=line><div><strong>" +
    esc(a) +
    "</strong><p>" +
    esc(b) +
    "</p></div>" +
    c +
    "</div>";
  const field = (name, label, values, v) =>
    "<label>" +
    label +
    '<select name="' +
    name +
    '" id="' +
    name +
    '">' +
    values
      .map((x) => {
        let [id, title] = Array.isArray(x) ? x : [x, x];
        return (
          '<option value="' +
          esc(id) +
          '" ' +
          (v === id ? "selected" : "") +
          ">" +
          esc(title) +
          "</option>"
        );
      })
      .join("") +
    "</select></label>";
  const note = (text = "Reason") =>
    "<label>" +
    text +
    '<input name=note required maxlength=180 pattern=".*\\S.*" placeholder="Use practice references only"></label>';
  const submit = (text) => "<button class=primary>" + text + "</button>";
  function assert(b, text) {
    if (!b) throw Error(text);
  }
  function allow(n) {
    assert(
      role() === operators[n],
      "Switch to " + operators[n] + " for this action.",
    );
  }
  function go(k) {
    if (location.hash === "#" + k) render();
    else location.hash = k;
  }
  function commit(what, detail, fn) {
    let now = new Date().toISOString();
    if (permanent) {
      try {
        const previous = JSON.parse(localStorage.getItem(key));
        if ((previous?.revision || 0) !== rev) {
          db = previous || fresh();
          rev = db.revision;
          render();
          throw Error(
            "Another tab changed the company. Review the updated record first.",
          );
        }
      } catch (e) {
        if (e.message.startsWith("Another")) throw e;
        permanent = false;
      }
    }
    const old = structuredClone(db);
    try {
      fn(now);
      db.revision++;
      rev = db.revision;
      db.events.push({
        ref: "EV-" + String(rev).padStart(3, "0"),
        at: now,
        actor: role(),
        action: what,
        detail,
      });
    } catch (e) {
      db = old;
      throw e;
    }
    try {
      localStorage.setItem(key, JSON.stringify(db));
    } catch {
      permanent = false;
    }
    render();
    $("status").textContent = "Recorded · " + what;
  }
  function describeRole() {
    $("roleHint").textContent = [
      "IT operator · Manage devices, directory changes and requests.",
      "Data owner · Approve access or reject it and plan remediation.",
      "Auditor · Test controls and record independent findings.",
    ][$("role").selectedIndex];
  }
  $("role").onchange = describeRole;
  describeRole();

  function lifecycle() {
    const p = employee(person) || db.staff[0];
    person = p.id;
    const exceptions = check().filter(c => c.ids.includes(person));
    const pendingAccess = pending().filter(r => r.who === person).length;
    const cleared = p.left && !p.device && !p.active && !p.groups.length;
    const canDeploy = p.active && !p.left && p.device && p.encrypted && policy(p) <= 10;
    const deployment = db.deployments?.find(d => d.person === p.id && d.device === p.device);
    return field("person", "Review employee", db.staff.map(x => [x.id, x.id + " · " + x.name]), person) +
      '<p>Use this directory to rehearse a change. Shift cases open separate practice records. Keep credentials out of all notes.</p>' +
      card("Identity & equipment",
        line(p.name, p.id + " · " + p.ou + " · " + (p.active ? "Enabled" : "Disabled"), btn("Manage identity", "go:ad")) +
        line(p.device || "No device", p.device ? (p.encrypted ? "Encrypted" : "Encryption pending") : "No active assignment", btn("Check policy", "go:gpo")) +
        line("Access review", (p.groups.join(", ") || "No groups") + " · " + pendingAccess + " pending", btn("Review requests", "go:access"))) +
      card("Deployment rehearsal",
        line("Idle lock · " + policy(p) + " min", canDeploy ? "Eligible for a pilot on this device." : "Require an active employee, encrypted device and a lock time of 10 minutes or less.") +
        (deployment ? line("Latest change", deployment.change + " · " + deployment.outcome + " · " + deployment.at) : "") +
        (canDeploy ? '<form id="pilot"><label>Change ID<input name="change" required pattern="CHG-[0-9]{1,8}" placeholder="CHG-104"></label>' +
          field("outcome", "Pilot result", ["Installed and checked", "Rolled back"]) +
          note("Test result or rollback reference") + submit("Record pilot") + "</form>" : "")) +
      card("Departure & control review",
        line(p.left ? "Departure recorded" : "Still employed", cleared ? "Device returned and directory access cleared." : "Record departure, revoke access and recover equipment in Active Directory.", btn("Review directory", "go:ad")) +
        line("Control exceptions", exceptions.map(c => c.id).join(", ") || "None in this snapshot", btn("View risks", "go:grc")) +
        line("Independent test", "Switch to Auditor to test the control and retain a snapshot.", btn("Open IT audit", "go:audit"))) +
      card("Practice a shift", '<div class="actions"><a href="./#1">Onboarding</a><a href="./#7">Network outage</a><a href="./#2">SOC investigation</a><a href="./#6">Offboarding</a><a href="../apps/desk/">Shift Desk</a></div>');
  }
  function home() {
    const controls = check(),
      fail = controls.filter((x) => x.score),
      open = db.findings.filter((x) => !x.closed),
      jobs = handoffs();
    const next = open.length
      ? "Retest the open findings."
      : fail.length
        ? "Can a former employee still sign in?"
        : "Review the latest evidence.";
    return (
      "<div class=strip>" +
      [
        [enabled().length, "Active accounts", "ad"],
        [pending().length, "Pending requests", "access"],
        [fail.length, "Failed controls", "grc"],
        [open.length, "Open findings", "audit"],
      ]
        .map(
          ([n, label, k]) =>
            '<button data-act="go:' +
            k +
            '"><b>' +
            n +
            "</b>" +
            label +
            "</button>",
        )
        .join("") +
      '</div><article class="card hero"><small>Quarterly access review</small><h2>' +
      next +
      "</h2><p>Start as Auditor. Test AC-01, switch to IT operator to remove access, then retest as Auditor. Each decision leaves evidence.</p>" +
      btn("Open audit workspace", "go:audit") +
      "</article><div class=grid>" +
      card(
        "Control health",
        '<progress max="' +
          controls.length +
          '" value="' +
          (controls.length - fail.length) +
          '"></progress><p>' +
          (controls.length - fail.length) +
          " of " +
          controls.length +
          " controls pass</p>" +
          fail
            .map((c) =>
              line(
                c.id,
                c.name,
                btn(c.ids.length + " exceptions", "control:" + c.id),
              ),
            )
            .join("") +
          btn("Risk register", "go:grc"),
      ) +
      card(
        "Service desk",
        "<p>Continue a case or review its handoff in the audit workspace.</p>" +
          [
            "First shift",
            "Suspicious login",
            "Short count",
            "Cold chain",
            "Restore drill",
            "Last day",
            "Site outage",
            "Privacy review",
          ]
            .map((n, i) =>
              line(
                n,
                (jobs[i]?.length || 0) + " checks recorded",
                '<a href="./#' + (i + 1) + '">Open ↗</a>',
              ),
            )
            .join(""),
      ) +
      "</div>" +
      card("Latest activity", history(4))
    );
  }
  function handoffs() {
    try {
      return JSON.parse(localStorage.getItem("juniper1")) || {};
    } catch {
      return {};
    }
  }
  function ad() {
    const p = employee(person) || db.staff[0];
    person = p.id;
    return (
      "<div class=actions>" +
      field(
        "person",
        "Directory · " + db.staff.length + " people",
        db.staff.map((x) => [x.id, x.id + " · " + x.name]),
        person,
      ) +
      '<label>Filter<input id=filter placeholder="Name, group or device"></label></div><div class=grid>' +
      card(
        p.name,
        chip(p.left ? "Departed" : p.ou, p.left) +
          " " +
          chip(p.active ? "Enabled" : "Disabled", p.active && p.left) +
          "<p><code>CN=" +
          esc(p.id) +
          ",OU=" +
          p.ou +
          ",DC=juniper,DC=test</code></p>" +
          line(
            "Workstation",
            p.device
              ? p.device + " · " + (p.encrypted ? "Encrypted" : "Unencrypted")
              : "Returned",
            p.device ? btn("Return", "return") : "",
          ) +
          (p.device && !p.encrypted ? btn("Apply encryption", "encrypt") : "") +
          line(
            "Effective lock",
            policy(p) +
              " min · " +
              (db.policies[p.ou] ? p.ou : "Domain default"),
            btn("Policy", "go:gpo"),
          ) +
          "<h3>Group memberships</h3>" +
          p.groups
            .map((g) => line(g, scopeFor(g), btn("Revoke", "drop:" + g)))
            .join("") +
          "<div class=actions>" +
          (p.active
            ? btn("Disable & revoke", "disable", "danger") +
              (!p.left ? btn("Mark departure", "leave") : "")
            : !p.left
              ? btn("Enable", "enable")
              : "") +
          "</div>" +
          (!p.left
            ? "<form id=move>" +
              field(
                "ou",
                "Move to organizational unit",
                Object.keys(scopes),
                p.ou,
              ) +
              submit("Transfer & reset access") +
              "</form>"
            : "") +
          "<p>Transfers remove old memberships. Request new access separately.</p>",
      ) +
      card(
        "People",
        "<div id=people>" +
          db.staff
            .map(
              (x) =>
                '<div data-search="' +
                esc(
                  [x.name, x.id, x.ou, ...x.groups, x.device]
                    .join(" ")
                    .toLowerCase(),
                ) +
                '">' +
                line(
                  x.name,
                  x.id +
                    " · " +
                    x.ou +
                    " · " +
                    (x.active ? "Enabled" : "Disabled"),
                  btn("Inspect", "person:" + x.id),
                ) +
                "</div>",
            )
            .join("") +
          "</div>",
      ) +
      "</div>" +
      card(
        "New starter",
        "<form id=hire><div class=actions><label>Fictional name<input name=staff required maxlength=48></label>" +
          field("dept", "Department", Object.keys(scopes)) +
          '<label>Device ID<input name=device required maxlength=18 pattern="[A-Za-z0-9]+"></label>' +
          submit("Create disabled account") +
          "</div></form><p>Encrypt the device before enabling the account.</p>",
      )
    );
  }
  function scopeFor(g) {
    return {
      Shipping: "Warehouse dispatch",
      Release: "Quality sign-off",
      Payments: "Issue payments",
      Purchasing: "Raise purchase orders",
      Helpdesk: "Support queue",
      "Audit readers": "Read evidence",
      "Domain Admins": "Restricted privilege",
    }[g];
  }
  function restriction(p, g) {
    if (!p?.active || p.left) return "Account is disabled or departed.";
    if (p.groups.includes(g)) return "Membership already exists.";
    if (g === "Domain Admins")
      return "Standing administrator access is blocked.";
    if (g === "Release" && p.ou !== "Quality")
      return "Release requires a Quality assignment.";
    if (
      (g === "Payments" && p.groups.includes("Purchasing")) ||
      (g === "Purchasing" && p.groups.includes("Payments"))
    )
      return "Purchasing and payment duties must stay separate.";
    if (["Shipping", "Payments", "Helpdesk"].includes(g) && scopes[p.ou] !== g)
      return "The requested access is outside this department.";
    return "";
  }
  function access() {
    return (
      card(
        "Request a group",
        "<p>IT submits the business need. A data owner reviews it against the current directory.</p><form id=request>" +
          field(
            "who",
            "Employee",
            enabled()
              .filter((x) => !x.left)
              .map((x) => [x.id, x.name + " · " + x.ou]),
            person,
          ) +
          field("group", "Security group", groups) +
          note("Business need") +
          submit("Send for approval") +
          "</form>",
      ) +
      card(
        "Approval queue",
        db.requests
          .slice()
          .reverse()
          .map((r) => {
            const hold = restriction(employee(r.who), r.group);
            return line(
              r.id + " · " + r.who + " / " + r.group,
              r.note + (hold && !r.decision ? " · " + hold : ""),
              r.decision
                ? chip(r.decision)
                : btn("Approve", "approve:" + r.id) +
                    btn("Reject", "reject:" + r.id),
            );
          })
          .join("") || "No requests yet.",
      )
    );
  }
  function gpo() {
    const rows = ["Domain", ...Object.keys(scopes)];
    return (
      card(
        "Workstation lock",
        "<p>Organizational unit settings override the domain default. EP-01 requires a lock within ten minutes.</p><form id=policy>" +
          field("scope", "Scope", rows, scope) +
          field(
            "minutes",
            "Idle timeout",
            [
              scope === "Domain" ? null : [0, "Inherit domain"],
              ...[5, 10, 15, 20, 30].map((n) => [n, n + " minutes"]),
            ].filter(Boolean),
            db.policies[scope],
          ) +
          "<div id=impact></div>" +
          note("Change record") +
          submit("Apply policy") +
          "</form>",
      ) +
      card(
        "Effective policy",
        rows
          .map((k) =>
            line(
              k,
              db.policies[k]
                ? db.policies[k] + " min"
                : "Inherits " + db.policies.Domain + " min",
              btn("Edit", "scope:" + k),
            ),
          )
          .join(""),
      )
    );
  }
  function preview() {
    const s = $("scope").value,
      n = +$("minutes").value,
      changes = enabled().filter(
        (p) =>
          (p.ou === s || (s === "Domain" && !db.policies[p.ou])) &&
          policy(p) !== (n || db.policies.Domain),
      );
    $("impact").textContent = changes.length
      ? "Affects " + changes.map((p) => p.id).join(", ")
      : "No effective changes.";
  }
  let control = "AC-01";
  function grc() {
    const all = check().sort((a, b) => b.score - a.score),
      c = all.find((r) => r.id === control),
      plan = db.plans[c.id];
    return (
      "<p>Internal policy register · Impact × exposure, scored from 0 to 25. A treatment plan leaves the underlying exception visible.</p><div class=grid>" +
      card(
        "Risk register",
        all
          .map((x) =>
            line(
              x.id + " · " + x.name,
              x.owner + " · " + x.ids.length + " exceptions",
              btn(
                x.score + " / 25",
                "control:" + x.id,
                x.id === control ? "primary" : "",
              ),
            ),
          )
          .join(""),
      ) +
      card(
        c.id + " · " + c.name,
        chip(c.score ? "Action required" : "Passing", c.score) +
          "<p>" +
          c.help +
          "</p>" +
          c.ids
            .map((id) =>
              line(id, employee(id).name, btn("Inspect", "person:" + id)),
            )
            .join("") +
          (c.id === "EP-01" ? btn("Open Group Policy", "go:gpo") : "") +
          line("Accountable owner", c.owner) +
          (plan ? line(plan.treatment + " by " + plan.due, plan.note) : "") +
          "<form id=plan>" +
          field("treatment", "Treatment", [
            "Mitigate",
            "Avoid",
            "Review exception",
          ]) +
          "<label>Due date<input type=date name=due required></label>" +
          note("Owner action") +
          submit("Record plan") +
          "</form>" +
          btn("Open audit", "go:audit"),
      ) +
      "</div>"
    );
  }
  function audit() {
    const c = check().find((x) => x.id === control),
      issues = db.findings.filter((x) => !x.closed);
    const cases = Object.entries(handoffs()).flatMap(([id, rows]) =>
      rows.map((r, i) => ["JD-0" + (+id + 1) + " / " + (i + 1), r]),
    );
    return (
      "<div class=grid>" +
      card(
        "Control testing",
        "<form id=test>" +
          field(
            "control",
            "Select a test",
            check().map((x) => [x.id, x.id + " · " + x.name]),
            control,
          ) +
          "<p>" +
          esc(c.help) +
          "</p>" +
          chip(
            c.ids.length ? c.ids.join(" · ") : "No current exceptions",
            c.ids.length,
          ) +
          "<p>Test the full population. Failures open a finding. A passing retest closes it.</p>" +
          field("evidence", "Attach a shift record", [
            ["", "Directory snapshot only"],
            ...cases.map(([k, r]) => [k, k + " · " + r.team]),
          ]) +
          note("Auditor observation") +
          submit("Run test & sign") +
          "</form>",
      ) +
      card(
        "Open findings",
        issues
          .map((x) =>
            line(
              x.id + " · " + x.control,
              x.owner + " · " + x.ids.join(", "),
              btn("Review", "control:" + x.control),
            ),
          )
          .join("") ||
          "No open findings. Run a control test to capture evidence.",
      ) +
      "</div>" +
      card(
        "Workpapers",
        db.tests
          .slice()
          .reverse()
          .map(
            (t) =>
              "<details><summary>" +
              esc(
                t.id +
                  " · " +
                  t.control +
                  " · " +
                  (t.ids.length ? "Failed" : "Passed") +
                  " · " +
                  t.at.slice(0, 10),
              ) +
              "</summary><p>" +
              esc(t.note) +
              "</p><p>" +
              esc(t.attachment || "Directory snapshot") +
              "</p>" +
              t.population
                .map((x) =>
                  line(
                    x.id,
                    x.ou +
                      " · " +
                      (x.active ? "Enabled" : "Disabled") +
                      " · " +
                      (x.groups.join(", ") || "No groups") +
                      " · " +
                      x.lock +
                      " min · " +
                      (x.device || "No device") +
                      " · " +
                      (x.encrypted ? "Encrypted" : "No encryption recorded"),
                    chip(
                      t.ids.includes(x.id) ? "Exception" : "Clear",
                      t.ids.includes(x.id),
                    ),
                  ),
                )
                .join("") +
              "</details>",
          )
          .join("") || "Your signed tests will appear here.",
      ) +
      "<div class=actions>" +
      btn("Export evidence", "export") +
      btn("Print report", "print") +
      "</div>"
    );
  }
  function history(n) {
    return (
      db.events
        .slice()
        .reverse()
        .slice(0, n)
        .map((e) =>
          line(
            e.ref + " · " + e.action,
            e.actor + " · " + e.at + " · " + e.detail,
          ),
        )
        .join("") || "No changes recorded."
    );
  }
  function log() {
    return card(
      "Change history",
      "<p>Local training record. Role switching simulates separation of duties.</p><div class=actions>" +
        btn("Export evidence", "export") +
        btn("Reset company", "reset", "danger") +
        "</div>" +
        history(db.events.length),
    );
  }
  function render() {
    const view = Object.hasOwn(pages, location.hash.slice(1))
      ? location.hash.slice(1)
      : "home";
    $("name").textContent = pages[view];
    $("status").textContent = "";
    if (!permanent) $("local").textContent = "Temporary browser session";
    const nav = document.querySelector("nav");
    nav.innerHTML = Object.entries(pages)
      .map(([k, v]) => btn(v, "go:" + k))
      .join("");
    const selected = nav.querySelector('[data-act="go:' + view + '"]');
    selected.setAttribute("aria-current", "page");
    nav.scrollLeft = selected.offsetLeft - nav.offsetLeft;
    // Call only explicitly named renderers, even for a malformed URL fragment.
    let content;
    switch (view) {
      case "lifecycle": content = lifecycle(); break;
      case "ad": content = ad(); break;
      case "access": content = access(); break;
      case "gpo": content = gpo(); break;
      case "grc": content = grc(); break;
      case "audit": content = audit(); break;
      case "log": content = log(); break;
      default: content = home();
    }
    page.innerHTML = content;
    if ($("impact")) preview();
  }
  function handle(fn) {
    try {
      fn();
    } catch (e) {
      $("status").textContent = e.message;
      $("status").scrollIntoView({ block: "nearest" });
    }
  }
  document.onclick = (e) =>
    handle(() => {
      const act = e.target.closest("button")?.dataset.act;
      if (!act) return;
      const [k, v] = act.split(":"),
        p = employee(person);
      if (k === "go") return go(v);
      if (k === "person") {
        person = v;
        return go("ad");
      }
      if (k === "control") {
        control = v;
        return go("grc");
      }
      if (k === "scope") {
        scope = v;
        return go("gpo");
      }
      if (k === "reset") return document.querySelector("dialog").showModal();
      if (k === "print") return print();
      if (k === "export") {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(
          new Blob(
            [
              JSON.stringify(
                { ...db, schema:"juniper-audit/1", mode:"practice", source:"juniper", asOf:new Date().toISOString(), controls:check() },
                null,
                2,
              ),
            ],
            { type: "application/json" },
          ),
        );
        a.download = "Juniper-audit.json";
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
        return;
      }
      if (["approve", "reject"].includes(k)) {
        allow(1);
        const r = pending().find((x) => x.id === v);
        assert(r, "Already reviewed.");
        const target = employee(r.who),
          block = restriction(target, r.group);
        if (k === "approve") assert(!block, block);
        return commit(
          k === "approve" ? "Access granted" : "Access denied",
          v + " · " + r.who + " / " + r.group,
          () => {
            r.decision = k === "approve" ? "Granted" : "Denied";
            if (k === "approve") target.groups.push(r.group);
          },
        );
      }
      allow(0);
      const actions = {
        drop: () => (p.groups = p.groups.filter((x) => x !== v)),
        disable: () => {
          p.active = false;
          p.groups = [];
        },
        enable: () => {
          assert(
            !p.left && p.encrypted && p.device,
            "An assigned, encrypted device is required.",
          );
          p.active = true;
        },
        leave: () => (p.left = true),
        encrypt: () => (p.encrypted = true),
        return: () => {
          p.device = null;
          p.encrypted = false;
          p.active = false;
          p.groups = [];
        },
      };
      if (actions[k])
        commit(
          {
            drop: "Group removed",
            disable: "Disabled & access revoked",
            enable: "Account enabled",
            leave: "Departure recorded",
            encrypt: "Device encrypted",
            return: "Device recovered & access revoked",
          }[k],
          p.id + " · " + (v || p.device || p.ou),
          actions[k],
        );
    });
  page.onsubmit = (e) => {
    e.preventDefault();
    handle(() => {
      const f = Object.fromEntries(new FormData(e.target)),
        k = e.target.id;
      allow(k === "test" ? 2 : k === "plan" ? 1 : 0);
      if (k === "pilot") {
        const p = employee(person);
        assert(p && p.active && !p.left && p.device && p.encrypted && policy(p) <= 10, "Recheck readiness.");
        assert(/^CHG-[0-9]{1,8}$/.test(f.change) && !db.deployments?.some(d => d.change === f.change), "Choose an unused change ID.");
        assert(["Installed and checked", "Rolled back"].includes(f.outcome) && f.note.trim(), "Record a result and evidence.");
        commit("Deployment rehearsal", [p.id,p.device,f.change,f.outcome].join(" · "), at => {
          db.deployments ??= [];
          db.deployments.unshift({person:p.id,device:p.device,change:f.change,outcome:f.outcome,note:f.note.trim(),at});
        });
        return;
      }
      if (k === "hire") {
        assert(
          f.staff.trim() &&
            !db.staff.some((x) => x.device === f.device.toUpperCase()),
          "Use a name and an unassigned device ID.",
        );
        person = "J" + (100 + db.staff.length);
        commit("User created", person + " · " + f.dept, () =>
          db.staff.push({
            id: person,
            name: f.staff.trim(),
            ou: f.dept,
            groups: [],
            active: false,
            left: false,
            device: f.device.toUpperCase(),
            encrypted: false,
          }),
        );
      }
      if (k === "move") {
        const p = employee(person);
        assert(p.ou !== f.ou, "Select a different department.");
        commit("Transfer", p.id + " · " + p.ou + " → " + f.ou, () => {
          p.ou = f.ou;
          p.groups = [];
        });
      }
      if (k === "request") {
        assert(
          f.who &&
            !pending().some((r) => r.group === f.group && r.who === f.who),
          "Choose an eligible user with no duplicate request.",
        );
        commit("Access requested", f.who + " / " + f.group, () =>
          db.requests.push({ id: "REQ-" + (db.requests.length + 1), ...f }),
        );
      }
      if (k === "policy") {
        assert(
          +$("minutes").value !== db.policies[scope],
          "Choose a new timeout.",
        );
        commit(
          "Policy changed",
          scope +
            " · " +
            db.policies[scope] +
            " → " +
            f.minutes +
            " min · " +
            f.note,
          () => (db.policies[scope] = +f.minutes),
        );
      }
      if (k === "plan")
        commit(
          "Risk treatment",
          control + " · " + f.treatment + " · " + f.note,
          () => (db.plans[control] = f),
        );
      if (k === "test") {
        const c = check().find((x) => x.id === control),
          issue = db.findings.find((x) => !x.closed && x.control === control);
        let attachment = "";
        if (f.evidence) {
          const [i, j] = f.evidence.match(/\d+/g).map(Number),
            row = handoffs()[i - 1]?.[j - 1];
          assert(row, "Refresh the case list.");
          attachment = f.evidence + " · " + row.choice + " " + row.note;
        }
        commit(
          c.ids.length ? "Finding recorded" : "Control passed",
          c.id + " · " + f.note,
          (at) => {
            const id = "WP-" + (db.tests.length + 1);
            db.tests.push({
              id,
              control,
              at,
              ids: c.ids,
              attachment,
              note: f.note,
              population: db.staff.map((x) =>
                structuredClone({ ...x, lock: policy(x) }),
              ),
            });
            if (c.ids.length) {
              if (issue) issue.ids = c.ids;
              else
                db.findings.push({
                  id: "F-" + (db.findings.length + 1),
                  control,
                  owner: c.owner,
                  ids: c.ids,
                  opened: id,
                });
            } else if (issue) issue.closed = id;
          },
        );
      }
    });
  };
  page.oninput = (e) => {
    if (e.target.id === "filter")
      for (const line of document.querySelectorAll("[data-search]"))
        line.hidden = !line.dataset.search.includes(
          e.target.value.toLowerCase(),
        );
    if (e.target.id === "minutes") preview();
  };
  page.onchange = (e) => {
    if (e.target.id === "person") {
      person = e.target.value;
      render();
    }
    if (e.target.id === "scope") {
      scope = e.target.value;
      render();
    }
    if (e.target.id === "control") {
      control = e.target.value;
      render();
    }
  };
  document.querySelector("dialog").onclose = (e) => {
    if (e.target.returnValue === "reset") {
      e.target.returnValue = "";
      db = fresh();
      person = "J38";
      try {
        localStorage.removeItem(key);
      } catch {}
      rev = 0;
      go("home");
    }
  };
  window.onhashchange = render;
  render();
})();

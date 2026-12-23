// Each row carries the tool, observation, safe action, alternative and recovery hint.
const tools = {
  on: ["Employee setup", "apps/onboarding/"],
  ticket: ["Shift Desk", "apps/desk/"],
  net: ["Packet path", "work/network/path.html"],
  watch: ["Latency Watch", "apps/monitor/"],
  stock: ["Lot Ledger", "apps/inventory/"],
  quality: ["Lab validation", "apps/samples/"],
  backup: ["Recovery", "apps/assurance/"],
  soc: ["SOC timeline", "work/soc/case.html"],
  bi: ["Service report", "work/bi/review.html"],
  consent: ["Consent inspector", "apps/consent/"],
  it: ["Support inbox", "work/tools/inbox.html"],
};
const closeStep = [
  "bi",
  "Of 12 tickets, 9 met target, one missed and two are still open. Which number belongs on the closed-ticket report?",
  "90% · 9 of 10 closed",
  "75% · 9 of 12 total",
  "Check which cases have a final outcome.",
];
const routes = [
  [
    "First shift",
    [
      "on",
      "Operator J17 starts today. Device W4 is free, shipping access is approved and admin access is pending.",
      "Assign W4 and shipping access only",
      "Clone the shift lead’s permissions",
      "Who signed off on elevated access?",
    ],
    [
      "ticket",
      "W4 is ready but scanner SC8 stopped syncing at 09:12. Three lanes are waiting.",
      "Open a priority incident for SC8 and link W4",
      "Close setup and wait for another report",
      "The impact now extends to three lanes.",
    ],
    [
      "net",
      "SC8 reaches its gateway. The scanner subnet lacks a route to the inventory service. Other clients still work.",
      "Restore the approved route for the scanner subnet",
      "Replace W4",
      "The failure follows the subnet.",
    ],
    [
      "stock",
      "SC8 is back online. Scan history shows the same receipt twice, with one transaction ID.",
      "Check the ledger and confirm one posted receipt",
      "Post the receipt again",
      "A retry must not change the quantity twice.",
    ],
    closeStep,
  ],
  [
    "Suspicious login",
    [
      "soc",
      "A new-device login follows repeated denials. J17 confirms they were off shift.",
      "Preserve timestamps and escalate for session containment",
      "Clear the alert as a forgotten password",
      "The account owner denies the session.",
    ],
    [
      "it",
      "Access was revoked. An unverified caller requests a reset.",
      "Verify identity through the approved channel",
      "Send a reset to the caller’s new address",
      "Use a channel already on record.",
    ],
  ],
  [
    "Short count",
    [
      "stock",
      "The ledger shows 42 units, the shelf has 39. Dispatch needs 40.",
      "Hold allocation and request a second count",
      "Release 40 against the ledger",
      "The shelf cannot fill this order.",
    ],
    [
      "quality",
      "Three units are in sample retention. Their signed record is missing from the warehouse view.",
      "Reconcile the transfer and report 39 available",
      "Mark the three as lost",
      "Look at the retention record.",
    ],
  ],
  [
    "Cold chain",
    [
      "stock",
      "Lot A expires tonight. Delivery is tomorrow. Lot B has six months left and a quality hold.",
      "Block both and request a replacement",
      "Ship B because it lasts longer",
      "A quality hold overrides shelf life.",
    ],
    [
      "quality",
      "A replacement arrives with a missing temperature interval.",
      "Keep it quarantined pending documented review",
      "Assume the missing period passed",
      "Missing evidence must stay visible.",
    ],
  ],
  [
    "Restore drill",
    [
      "backup",
      "A restored export opens, but its digest differs from the signed manifest.",
      "Isolate it and restore a verified copy",
      "Promote the readable export",
      "Opening a file is only one check.",
    ],
    [
      "quality",
      "The second copy matches. Its sample count is 198 while the control total is 200.",
      "Keep recovery open and check the snapshot date",
      "Return the system to service",
      "A valid backup can still be too old.",
    ],
  ],
  [
    "Last day",
    [
      "ticket",
      "A contractor leaves today with an active laptop and shared queue.",
      "Transfer the queue and record asset return",
      "Delete the account and its queue",
      "Who owns the open cases tomorrow?",
    ],
    [
      "it",
      "Directory access is blocked, but a cloud session still works.",
      "Revoke sessions and verify access is denied",
      "Rely on the directory flag",
      "Check the session separately.",
    ],
  ],
  [
    "Site outage",
    [
      "watch",
      "Wi-Fi, wired clients and the warehouse all lose the same upstream path. Local systems remain accessible.",
      "Group reports under one upstream incident",
      "Reset every workstation",
      "Look for the common dependency.",
    ],
    [
      "net",
      "The backup link passes a ping. Shipping still times out.",
      "Verify the application route before closing",
      "Close on the first successful ping",
      "Test the actual workflow.",
    ],
    closeStep,
  ],
  [
    "Privacy review",
    [
      "consent",
      "A visitor declined analytics. A tracking request fired before consent.",
      "Gate optional requests before page load",
      "Hide the banner after the decision",
      "Inspect the order of requests.",
    ],
    [
      "soc",
      "A retest shows only essential calls after refusal.",
      "Save a redacted trace and retest withdrawal",
      "Attach raw user cookies",
      "Minimize what goes into the ticket.",
    ],
  ],
];
const $ = (id) => document.getElementById(id),
  make = (tag, text) =>
    Object.assign(document.createElement(tag), { textContent: text }),
  button = (label, onclick) =>
    Object.assign(make("button", label), { onclick });
const serviceTarget = "Identify the closed tickets and explain the denominator.";
const evidenceFor = [
  ["Record the employee ID, device and access approval.", "Name the affected lanes and the incident priority.", "Describe the route to check and how to verify it.", "Record what the transaction ID tells you.", serviceTarget],
  ["Note the sign-in pattern and why it matters.", "Record the verification method for the caller."],
  ["Compare shelf count with demand and record the difference.", "Explain the difference between retained and available stock."],
  ["Explain the release decision for each lot.", "Identify the missing evidence and the next reviewer."],
  ["Record the integrity result and the recovery action.", "Compare the restored count with the control total."],
  ["Record who takes the queue and what happens to the device.", "Explain how to verify the remaining session is closed."],
  ["Identify the signal shared by all affected users.", "Name the service that must work before closure.", serviceTarget],
  ["Compare the request time with the consent decision.", "List the calls observed and the next test without copying cookies."],
];
let active = 0,
  records = {},
  persist = true;
try {
  records = JSON.parse(localStorage.getItem("juniper1")) || {};
} catch {
  persist = false;
}
function save() {
  try {
    localStorage.setItem("juniper1", JSON.stringify(records));
  } catch {
    persist = false;
  }
}
function render() {
  active = routes.findIndex((_, i) => location.hash === "#" + (i + 1));
  if (active < 0) active = 0;
  const [name, ...steps] = routes[active],
    rows = (records[active] ??= []),
    n = rows.length;
  $("cases").replaceChildren(
    ...routes.map(([name, ...steps], i) => {
      const b = button(
        (records[i]?.length === steps.length ? "✓ " : "") + name,
        () => (location.hash = i + 1),
      );
      b.setAttribute("aria-current", active === i);
      return b;
    }),
  );
  $("cases")
    .querySelector("[aria-current=true]")
    .scrollIntoView({ block: "nearest", inline: "nearest" });
  const caseId = "JD-0" + (active + 1);
  $("title").textContent = name;
  $("plan").querySelector("ol").replaceChildren(...steps.map(([id], i) =>
    make("li", (rows[i] ? "✓ " : "") + tools[id][0] + " · " + evidenceFor[active][i])
  ));
  $("plan").open = false;
  $("progress").textContent =
    "JD-0" +
    (active + 1) +
    "   /   " +
    n +
    " of " +
    steps.length +
    " checks  ·  " +
    (persist ? "Saved on this browser" : "Temporary session");
  const task = $("task");
  task.replaceChildren();
  $("response").textContent = "";
  if (n < steps.length) {
    const [id, fact, correct, wrong, hint] = steps[n],
      [label, url] = tools[id];
    const note = make("textarea", "");
    note.placeholder = "Record your observation or attach a selection from the tool.";
    note.required = true;
    note.setAttribute("aria-describedby", "expected");
    note.maxLength = 280;
    note.setAttribute("aria-label", "Handoff note");
    const previous = rows.at(-1);
    const receipt = previous
      ? previous.team +
        " → " +
        label +
        " · " +
        previous.choice +
        " " +
        previous.note
      : "JD-0" + (active + 1) + " · " + fact;
    const draftKey = "juniper-draft-" + active + "-" + n;
    try {
      note.value = sessionStorage.getItem(draftKey) || "";
    } catch {}
    note.oninput = () => {
      try {
        sessionStorage.setItem(draftKey, note.value);
      } catch {}
    };
    const expected = make("p", evidenceFor[active][n] + " Keep personal data and passwords out of the brief.");
    expected.id = "expected";
    if (previous) task.append(make("div", receipt));
    task.append(
      make("h3", label),
      make("p", fact),
      button("Practice in " + label + " ↗", () => {
        $("direct").href = "../" + url;
        const frame = document.querySelector("iframe");
        const carry = $("carry"),
          draft = $("draft"),
          clip = $("clip");
        carry.textContent = receipt;
        draft.hidden = id !== "ticket";
        draft.disabled = clip.disabled = true;
        frame.onload = () => {
          const doc = frame.contentDocument;
          if (
            !doc ||
            doc.location.pathname !== new URL(url, location.origin).pathname
          )
            return;
          draft.disabled = clip.disabled = false;
          if (id === "on" && active === 0 && doc.querySelector("#staff"))
            doc.querySelector("#staff").value = "J17";
          draft.onclick = () => {
            const open = [...doc.querySelectorAll("#actions button")].find(
              (b) => b.textContent === "Open ticket",
            );
            if (!open) {
              carry.textContent =
                "Return to Shift Desk to prepare this incident.";
              return;
            }
            open.click();
            const form = doc.querySelector("#entry"),
              f = form.elements;
            f.id.value = "JD-0" + (active + 1) + "-" + (n + 1);
            f.subject.value = (fact + " · " + receipt).slice(0, 400);
            f.priority.value = active === 0 ? "urgent" : "normal";
            f.owner.selectedIndex = -1;
            carry.textContent =
              "Draft only. Choose an assignee or join a staff member first. Check the priority before submitting.";
            form.scrollIntoView({ block: "center" });
          };
          clip.onclick = () => {
            const text = doc.getSelection()?.toString().trim();
            if (!text) {
              carry.textContent =
                "Select text in the tool, then attach it to your handoff.";
              return;
            }
            const excerpt = "[" + label + "] " + text;
            const draftText = [note.value, excerpt].filter(Boolean).join(" ");
            if (draftText.length > 280) {
              carry.textContent =
                "Choose a shorter passage. The note holds 280 characters.";
              return;
            }
            note.value = draftText;
            note.oninput();
            carry.textContent =
              "Attached. You can edit the note back in the case.";
          };
        };
        frame.src = "../" + url;
        document.querySelector("dialog").showModal();
      }),
      expected,
      note,
    );
    const clearNote = button("Clear note", () => {
      note.value = "";
      note.oninput();
      note.focus();
    });
    clearNote.className = "clear-note";
    task.append(clearNote);
    for (const choice of (active + n) % 2 ? [wrong, correct] : [correct, wrong])
      task.append(
        button(choice, () => {
          if (choice !== correct) {
            $("response").textContent = hint;
            return;
          }
          if (!note.value.trim()) {
            $("response").textContent = "Add evidence before continuing. " + evidenceFor[active][n];
            note.focus();
            return;
          }
          try {
            sessionStorage.removeItem(draftKey);
          } catch {}
          rows.push({
            expected: evidenceFor[active][n],
            sourceId: caseId + "-" + (n + 1),
            tool: url,
            team: label,
            fact,
            choice,
            note: note.value.trim(),
            at: new Date().toISOString(),
          });
          save();
          render();
        }),
      );
  } else
    task.append(
      make("h3", "Shift signed off ✓"),
      make("p", rows.every(r => r.sourceId && r.note)
        ? "Review the decision log below, then save your handoff."
        : "Earlier record. Some entries have no evidence reference."),
      button(
        "Next case →",
        () => (location.hash = ((active + 1) % routes.length) + 1),
      ),
    );
  $("log").replaceChildren(
    ...rows.map((r) => {
      let p = make("p", "");
      p.append(
        make("strong", (r.sourceId ? r.sourceId + " · " : "") + r.team + " · " + new Date(r.at).toLocaleTimeString()),
        make("br", ""),
        r.choice + " " + r.note,
      );
      return p;
    }),
  );
  $("actions").replaceChildren(
    button("Save handoff ↓", () => {
      let a = make("a", "");
      a.href = URL.createObjectURL(
        new Blob([JSON.stringify({
          schema: "juniper-case/1", mode: "practice", source: "shift",
          caseId, complete: n === steps.length, requiredChecks: steps.length, exportedAt: new Date().toISOString(),
          name, rows, tools: steps.slice(0, rows.length).map(step => tools[step[0]][1]),
        }, null, 2)], {
          type: "application/json",
        }),
      );
      a.download = "juniper-" + (active + 1) + ".json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }),
    button("Print / PDF", () => print()),
    button("Restart case", () => {
      if (!n || confirm("Clear this case and its notes?")) {
        try {
          for (let j = 0; j < steps.length; j++)
            sessionStorage.removeItem("juniper-draft-" + active + "-" + j);
        } catch {}
        records[active] = [];
        save();
        render();
      }
    }),
  );
}
document.querySelector("dialog").onclose = () => {
  const frame = document.querySelector("iframe");
  frame.onload = null;
  frame.src = "about:blank";
  $("draft").onclick = $("clip").onclick = null;
};
window.onhashchange = () => {
  document.querySelector("dialog").close();
  render();
};
render();

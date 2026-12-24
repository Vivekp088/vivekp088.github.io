"use strict";
$("#staffImport").onclick = () => $("#load").click();
const feedback = $("#draftStatus");
let revision = 0,
  incident;
function dismiss(message) {
  revision++;
  incident = null;
  $("#useBrief").hidden = $("#dropBrief").hidden = true;
  feedback.textContent = message;
}
function parsePacket(text) {
  const d = JSON.parse(text);
  const keys =
    "schema source mode trace device minute observed ms limit required high down slow restored exportedAt".split(
      " ",
    );
  const valid = (ok) =>
    check(ok, "Invalid Latency Watch replay. Export a new incident JSON.");
  const integer = (v, max) => Number.isSafeInteger(v) && v >= 0 && v <= max;
  valid(
    d &&
      JSON.stringify(d) === text.trim() &&
      Object.keys(d).length === keys.length &&
      keys.every((k) => Object.hasOwn(d, k)) &&
      d.schema === "latency-brief/1" &&
      d.source === "latency-watch" &&
      d.mode === "replay",
  );
  valid(
    ["delay", "gap", "outage", "journal"].includes(d.trace) &&
      typeof d.device === "string" &&
      (d.trace === "journal"
        ? /^[a-z0-9][a-z0-9_.:-]{0,63}$/i.test(d.device)
        : d.device === "Lab edge"),
  );
  valid(
    integer(d.minute, d.trace === "journal" ? 1e12 : 7) &&
      integer(d.required, 5) &&
      d.required > 0 &&
      integer(d.limit, 300) &&
      d.limit >= 25 &&
      d.limit % 5 === 0 &&
      integer(d.high, d.minute + 1) &&
      [d.slow, d.down, d.restored].every((x) => typeof x === "boolean"),
  );
  const time = Date.parse(d.exportedAt);
  valid(
    Number.isFinite(time) &&
      new Date(time).toISOString() === d.exportedAt &&
      time <= Date.now() + 300000,
  );
  valid(["up", "down", "unknown"].includes(d.observed));
  if (d.observed === "up") {
    valid(
      !d.down &&
        Number.isFinite(d.ms) &&
        d.ms >= 0 &&
        d.ms <= 1e12 &&
        d.ms > d.limit === d.high > 0 &&
        (d.high < d.required || d.slow),
    );
  } else valid(d.ms === null && !d.high && (d.observed !== "down" || d.down));
  const status = d.down
    ? "Availability incident"
    : d.slow
      ? "Latency incident"
      : d.observed === "unknown"
        ? "Observation missing"
        : d.high
          ? "Watching latency"
          : d.restored
            ? "Availability restored"
            : "No open incident";
  return {
    device: d.device,
    status,
    urgent: d.down || d.slow,
    sample:
      "Minute " +
      d.minute +
      " · " +
      (d.ms === null ? d.observed : d.ms + " ms"),
    rule: "High above " + d.limit + " ms for " + d.required + " observations",
    origin: "Latency Watch · replay · " + d.trace + " · " + d.exportedAt,
  };
}
function draftNetwork(d) {
  check(
    current.state.people.some((p) => p.active),
    "Join a staff member first, then select the brief again.",
  );
  action = "ticket";
  form();
  const f = $("#entry").elements;
  f.subject.value = [d.device, d.status, d.sample, d.rule, d.origin]
    .join(" · ")
    .slice(0, 400);
  f.priority.value = d.urgent ? "urgent" : "normal";
  f.owner.selectedIndex = -1;
  dismiss(
    "Draft ready. Enter an ID, confirm the priority and choose an assignee.",
  );
  f.id.focus();
}
$("#useBrief").onclick = () => {
  try {
    if (incident) draftNetwork(incident);
  } catch (e) {
    dismiss(e.message);
  }
};
$("#dropBrief").onclick = () => dismiss("Brief discarded.");
$("#networkBrief").onchange = async (e) => {
  const file = e.target.files[0];
  e.target.value = "";
  dismiss("Reading…");
  if (!file) return dismiss("No file selected.");
  const token = revision;
  try {
    const json = /\.json$/i.test(file.name);
    check(
      file.size <= (json ? 4096 : 1000000),
      "Brief exceeds the file size limit.",
    );
    const text = await file.text();
    if (token !== revision) return;
    if (json) {
      incident = parsePacket(text);
      feedback.textContent = [
        incident.origin,
        incident.device,
        incident.status,
        incident.sample,
        incident.rule,
        "Unsigned · check before use",
      ].join(" · ");
      $("#useBrief").hidden = $("#dropBrief").hidden = false;
      return;
    }
    const [, device, rule, sample, status, summary] = text.split(/\r?\n/);
    check(
      /^(Lab edge|[a-z0-9][a-z0-9_.:-]{0,63})$/i.test(device || "") &&
        /^High above \d+ ms for \d+ observations$/.test(rule) &&
        /^Minute \d+ · (?:down|unknown|\d+(?:\.\d+)?(?:e-\d+)? ms) · \d+ consecutive high$/.test(
          sample,
        ) &&
        /^\d+ latency opens · /.test(summary) &&
        /^(?:Latency incident|Availability incident|Availability restored|Observation missing(?: · (?:availability|latency) incident open)?|Watching latency|No open incident)$/.test(
          status,
        ),
      "Choose a text brief or JSON from Latency Watch.",
    );
    draftNetwork({
      device,
      rule,
      sample,
      status,
      urgent: /incident/.test(status),
      origin: "Latency Watch · legacy replay text",
    });
  } catch (err) {
    if (token === revision)
      dismiss(
        err instanceof SyntaxError ? "Invalid incident JSON." : err.message,
      );
  }
};
let selection = 0,
  pending;
function discard(message) {
  selection++;
  pending = null;
  $("#identityFile").value = "";
  $("#identityPreview").textContent = message;
  $("#confirmIdentity").disabled = true;
  $("#cancelIdentity").hidden = true;
}
$("#cancelIdentity").onclick = () => discard("Preview discarded.");
$("#identityFile").onchange = async (e) => {
  const file = e.target.files[0];
  discard("");
  if (!file) return;
  const token = selection;
  try {
    check(file.size <= 4096, "Use an onboarding handoff under 4 KiB.");
    const text = await file.text();
    if (selection !== token) return;
    const record = readOnboarding(text);
    batch(model, current.events, [stamp("onboarding", record)]);
    pending = { record, snapshot: current };
    $("#identityPreview").textContent = [
      "Practice onboarding",
      record.request,
      new Date(record.closedAt).toISOString(),
      record.id,
      record.role,
      "6 checks passed",
      "Unsigned · verify the role before confirming",
    ].join(" · ");
    $("#confirmIdentity").disabled = false;
    $("#cancelIdentity").hidden = false;
  } catch (err) {
    if (selection === token)
      discard(
        err instanceof SyntaxError ? "Invalid handoff JSON." : err.message,
      );
  }
};
$("#confirmIdentity").onclick = () => {
  if (!pending) return;
  try {
    check(
      current === pending.snapshot,
      "Workspace changed. Preview the file again.",
    );
    commit([stamp("onboarding", pending.record)]);
    $("#links").open = true;
    discard("Staff imported. Register an asset, then assign it to this ID.");
  } catch (err) {
    discard(err.message);
  }
};

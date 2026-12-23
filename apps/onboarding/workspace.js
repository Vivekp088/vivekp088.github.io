"use strict";
const pick = $("#pick"),
  labels = {
    approval: "Approval",
    account: "Account",
    device: "Device",
    mfa: "MFA",
    access: "Access",
    orientation: "Orientation",
  };
let latest;
function openAction(key, id) {
  action = key;
  form();
  $("#entry [name=id]").value = id;
}
function explain() {
  const r = current.state.rows.find((x) => x.id === pick.value);
  $("#checks").replaceChildren();
  $("#evidence").textContent = "";
  $("#transfer").textContent = "";
  const done = r ? gates.filter((g) => r[g] === "pass").length : 0;
  $("#meter").value = done;
  $("#progressTitle").textContent = done + " / 6 checks passed";
  $("#closeTicket").disabled = !r || !!r.closed || !ready(r);
  $("#send").disabled = !r?.closed;
  reviewHandoff();
  $("#brief").disabled = !r;
  $("#coach").textContent = !r
    ? "Open practice data or create a ticket below."
    : r.closed
      ? "Handed off · " + r.closed
      : ready(r)
        ? "Ready for a receiving technician."
        : "Select a check to record evidence. Resolve failed checks before handoff.";
  if (!r) return;
  const decisions = current.events.filter((e) => e.data.id === r.id && e.action === "gate");
  for (const g of gates) {
    const b = button(labels[g] + " · " + r[g], () => {
      openAction("gate", r.id);
      $("#entry [name=gate]").value = g;
      $("#entry [name=result]").focus();
    });
    b.disabled = !!r.closed;
    b.className = r[g];
    $("#checks").append(b);
  }
  const unresolved = gates
    .filter((g) => r[g] === "fail")
    .map((g) => labels[g] + " — " + decisions.filter((e) => e.data.gate === g).at(-1)?.data.note);
  $("#evidence").textContent = unresolved.join(" · ") || r.team + " · due " + r.due;
}
function refreshLab(pack) {
  if (latest === pack) return;
  latest = pack;
  pick.replaceChildren(...pack.state.rows.map((r) => new Option(r.id + " · " + r.team, r.id)));
  pick.disabled = !pack.events.length;
  if (pack.events.length) pick.value = pack.events.at(-1).data.id;
  $("#staff").value = "";
  explain();
}
pick.onchange = () => {
  $("#staff").value = "";
  explain();
};
$("#closeTicket").onclick = () => {
  openAction("close", pick.value);
  $("#entry [name=actor]").focus();
};
$("#send").onclick = () => {
  const r = current.state.rows.find((r) => r.id === pick.value);
  if (!r?.closed || !ready(r)) return;
  const id = $("#staff").value.trim();
  if (!/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,63}$/.test(id)) {
    $("#transfer").textContent = "Enter a unique staff ID without spaces.";
    return;
  }
  saveFile("staff.csv", csv([{ id, role: $("#role").value }]));
  $("#transfer").textContent = "Ready for Shift Desk import. Use a unique ID per person.";
};
$("#brief").onclick = () => {
  const events = current.events.filter((e) => e.data.id === pick.value);
  saveFile("ticket.json", JSON.stringify({ ticket: pick.value, events }, null, 2));
};
// Only whitelisted decisions leave the journal. The full notes export remains separate.
function reviewHandoff() {
  const row = current.state.rows.find(r => r.id === pick.value);
  const id = $("#staff").value.trim();
  const role = $("#role").value;
  const closed = current.events.find(e => e.action === "close" && e.data.id === row?.id);
  const valid = row?.closed && ready(row) && closed && /^[A-Za-z0-9][A-Za-z0-9_.:-]{0,63}$/.test(id);
  $("#packet").disabled = !valid;
  $("#review").textContent = valid
    ? [id, role, row.id, "6 checks passed", new Date(closed.at).toISOString()].join(" · ")
    : row?.closed ? "Enter a staff ID to preview the handoff." : "Complete the handoff to unlock export.";
  if (!valid) return;
  return {
    schema: "staff-handoff/1", source: "onboarding", mode: "practice",
    request: row.id, closedAt: closed.at, id, role,
    checks: Object.fromEntries(gates.map(g => [g, row[g]])),
  };
}
$("#staff").addEventListener("input", reviewHandoff);
$("#role").addEventListener("change", reviewHandoff);
$("#packet").onclick = () => {
  const record = reviewHandoff();
  if (record) saveFile("staff-handoff.json", JSON.stringify(record));
};
refreshLab(current);

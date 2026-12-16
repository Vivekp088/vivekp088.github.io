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
    $("#transfer").textContent = "Enter a fictional staff ID without spaces.";
    return;
  }
  saveFile("staff.csv", csv([{ id, role: $("#role").value }]));
  $("#transfer").textContent = "Ready for Shift Desk import. Use a unique ID per person.";
};
$("#brief").onclick = () => {
  const events = current.events.filter((e) => e.data.id === pick.value);
  saveFile("ticket.json", JSON.stringify({ ticket: pick.value, events }, null, 2));
};
refreshLab(current);

"use strict";
$("#staffImport").onclick = () => $("#load").click();
$("#networkBrief").onchange = async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  const feedback = $("#draftStatus");
  try {
    check(file.size <= 1000000, "Choose a shift brief under 1 MB.");
    const lines = (await file.text()).split(/\r?\n/);
    const [, device, rule, minute, condition, summary] = lines;
    check(
      /^High above \d+ ms for \d+ observations$/.test(rule) &&
        /^Minute \d+ · /.test(minute) &&
        /^\d+ latency opens · /.test(summary) &&
        device &&
        device.length <= 64 &&
        [
          "Latency incident",
          "Availability incident",
          "Observation missing",
          "Watching latency",
          "No open incident",
        ].includes(condition),
      "Choose the text export from Latency Watch.",
    );
    check(
      current.state.people.some((p) => p.active),
      "Join a staff member first, then select the brief again.",
    );
    action = "ticket";
    form();
    const f = $("#entry").elements;
    f.subject.value = [device, condition, minute, rule].join(" · ").slice(0, 400);
    f.priority.value =
      condition === "Availability incident" || condition === "Latency incident"
        ? "urgent"
        : "normal";
    f.owner.selectedIndex = -1;
    feedback.textContent =
      "Draft ready. Enter an ID and select an assignee. Review the summary before submitting.";
    f.id.focus();
  } catch (e) {
    feedback.textContent = e.message;
  } finally {
    event.target.value = "";
  }
};

let selection = 0, pending;
function discard(message) {
  selection++;
  pending = null;
  $("#identityFile").value = "";
  $("#identityPreview").textContent = message;
  $("#confirmIdentity").disabled = true;
  $("#cancelIdentity").hidden = true;
}
$("#cancelIdentity").onclick = () => discard("Preview discarded.");
$("#identityFile").onchange = async e => {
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
    pending = {record, snapshot: current};
    $("#identityPreview").textContent = [
      "Practice onboarding", record.request, new Date(record.closedAt).toISOString(),
      record.id, record.role, "6 checks passed", "Unsigned · verify the role before confirming"
    ].join(" · ");
    $("#confirmIdentity").disabled = false;
    $("#cancelIdentity").hidden = false;
  } catch (err) {
    if (selection === token) discard(err instanceof SyntaxError ? "Invalid handoff JSON." : err.message);
  }
};
$("#confirmIdentity").onclick = () => {
  if (!pending) return;
  try {
    check(current === pending.snapshot, "Workspace changed. Preview the file again.");
    commit([stamp("onboarding", pending.record)]);
    $("#links").open = true;
    discard("Staff imported. Register an asset, then assign it to this ID.");
  } catch (err) { discard(err.message); }
};

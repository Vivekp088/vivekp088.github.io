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

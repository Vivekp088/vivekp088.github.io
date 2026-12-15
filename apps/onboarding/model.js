const gates = ["approval", "account", "device", "mfa", "access", "orientation"];
const ready = (r) => gates.every((g) => r[g] === "pass");
const model = {
  id: "onboarding",
  refresh: true,
  start: () => ({ rows: [] }),
  options: (s) => s.rows.filter((r) => !r.closed).map((r) => r.id),
  actions: {
    add: {
      title: "Open ticket",
      fields: { id: "Ticket:id", team: "Team", due: "Due date:date:today" },
      apply(s, d) {
        unique(s.rows, d.id);
        s.rows.push({ ...d, ...Object.fromEntries(gates.map((k) => [k, "pending"])), closed: "" });
      },
    },
    gate: {
      title: "Log check",
      fields: {
        id: "Ticket:ref",
        gate: "Check:pick:" + gates.join("|"),
        result: "Decision:pick:pass|fail",
        actor: "Technician",
        note: "Evidence",
      },
      apply(s, d) {
        const r = lookup(s.rows, d.id);
        check(!r.closed, "Already closed");
        r[d.gate] = d.result;
        return ready(r)
          ? "Ready to hand off"
          : gates.filter((k) => r[k] !== "pass").join(", ") + " remaining";
      },
    },
    close: {
      title: "Hand off",
      fields: { id: "Ticket:ref", actor: "Technician", to: "Receiver", note: "Handoff note" },
      apply(s, d, at) {
        let r = lookup(s.rows, d.id);
        check(!r.closed && ready(r), "All six checks must pass on an open ticket.");
        r.closed = day(at) + " → " + d.to;
      },
    },
  },
  report(s) {
    const queue = s.rows
      .filter((r) => !r.closed)
      .map((r) => ({
        id: r.id,
        team: r.team,
        due: r.due,
        status: ready(r) ? "ready" : gates.some((k) => r[k] === "fail") ? "blocked" : "pending",
        remaining: gates.filter((k) => r[k] !== "pass").join(", "),
      }))
      .sort((a, b) => a.due.localeCompare(b.due));
    return {
      stats: {
        Open: queue.length,
        Overdue: queue.filter((r) => r.due < day()).length,
        Ready: queue.filter((r) => r.status === "ready").length,
        Closed: s.rows.length - queue.length,
      },
      tables: { Queue: queue, Checklist: s.rows },
      chart: gates.map((g) => [g, s.rows.filter((r) => r[g] !== "pass").length]),
    };
  },
  guide:
    "Check the queue for remaining steps. Each bar counts tickets still needing that check. Repeat a failed check with new evidence. Hand off only after six passes. This workflow creates no real accounts.",
  template: { id: "T1", team: "Support", due: day() },
  importAction: "add",
  example: () => [
    ["add", model.template],
    ...gates.map((gate) => [
      "gate",
      {
        id: "T1",
        gate,
        result: gate === "device" ? "fail" : "pass",
        actor: "Tech A",
        note: gate === "device" ? "Asset missing" : "Checked",
      },
    ]),
  ],
};

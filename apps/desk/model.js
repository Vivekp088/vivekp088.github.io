const role = "Role:pick:support|analyst|operations";
function active(s, id) {
  const r = lookup(s.people, id);
  check(r.active, "Person is inactive");
  return r;
}
const model = {
  id: "desk",
  refresh: true,
  start: () => ({ people: [], assets: [], tickets: [] }),
  options(s, k) {
    if (k === "owner") return s.people.filter((r) => r.active).map((r) => r.id);
    if (k === "ticket")
      return s.tickets.filter((r) => !r.closed).map((r) => r.id);
    return s.assets
      .filter((r) => Boolean(r.owner) === (k === "assigned"))
      .map((r) => r.id);
  },
  actions: {
    onboarding: {
      title: "Accepted onboarding checks",
      internal: true,
      fields: { id: "Staff ID:id", role, request: "Request:id", closedAt: "Closed" },
      apply(s, d) {
        unique(s.people, d.id);
        check(!s.people.some(p => p.request === d.request), "Request already imported");
        check(/^\d{13}$/.test(d.closedAt), "Invalid closure time");
        s.people.push({ ...d, active: true });
      },
    },
    join: {
      title: "Join",
      fields: { id: "Staff ID:id", role },
      apply(s, d) {
        unique(s.people, d.id);
        s.people.push({ ...d, active: true });
      },
    },
    move: {
      title: "Change role",
      fields: { id: "Staff:ref:owner", role },
      apply(s, d) {
        active(s, d.id).role = d.role;
      },
    },
    asset: {
      title: "Register asset",
      fields: { id: "Asset ID:id", type: "Model" },
      apply(s, d) {
        unique(s.assets, d.id);
        s.assets.push({ ...d, owner: "" });
      },
    },
    assign: {
      title: "Assign",
      fields: { id: "Available asset:ref:free", owner: "Staff:ref:owner" },
      apply(s, d) {
        active(s, d.owner);
        const a = lookup(s.assets, d.id);
        check(!a.owner, "Already assigned");
        a.owner = d.owner;
      },
    },
    back: {
      title: "Return",
      fields: { id: "Asset:ref:assigned", note: "Condition" },
      apply(s, d) {
        const a = lookup(s.assets, d.id);
        check(a.owner, "Asset is already free");
        a.owner = "";
      },
    },
    ticket: {
      title: "Open ticket",
      fields: {
        id: "Ticket:id",
        owner: "Assignee:ref:owner",
        priority: "Priority:pick:normal|urgent",
        subject: "Summary",
      },
      apply(s, d, at) {
        unique(s.tickets, d.id);
        active(s, d.owner);
        s.tickets.push({
          ...d,
          due: new Date(
            at + (d.priority === "urgent" ? 1 : 8) * 3600000,
          ).toISOString(),
          closed: "",
          resolution: "",
        });
      },
    },
    progress: {
      title: "Move ticket",
      fields: {
        id: "Ticket:ref:ticket",
        lane: "Lane:pick:New|In progress|Waiting",
      },
      apply(s, d) {
        const t = lookup(s.tickets, d.id);
        check(!t.closed, "Already resolved");
        t.lane = d.lane;
      },
    },
    close: {
      title: "Resolve",
      fields: { id: "Ticket:ref:ticket", resolution: "Resolution" },
      apply(s, d, at) {
        const r = lookup(s.tickets, d.id);
        check(!r.closed, "Already closed");
        r.closed = new Date(at).toISOString();
        r.resolution = d.resolution;
      },
    },
    leave: {
      title: "Offboard",
      fields: { id: "Staff:ref:owner" },
      apply(s, d) {
        const r = active(s, d.id);
        check(
          !s.assets.some((a) => a.owner === d.id),
          "Return assigned assets first.",
        );
        check(
          !s.tickets.some((t) => !t.closed && t.owner === d.id),
          "Resolve outstanding tickets first.",
        );
        r.active = false;
      },
    },
  },
  report(s) {
    const tickets = s.tickets
        .map((r) => ({
          ...r,
          sla:
            (r.closed || new Date().toISOString()) > r.due
              ? "late"
              : r.closed
                ? "met"
                : "on track",
        }))
        .sort((a, b) => a.due.localeCompare(b.due)),
      queue = tickets.filter((r) => !r.closed);
    return {
      stats: {
        Active: s.people.filter((r) => r.active).length,
        Assigned: s.assets.filter((r) => r.owner).length,
        Open: queue.length,
        Overdue: queue.filter((r) => r.sla === "late").length,
      },
      tables: {
        Staff: s.people.map(p => ({...p, request: p.request || "", closedAt: p.closedAt || ""})),
        Assets: s.assets,
        Queue: queue,
        Tickets: tickets,
      },
      chart: group(queue, "owner").map(([owner, rows]) => [owner, rows.length]),
    };
  },
  guide:
    "Import practice staff. Register devices before assignment. Urgent tickets allow one hour and normal tickets eight hours. Return devices and resolve tickets before offboarding. Role changes stay local.",
  template: { id: "T1", role: "support" },
  importAction: "join",
  example: () => [
    ["join", model.template],
    ["asset", { id: "A1", type: "Laptop" }],
    ["assign", { id: "A1", owner: "T1" }],
    [
      "ticket",
      { id: "I1", owner: "T1", priority: "urgent", subject: "Printer offline" },
    ],
  ],
};

// Require the compact producer format so duplicate fields cannot disappear during parsing.
function readOnboarding(text) {
  const packet = JSON.parse(text);
  const gates = ["approval","account","device","mfa","access","orientation"];
  const keys = ["schema","source","mode","request","closedAt","id","role","checks"];
  check(packet && JSON.stringify(packet) === text.trim() &&
    Object.keys(packet).join("|") === keys.join("|") &&
    packet.schema === "staff-handoff/1" && packet.source === "onboarding" &&
    packet.mode === "practice", "Choose an original onboarding handoff JSON.");
  check(packet.checks && Object.keys(packet.checks).join("|") === gates.join("|") &&
    gates.every(key => packet.checks[key] === "pass"), "All six checks must pass.");
  const { id, role, request, closedAt } = packet;
  check([id, request].every(v => typeof v === "string" && /^[a-z0-9][a-z0-9_.:-]{0,63}$/i.test(v)) &&
    Number.isSafeInteger(closedAt) && /^\d{13}$/.test(String(closedAt)) &&
    ["support","operations","analyst"].includes(role), "Invalid staff ID, role, request or time.");
  return { id, role, request, closedAt };
}

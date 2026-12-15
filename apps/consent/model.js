const category = "Category:pick:unreviewed|essential|analytics|marketing";
function allow(c, choice) {
  return c === "essential" || (c !== "unreviewed" && (choice === "both" || choice === c));
}
const model = {
  id: "consent",
  start: () => ({ rows: [], choice: "neither", checks: [] }),
  options: (s) => s.rows.map((r) => r.id),
  actions: {
    add: {
      title: "Register name",
      fields: { id: "Cookie name", category, source: "Provider" },
      apply(s, d) {
        check(/^[A-Za-z0-9_.-]{1,80}$/.test(d.id), "Check name. Never include a cookie value.");
        unique(s.rows, d.id);
        s.rows.push({ ...d, reason: "" });
      },
    },
    review: {
      title: "Classify",
      fields: { id: "Cookie:ref", category, reason: "Review rationale" },
      apply(s, d) {
        Object.assign(lookup(s.rows, d.id), d);
      },
    },
    choose: {
      title: "Test preferences",
      fields: { choice: "Allow optional:pick:neither|analytics|marketing|both" },
      apply(s, d) {
        s.choice = d.choice;
      },
    },
    audit: {
      title: "Record observation",
      fields: { id: "Cookie:ref", result: "Feature:pick:blocked|active", note: "Test evidence" },
      apply(s, d) {
        const r = lookup(s.rows, d.id),
          expected = allow(r.category, s.choice) ? "active" : "blocked";
        s.checks.push({
          ...d,
          category: r.category,
          choice: s.choice,
          expected,
          match: d.result === expected ? "pass" : "investigate",
        });
        return s.checks.at(-1).match;
      },
    },
  },
  report(s) {
    const rows = s.rows.map((r) => ({
      ...r,
      decision: allow(r.category, s.choice) ? "allow" : "block",
    }));
    return {
      stats: {
        Names: rows.length,
        Preferences: s.choice,
        Blocked: rows.filter((r) => r.decision === "block").length,
        Mismatches: s.checks.filter((r) => r.match === "investigate").length,
      },
      tables: {
        Inventory: rows,
        Scenarios: rows.map((r) => ({
          name: r.id,
          ...Object.fromEntries(
            ["neither", "analytics", "marketing", "both"].map((c) => [
              c,
              allow(r.category, c) ? "allow" : "block",
            ]),
          ),
        })),
        Evidence: s.checks,
      },
      chart: group(rows, "category").map(([k, v]) => [k, v.length]),
    };
  },
  extra({ $, button, saveFile, current, status }) {
    $("#template").after(
      button("WordPress policy ↓", () => {
        const { rows } = current();
        if (!rows.length || rows.some((r) => r.category === "unreviewed"))
          return status("Classify every name before export.", true);
        saveFile("policy.txt", rows.map((r) => r.id + "|" + r.category).join("\n"));
      }),
    );
  },
  guide:
    "Enter names only. Compare decisions with your staging site, withdraw consent with “neither” and log observations. Paste the policy into VP Cookie Preferences. This tool models choices and never reads browser cookies.",
  template: { id: "view_count", category: "analytics", source: "Site" },
  importAction: "add",
  example: () =>
    ["essential", "analytics", "marketing", "unreviewed"].map((category, i) => [
      "add",
      { category, id: ["session_id", "view_count", "campaign", "legacy"][i], source: "Staging" },
    ]),
};

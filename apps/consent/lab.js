"use strict";
function labUpdate(s) {
  const preview = !s.rows.length;
  const rows = preview ? model.example().map((x) => x[1]) : s.rows;
  $("#mode").textContent = preview ? "EXAMPLE INVENTORY" : "YOUR INVENTORY";
  $("#analysis").checked = ["analytics", "both"].includes(s.choice);
  $("#marketing").checked = ["marketing", "both"].includes(s.choice);
  const blocked = rows.filter((r) => !allow(r.category, s.choice)).length;
  const pending = rows.filter((r) => r.category === "unreviewed");
  const mismatches = s.checks.filter((c) => c.match === "investigate").length;
  $("#decision").textContent =
    blocked +
    " blocked · " +
    pending.length +
    " need review · " +
    mismatches +
    " historical mismatches";
  $("#features").replaceChildren(
    ...rows.slice(0, 80).map((r) => {
      const div = element("div"),
        permitted = allow(r.category, s.choice),
        badge = element("span", permitted ? "Allowed" : "Blocked");
      if (permitted) badge.className = "allowed";
      div.append(element("b", r.id), badge, element("small", r.source + " · " + r.category));
      return div;
    }),
  );
  if (rows.length > 80)
    $("#features").append(
      element("p", "Showing the first 80 names. See Inventory for all entries."),
    );
  $("#review").disabled = !pending.length;
  $("#actionStatus").textContent = preview
    ? "Save choices to start with the four examples."
    : "Saved preference · " + s.choice;
  const seed = () => (preview ? model.example().map(([k, d]) => stamp(k, d)) : []);
  function save(choice) {
    try {
      commit([...seed(), stamp("choose", { choice })]);
      $("#actionStatus").textContent = "Saved preference · " + choice;
    } catch (e) {
      $("#actionStatus").textContent = e.message;
    }
  }
  $("#apply").onclick = () =>
    save(
      $("#analysis").checked
        ? $("#marketing").checked
          ? "both"
          : "analytics"
        : $("#marketing").checked
          ? "marketing"
          : "neither",
    );
  $("#reject").onclick = () => save("neither");
  $("#review").onclick = guard(() => {
    if (preview) commit(seed());
    action = "review";
    form();
    $("#entry [name=id]").value = pending[0].id;
    $("#entry [name=category]").focus();
  });
  $("#auditReport").onclick = () => {
    const lines = [
      "CONSENT TEST / " + (preview ? "EXAMPLE" : "LOCAL INVENTORY"),
      "Preference · " + s.choice,
      $("#decision").textContent,
      "",
      "Decisions",
      ...rows.map((r) =>
        [
          r.id,
          r.source,
          r.category,
          allow(r.category, s.choice) ? "allow" : "block",
          r.reason || "",
        ].join(" | "),
      ),
      "",
      "Observed exceptions",
      ...s.checks
        .filter((c) => c.match === "investigate")
        .map((c) => [c.id, c.category, c.choice, c.expected, c.result, c.note].join(" | ")),
    ];
    saveFile("review.txt", lines.join("\n"));
  };
}
labUpdate(current.state);

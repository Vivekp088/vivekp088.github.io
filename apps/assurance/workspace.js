"use strict";
let filterBy = "",
  lastPack;
function refreshLab(pack) {
  if (lastPack !== pack) {
    filterBy = "";
    lastPack = pack;
    $("#message").textContent = "";
  }
  const { stats, tables } = model.report(pack.state);
  const complete = stats.Baseline > 0 && stats.Restore > 0;
  $("#baseCount").textContent = "Baseline · " + stats.Baseline;
  $("#copyCount").textContent = "Restored · " + stats.Restore;
  $("#saveManifest").disabled = !stats.Baseline;
  $("#exceptionReport").disabled = !complete;
  $("#verdict").textContent = !complete
    ? "Waiting for both sets"
    : stats.Exceptions
      ? stats.Exceptions + " differences to review"
      : "All file contents match";
  $("#advice").textContent = !complete
    ? "Choose both sets or open practice data."
    : stats.Matched +
      " of " +
      tables.Comparison.length +
      " distinct paths matched across both sets. " +
      (stats.Exceptions
        ? "Check the restore source and repeat the comparison."
        : "File integrity only. Test permissions and start the application separately.");
  const group = $("#filter"),
    list = $("#diff");
  group.replaceChildren();
  list.replaceChildren();
  if (!complete) return;
  const rows = tables.Comparison;
  for (const type of ["", "changed", "missing", "added", "match"]) {
    const n = rows.filter((r) => !type || r.result === type).length;
    group.append(
      button(
        (type || "all") + " · " + n,
        () => {
          filterBy = type;
          refreshLab(pack);
        },
        filterBy === type,
      ),
    );
  }
  const shown = rows.filter((r) => (filterBy ? r.result === filterBy : r.result !== "match"));
  for (const row of shown.slice(0, 10)) list.append(element("li", row.result + " · " + row.path));
  if (!shown.length) list.append(element("li", "No exceptions for this selection."));
  if (shown.length > 10)
    list.append(element("li", "Showing 10. Download the full comparison below."));
  group.firstChild.textContent = "exceptions · " + stats.Exceptions;
}
function handle(id, read) {
  const field = $("#" + id);
  field.onchange = async () => {
    if (!field.files.length) return;
    const original = current;
    field.disabled = true;
    try {
      $("#message").textContent = "Checking files locally…";
      const entries = await read([...field.files]);
      check(current === original, "The workspace changed. Choose again.");
      commit(entries);
      $("#message").textContent = entries.length - 1 + " entries loaded.";
    } catch (e) {
      $("#message").textContent = e.message;
    } finally {
      field.disabled = false;
      field.value = "";
    }
  };
}
handle("originals", (files) => model.actions.sourceFiles.read(files));
handle("copies", (files) => model.actions.restoredFiles.read(files));
handle("manifest", async ([f]) => {
  check(f.size <= 4000000, "Use a manifest smaller than 4 MB");
  const pairs = parseBaseline(await f.text());
  const side = "baseline";
  return [
    stamp("clear", { side }),
    ...pairs.map(([path, sha256]) => stamp("item", { side, path, sha256 })),
  ];
});
$("#saveManifest").onclick = () =>
  saveFile("baseline.json", JSON.stringify(Object.fromEntries(current.state.baseline), null, 2));
$("#exceptionReport").onclick = () =>
  saveFile("comparison.csv", csv(model.report(current.state).tables.Comparison));
refreshLab(current);

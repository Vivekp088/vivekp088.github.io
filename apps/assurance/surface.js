(() => {
  function draw() {
    const rows = model.report(current.state).tables.Comparison;
    $("#compare").replaceChildren(
      ...rows
        .filter((x) =>
          filterBy ? x.result === filterBy : x.result !== "match",
        )
        .slice(0, 10)
        .map((x, i) => {
          const d = element("details"),
            pair = element("article");
          d.dataset.result = x.result;
          d.open = !i;
          for (const [label, value] of [
            ["Original", x.baseline],
            ["Recovered", x.restore],
          ]) {
            let col = element("div");
            col.append(
              element("small", label),
              element("br"),
              element("code", value || "Absent"),
            );
            pair.append(col);
          }
          d.append(element("summary", x.path + " / " + x.result), pair);
          return d;
        }),
    );
  }
  new MutationObserver(draw).observe($("#filter"), { childList: true });
  draw();
  let busy = false;
  for (const k of ["sourceFiles", "restoredFiles", "original", "copy"]) {
    const spec = model.actions[k];
    spec.read = async (files) => {
      check(!busy, "Verification in progress");
      check(
        files.length &&
          files.length <= 4000 &&
          files.every((x) => x.size <= 33554432) &&
          files.reduce((s, x) => s + x.size, 0) <= 268435456,
        "Choose up to 4000 files, 32 MiB each and 256 MiB total.",
      );
      const w = new Worker("hash.js"),
        side = ["sourceFiles", "original"].includes(k) ? "baseline" : "restore";
      busy = true;
      $("#cancel").hidden = false;
      try {
        return await new Promise((resolve, reject) => {
          $("#cancel").onclick = () => reject(Error("Cancelled"));
          w.onmessage = ({ data: d }) => {
            if (d.error) reject(Error(d.error));
            else if (d.rows)
              resolve([
                stamp("clear", { side }),
                ...d.rows.map((x) => stamp("item", { side, ...x })),
              ]);
            else
              $("#hashNote").textContent =
                "Verified " + d.count + " / " + files.length;
          };
          w.onerror = () => reject(Error("Worker unavailable"));
          w.postMessage({ files, folder: spec.folder });
        });
      } finally {
        w.terminate();
        busy = false;
        $("#cancel").hidden = true;
        $("#hashNote").textContent = "";
      }
    };
  }
})();

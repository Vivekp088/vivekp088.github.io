function relativePath(name) {
  return typeof name === "string" && name === name.trim() &&
    !/^[a-z]:|[\\\x00-\x1f]/i.test(name) &&
    !name.split("/").some(part => !part || part === "." || part === "..");
}
function parseBaseline(text) {
  const obj = JSON.parse(text);
  check(obj && typeof obj === "object" && !Array.isArray(obj), "Expected a path to digest map.");
  const pairs = Object.entries(obj);
  check(pairs.length && pairs.length <= 4000, "Expected 1–4,000 paths.");
  // JSON.parse collapses duplicate keys, including differently escaped spellings.
  // A flat manifest must have one unquoted colon per distinct path.
  let quoted = false, count = 0;
  for (let i = 0; i < text.length; i++) {
    if (quoted && text[i] === "\\") i++;
    else if (text[i] === '"') quoted = !quoted;
    else if (!quoted && text[i] === ":") count++;
  }
  for (const [path, digest] of pairs)
    check(relativePath(path) && typeof digest === "string" && /^[a-f0-9]{64}$/i.test(digest),
      "Use relative file paths and SHA-256 hex digests.");
  check(count === pairs.length, "Duplicate manifest path. Use one entry per file.");
  return pairs;
}
function scan(side, folder) {
  return {
    title: (side === "baseline" ? "Baseline" : "Restore") + (folder ? " folder" : " files"),
    fields: {},
    folder,
    file: "Select " + (folder ? "one directory" : "one or more files"),
    hint: "Compare relative paths. Each selection replaces that side. Up to 32 MiB per file and 256 MiB total.",
    async read(files) {
      check(
        files.length && files.length <= 4000 && files.reduce((n, f) => n + f.size, 0) <= 268435456,
        "Choose 1–4,000 files up to 256 MiB combined.",
      );
      const rows = [{ action: "clear", data: { side }, at: Date.now() }];
      for (const f of files) {
        check(f.size <= 33554432, "File exceeds 32 MiB.");
        const path = folder ? f.webkitRelativePath.split("/").slice(1).join("/") : f.name;
        check(relativePath(path), "Use relative paths with forward slashes.");
        const hash = await crypto.subtle.digest("SHA-256", await f.arrayBuffer());
        rows.push({
          action: "item",
          data: {
            side,
            path,
            sha256: Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join(""),
          },
          at: Date.now(),
        });
      }
      return rows;
    },
    apply() {
      throw Error("Use the file picker");
    },
  };
}
const side = "Set:pick:baseline|restore";
const model = {
  id: "assurance",
  start: () => ({ baseline: new Map(), restore: new Map() }),
  actions: {
    original: scan("baseline", true),
    copy: scan("restore", true),
    sourceFiles: scan("baseline", false),
    restoredFiles: scan("restore", false),
    item: {
      title: "Enter digest",
      fields: { side, path: "Relative path", sha256: "SHA-256" },
      apply(s, d) {
        check(relativePath(d.path), "Use relative paths with forward slashes.");
        check(/^[a-f0-9]{64}$/i.test(d.sha256), "Use a 64-character SHA-256 hex digest");
        check(!s[d.side].has(d.path), "Duplicate path. Clear the set first.");
        s[d.side].set(d.path, d.sha256.toLowerCase());
      },
    },
    clear: {
      title: "Clear set",
      fields: { side },
      apply(s, d) {
        s[d.side].clear();
      },
    },
  },
  report(s) {
    const rows = [...new Set([...s.baseline.keys(), ...s.restore.keys()])].sort().map((path) => {
      const baseline = s.baseline.get(path),
        restore = s.restore.get(path);
      return {
        path,
        result: !baseline ? "added" : !restore ? "missing" : baseline === restore ? "match" : "changed",
        baseline,
        restore,
      };
    });
    const manifest = (k) => [...s[k]].map(([path, sha256]) => ({ side: k, path, sha256 }));
    return {
      stats: {
        Baseline: s.baseline.size,
        Restore: s.restore.size,
        Matched: rows.filter((r) => r.result === "match").length,
        Exceptions: rows.filter((r) => r.result !== "match").length,
      },
      tables: { Comparison: rows, Baseline: manifest("baseline"), Restore: manifest("restore") },
      chart: group(rows, "result").map(([k, v]) => [k, v.length]),
    };
  },
  guide:
    "Select the original folder and its restored copy. The outer folder names can differ. Compare files only with files. Contents stay in memory during hashing. Paths and digests persist in history. Use Clear workspace to remove history. Excludes empty directories and permissions.",
  template: { side: "baseline", path: "example.txt", sha256: "a".repeat(64) },
  importAction: "item",
  example: () =>
    [
      ["baseline", "plan", "a"],
      ["restore", "plan", "b"],
      ["baseline", "notes", "c"],
      ["restore", "extra", "d"],
      ["baseline", "index", "f"],
      ["restore", "index", "f"],
    ].map(([side, path, c]) => ["item", { side, path, sha256: c.repeat(64) }]),
};

onmessage = async ({ data: { files, folder } }) => {
  try {
    const rows = [];
    for (const f of files) {
      const path = folder
        ? f.webkitRelativePath.split("/").slice(1).join("/")
        : f.name;
      if (
        !path ||
        path.trim() !== path ||
        path.split("/").some((p) => !p || p === ".." || p === ".")
      )
        throw Error("Invalid path");
      const bytes = await crypto.subtle.digest(
        "SHA-256",
        await f.arrayBuffer(),
      );
      rows.push({
        path,
        sha256: Array.from(new Uint8Array(bytes), (b) =>
          b.toString(16).padStart(2, "0"),
        ).join(""),
      });
      postMessage({ count: rows.length });
    }
    postMessage({ rows });
  } catch (e) {
    postMessage({ error: e.message });
  }
};

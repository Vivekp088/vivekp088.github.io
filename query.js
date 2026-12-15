importScripts("vendor/sql-wasm.js");
onmessage = async ({ data }) => {
  try {
    const SQL = await initSqlJs({ locateFile: () => "vendor/sql-wasm.wasm" });
    const db = new SQL.Database();
    db.run(
      "CREATE TABLE tickets(id INTEGER, team TEXT, minutes INTEGER); INSERT INTO tickets VALUES (1,'IT',40),(2,'Ops',55),(3,'IT',NULL),(4,'IT',90),(5,'Ops',30); PRAGMA query_only=ON;",
    );
    if (!/^select\s/i.test(data.trim()) || data.trim().replace(/;$/, "").includes(";"))
      throw Error("Run a single SELECT statement.");
    const stmt = db.prepare(data);
    const rows = [stmt.getColumnNames()];
    while (rows.length <= 50 && stmt.step()) rows.push(stmt.get().map((v) => v ?? "NULL"));
    postMessage(rows.map((row) => row.join("   |   ")).join("\n"));
    stmt.free();
    db.close();
  } catch (e) {
    postMessage(e.message);
  }
};

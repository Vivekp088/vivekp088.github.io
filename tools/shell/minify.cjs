// Transform classic scripts as a single unit. Do not wrap their public bindings.
const {transformSync, version} = require("esbuild");
const {devDependencies} = require("./package.json");
if (version !== devDependencies.esbuild) throw Error("Run npm ci --ignore-scripts --prefix tools/shell");
const loader = process.argv[2];
const result = transformSync(require("node:fs").readFileSync(0, "utf8"), {
  loader, minify: true, charset: "utf8", legalComments: "eof", target: "esnext"
});
if (result.warnings.length) throw Error(result.warnings.map(w => w.text).join("\n"));
process.stdout.write(result.code);

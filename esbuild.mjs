import * as esbuild from "esbuild";
import * as fs from "fs";
import * as path from "path";

const outDir = "out";
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

/** Bundle KaTeX into media/ so the VSIX can serve it under CSP (node_modules is vscodeignored). */
function copyKatex() {
  const src = path.join("node_modules", "katex", "dist");
  const dest = path.join("media", "katex");
  fs.rmSync(dest, { recursive: true, force: true });
  fs.mkdirSync(path.join(dest, "contrib"), { recursive: true });
  for (const f of ["katex.min.js", "katex.min.css"]) {
    fs.copyFileSync(path.join(src, f), path.join(dest, f));
  }
  fs.copyFileSync(
    path.join(src, "contrib", "auto-render.min.js"),
    path.join(dest, "contrib", "auto-render.min.js")
  );
  fs.cpSync(path.join(src, "fonts"), path.join(dest, "fonts"), { recursive: true });
}

copyKatex();

await esbuild.build({
  entryPoints: ["src/extension.ts"],
  bundle: true,
  platform: "node",
  format: "cjs",
  outfile: path.join(outDir, "extension.js"),
  external: ["vscode"],
  sourcemap: true,
  logLevel: "info",
});

const testEntries = fs
  .readdirSync("src/cards")
  .filter((f) => f.endsWith(".test.ts"))
  .map((f) => path.join("src/cards", f));

if (testEntries.length) {
  await esbuild.build({
    entryPoints: testEntries,
    bundle: true,
    platform: "node",
    format: "cjs",
    outdir: path.join(outDir, "cards"),
    sourcemap: true,
    logLevel: "info",
  });
}

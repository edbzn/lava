import { readFileSync, statSync } from "node:fs";
import { createRequire } from "node:module";

// Runs terser and the compiler of TypeScript as they are and as `main.blood` compressed them. Both have to give the
// same results.
const require = createRequire(import.meta.url);
const OUT = "../../target/compress";
const CORPUS = "../../target/corpus";
const react = readFileSync("target/corpus/react/react.js", "utf8");
const app = readFileSync("target/corpus/excalidraw/App.tsx", "utf8");

/** Terser needs its source maps only when asked for them. */
function load(path) {
  const code = readFileSync(new URL(path, import.meta.url), "utf8");
  const module = { exports: {} };
  new Function("module", "exports", "require", code)(module, module.exports, () => ({}));
  return module.exports;
}

async function minify(terser) {
  const code = [];
  for (const options of [{}, { compress: { passes: 2, unsafe: true }, toplevel: true }, { format: { beautify: true } }]) {
    code.push((await terser.minify(react, options)).code);
  }
  return code.join("\n");
}

function compile(ts) {
  const lib = readFileSync("target/corpus/typescript/lib/lib.es5.d.ts", "utf8");
  // Names that are not declared, and types that do not fit, so that the checker has something to say.
  const files = new Map([["app.tsx", app], ["lib.d.ts", lib]]);
  const written = [];
  const host = {
    getSourceFile: (name, target) => files.has(name) ? ts.createSourceFile(name, files.get(name), target, true) : undefined,
    writeFile: (name, text) => written.push(name, text),
    getDefaultLibFileName: () => "lib.d.ts",
    getCurrentDirectory: () => "",
    getCanonicalFileName: (name) => name,
    useCaseSensitiveFileNames: () => true,
    getNewLine: () => "\n",
    fileExists: (name) => files.has(name),
    readFile: (name) => files.get(name),
  };
  const options = { target: ts.ScriptTarget.ES2015, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.React, strict: true, declaration: true };
  const program = ts.createProgram(["app.tsx"], options, host);
  const found = ts.getPreEmitDiagnostics(program).map((one) => `${one.start} ${one.code} ${ts.flattenDiagnosticMessageText(one.messageText, " ")}`);
  program.emit();
  return [...written, ...found].join("\n");
}

let failed = false;
function compare(name, before, after) {
  const same = before === after && before.length > 50_000;
  failed ||= !same;
  const size = statSync(new URL(`${OUT}/${name}.js`, import.meta.url)).size;
  console.log(`${name}: ${size} bytes, ${before.length} characters of results, ${same ? "the same" : "NOT THE SAME"}`);
}
compare("terser", await minify(load(`${CORPUS}/terser/dist/bundle.min.js`)), await minify(load(`${OUT}/terser.js`)));
compare("typescript", compile(require(`${CORPUS}/typescript/lib/typescript.js`)), compile(require(`${OUT}/typescript.js`)));
process.exitCode = failed ? 1 : 0;

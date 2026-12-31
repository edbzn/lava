import { readFileSync } from "node:fs";
import { SourceMap } from "node:module";
import { LavaError, minify } from "../../npm/src/index.js";

// What `minify` of the package adds to `Tree.print_compressed`, which tests/compress.sh checks: options, errors, texts and maps.
const wrong = [];
let checks = 0;
function expect(name, found, expected) {
  checks++;
  if (JSON.stringify(found) !== JSON.stringify(expected)) wrong.push(`${name}: ${JSON.stringify(found)} is not ${JSON.stringify(expected)}`);
}
const failure = (source, options) => {
  try {
    return minify(source, options).code;
  } catch (error) {
    return [error.constructor.name, error.start, error.line, error.column];
  }
};

const text = "/*! é */ let one = '😀'; f(/* @__PURE__ */ g(one), one)";
expect("module", minify(text).code, "/*! é */let e=\"😀\";f(/* @__PURE__ */g(e),e);");
expect("script", minify(text, { sourceType: "script" }).code, "/*! é */let one=\"😀\";f(/* @__PURE__ */g(one),one);");
expect("commonjs", minify("let one = f(); g(one, one); return one", { path: "a.cjs" }).code, "let e=f();return g(e,e),e;");
expect("no annotations", minify(text, { annotations: false }).code, "/*! é */let e=\"😀\";f(g(e),e);");
expect("no comments", minify(text, { comments: false }).code, "let e=\"😀\";f(g(e),e);");
expect("comments", minify(text, { comments: false }).comments.map((one) => [one.content, text.slice(one.start, one.end)]), [["license", "/*! é */"], ["pure", "/* @__PURE__ */"]]);
expect("jsx", minify("f(<a b={c === 'd' ? true : false}/>)", { lang: "jsx" }).code, "f(<a b={c===\"d\"}/>);");
expect("nothing", minify("", { sourceMap: true }), { code: "", map: { version: 3, sources: ["source.js"], sourcesContent: [""], names: [], mappings: "" }, comments: [] });
expect("no map", minify("a").map, null);
expect("escaped half", eval(minify("(() => '\\ud83d')()").code), "\ud83d");
expect("syntax error", failure("é;\n let = 1"), ["LavaError", 4, 2, 2]);
expect("second declaration", failure("let é; let é"), ["LavaError", 11, 1, 12]);
for (const [name, source, options] of [
  ["TypeScript", "a", { lang: "ts" }], ["a path of TypeScript", "a", { path: "a.ts" }], ["an expression", "a", { sourceType: "expression" }],
  ["half of a pair", "'\ud83d'", {}], ["no string", 1, {}],
]) expect(name, failure(source, options)[0], "TypeError");
if (!(new LavaError("", 0, 1, 1) instanceof SyntaxError)) wrong.push("LavaError is no SyntaxError");

// A large program. It has to give the same results as before, and its map the names of its source.
const path = "target/corpus/terser/dist/bundle.min.js";
const source = readFileSync(path, "utf8");
const start = performance.now();
const { code, map } = minify(source, { path, sourceType: "script", sourceMap: true });
const time = performance.now() - start;
function load(program) {
  const module = { exports: {} };
  new Function("module", "exports", "require", program)(module, module.exports, () => ({}));
  return module.exports;
}
const react = readFileSync("target/corpus/react/react.js", "utf8");
const [before, after] = [await load(source).minify(react), await load(code).minify(react)];
expect("terser", after.code, before.code);
if (before.code.length < 5000) wrong.push("terser gave too little");
const lines = source.split("\n");
const decoder = new SourceMap(map);
let names = 0;
for (const { index, 0: word } of code.split("\n")[0].matchAll(/(?<![\w$])[a-z_$][\w$]*/gi)) {
  const { name, generatedColumn, originalLine, originalColumn } = decoder.findEntry(0, index);
  if (generatedColumn !== index || name === undefined) continue;
  names++;
  if (!lines[originalLine].startsWith(name, originalColumn)) wrong.push(`the name of ${word} at ${index} is not ${name}`);
}
if (names < 10_000) wrong.push(`only ${names} names in the map`);
console.log(`minify: ${checks} checks, terser ${source.length} to ${code.length} in ${time.toFixed(0)} ms, ${names} names in its map, ${wrong.length} wrong`);
for (const line of wrong.slice(0, 8)) console.log(`  ${line.slice(0, 400)}`);
process.exit(wrong.length ? 1 : 0);

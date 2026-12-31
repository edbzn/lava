import { mkdirSync, writeFileSync } from "node:fs";
import { randomOf } from "../random.mjs";

// Writes random function bodies that log what they do, for `main.blood` to compress and `same.mjs` to run.
// Usage: random.mjs [SEED]
const COUNT = 30_000;
const { random, pick } = randomOf(Number(process.argv[2] ?? 1));
const NAMES = ["a", "b", "c", "d", "e"];
const LITERALS = [
  "0", "1", "2", "-1", "-0", "0.5", "1e3", "255", "''", "'a'", "'b'", "'undefined'", "'0'", "true", "false", "null", "undefined", "NaN",
  "Infinity", "1n", "/a/", "[]", "{}", "this", "`a`",
];
const BINARY = [
  "+", "+", "-", "*", "/", "%", "&", "|", "^", "<<", ">>", ">>>", "<", ">", "<=", ">=", "==", "!=", "===", "!==", "in", "instanceof",
];
const ASSIGN = ["=", "=", "=", "+=", "-=", "*=", "|=", "&&=", "||=", "??="];
const TYPES = ["undefined", "number", "string", "object", "function"];

const name = () => pick(NAMES);
const maybe = (make, chance = 2) => (random(chance) ? "" : make());
const several = (most, make, between = "") => Array.from({ length: random(most + 1) }, make).join(between);

const EXPRESSIONS = [
  name, name, name, name, () => pick(LITERALS), () => pick(LITERALS), () => pick(LITERALS),
  (n) => `log(${expression(n)})`, (n) => `log(${expression(n)})`, (n) => `log(${expression(n)})`,
  (n) => `(${expression(n)} ${pick(BINARY)} ${expression(n)})`,
  (n) => `(${expression(n)} ${pick(BINARY)} ${expression(n)})`,
  (n) => `(${expression(n)} ${pick(["&&", "||", "??"])} ${expression(n)})`,
  (n) => `(${expression(n)} ${pick(["&&", "||", "??"])} ${expression(n)})`,
  (n) => `(${expression(n)} ? ${expression(n)} : ${expression(n)})`,
  (n) => `(${name()} ${pick(ASSIGN)} ${expression(n)})`,
  (n) => `(${name()} = ${name()} ${pick(BINARY)} ${expression(n)})`,
  (n) => `(${expression(n)}, ${expression(n)})`,
  (n) => `(${pick(["!", "!!", "void ", "typeof ", "-", "+", "~", "delete "])}(${expression(n)}))`,
  () => `(typeof ${name()} ${pick(["==", "===", "!=", "!=="])} '${pick(TYPES)}')`,
  () => pick([`${name()}++`, `--${name()}`, `(delete ${name()}.a)`, "missing", "typeof missing"]),
  (n) => `odd.${pick(NAMES)}${maybe(() => ` = ${expression(n)}`)}`.replace(/.* = .*/s, "($&)"),
  () => pick(["odd", "`${odd}`", "odd?.a", "odd?.['b']", "(0, odd.call)()", "odd.call()", "(odd.a, odd.call)()"]),
  (n) => `[${several(3, () => maybe(() => "...", 6) + expression(n), ", ")}]`,
  (n) => `({ ${several(3, () => property(n), ", ")} })`,
  (n) => `${expression(n)}?.[${expression(n)}]`,
  (n) => `${name()}(${several(2, () => expression(n), ", ")})`,
  (n) => `(${name()} => ${expression(n)})${maybe(() => `(${expression(n)})`)}`,
  (n) => `((${parameters(n)}) => ${block(n)})${maybe(() => `(${expression(n)})`)}`,
  (n) => `(function ${maybe(name)}(${parameters(n)}) ${block(n)})${maybe(() => `(${expression(n)})`)}`,
  (n) => `[...(function* () { ${statements(n)}; yield ${expression(n)}; ${statements(n)} })()]`,
  (n) => `(class ${maybe(name)} { ${member(n)} })`,
  (n) => `/* @__PURE__ */ pure(${expression(n)})`,
];
const property = (n) => pick([
  () => `${name()}: ${expression(n)}`, name, () => `[${expression(n)}]: ${expression(n)}`, () => `get ${name()}() ${block(n)}`,
  () => `'${name()}': ${expression(n)}`, () => `${name()}() ${block(n)}`,
])();
const member = (n) => pick([
  () => `static ${name()} = ${expression(n)}`, () => `${name()} = ${expression(n)}`, () => `static { ${statements(n)} }`,
  () => `${name()}() ${block(n)}`, () => `[${expression(n)}]() { }`, () => `constructor() ${block(n)}`, () => "",
])();
const parameters = (n) => several(2, () => pick([name, name, () => `${name()} = ${expression(n)}`, () => `${name()} = (${name()}, 1)`, () => `{ ${name()} } = {}`])(), ", ");

function expression(n) {
  return n <= 0 ? pick(EXPRESSIONS.slice(0, 7))() : pick(EXPRESSIONS)(n - 1 - random(2));
}

const target = (n) => pick([name, name, name, () => `[${name()}, ${name()} = ${expression(n)}]`, () => `{ ${name()}, a: ${name()} }`])();
const jump = (n) => pick([
  () => `return ${maybe(() => expression(n), 3)};`, () => "return;", () => `throw ${expression(n)};`, () => "break;", () => "continue;",
  () => "break x;", () => "continue x;",
])();
const declaration = (n) => `${pick(["var", "var", "let", "const"])} ${name()} = ${expression(n)};`;
// Each round and each call takes a step, and there is an end to them.
const round = (n) => `{ step(); ${statements(n)} }`;
const block = (n) => `{ step(); ${maybe(() => "'use strict'; ", 9)}${statements(n)} }`;
const branch = (n) => pick([() => statement(n), () => `{ ${statements(n)} }`, () => jump(n)])();
const STATEMENTS = [
  (n) => `${expression(n)};`, (n) => `log(${expression(n)});`, (n) => `log(${expression(n)});`, (n) => `log(${expression(n)});`,
  declaration, declaration, declaration, () => `var ${name()};`, () => `let ${name()};`, () => ";",
  (n) => `${name()} = ${expression(n)};`,
  (n) => `${pick(["var", "let", "const"])} ${target(n)} = ${expression(n)}, ${name()} = ${expression(n)};`,
  (n) => `if (${expression(n)}) ${branch(n)}`, (n) => `if (${expression(n)}) ${branch(n)}`,
  (n) => `if (${expression(n)}) { ${statements(n)} } else ${branch(n)}`,
  (n) => `if (${expression(n)}) { ${jump(n)} } else { ${statements(n)} }`,
  (n) => `{ ${statements(n)} }`, jump,
  (n) => `${maybe(() => "x: ")}while (${expression(n)}) ${round(n)}`,
  (n) => `${maybe(() => "x: ")}do ${round(n)} while (${expression(n)});`,
  (n) => `${maybe(() => "x: ")}for (${maybe(() => pick([declaration(n).slice(0, -1), expression(n)]))}; ${maybe(() => expression(n), 3)};) ${round(n)}`,
  (n) => `for (${pick(["", "var ", "let ", "const "])}${name()} ${pick(["in", "of"])} ${expression(n)}) ${round(n)}`,
  (n) => `switch (${expression(n)}) { ${several(3, () => `case ${expression(n)}: ${statements(n)} ${maybe(() => "break;")} `)}${maybe(() => `default: ${statements(n)}`)} }`,
  (n) => `x: { ${statements(n)} }`,
  (n) => `try { ${statements(n)} } catch${maybe(() => ` (${name()})`)} { ${statements(n)} }${maybe(() => ` finally { ${statements(n)} }`)}`,
  (n) => `function ${maybe(() => "*", 9)}${name()}(${parameters(n)}) ${block(n)}`,
  (n) => `function ${name()}(${parameters(n)}) ${block(n)}`,
  (n) => `class ${name()} { ${member(n)} }`,
  (n) => maybe(() => `with (${expression(n)}) { ${statements(n)} }`, 6), () => maybe(() => `log(eval('${name()}'));`, 6),
];
function statement(n) {
  return n <= 0 ? `log(${expression(1)});` : pick(STATEMENTS)(n - 1);
}
const statements = (n) => several(n > 2 ? 5 : 3, () => statement(n), " ");

const programs = [];
for (let tries = 0; programs.length < COUNT; tries++) {
  if (tries > COUNT * 50) throw new Error("too few programs without an error");
  const code = `${maybe(() => "'use strict'; ", 3)}${statements(4)} ${statements(4)} log(${name()}, ${name()});`;
  if (code.length < 60 || code.length > 4000) continue;
  try {
    new Function(code);
    programs.push(code);
  } catch { }
}
mkdirSync("target/compress", { recursive: true });
writeFileSync("target/compress/random.txt", programs.join("\0"));

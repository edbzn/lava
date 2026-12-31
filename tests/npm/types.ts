import { type CallExpression, LavaError, type Statement, analyze, minify, parse } from "../../npm/src/index.js";

// Compiles only when the types are right: the union narrows by `type`, and wrong names are errors.
const first: Statement | undefined = parse("f(1)", { sourceType: "commonjs", lang: "jsx" }).program.body.find((one) => one.type === "ExpressionStatement");
if (first?.type === "ExpressionStatement" && first.expression.type === "CallExpression") {
  const call: CallExpression = first.expression;
  const count: number = call.arguments.length;
  const isOptional: boolean = call.optional;
  if (call.callee.type === "Identifier") console.log(call.callee.name.toUpperCase(), count, isOptional);
  // @ts-expect-error A call has no `value`.
  console.log(call.value);
}
const reads: number = analyze("a").references.filter((one) => one.symbol?.scope.isStrict && one.access === "read").length;
// @ts-expect-error There is no such language.
parse("", { lang: "coffee" });
const short = minify("a", { sourceType: "script", sourceMap: true });
console.log(short.code.length, short.map?.names[0], short.comments[0]?.value);
// @ts-expect-error It takes JavaScript only.
minify("", { lang: "ts" });
try {
  parse("");
} catch (error) {
  if (error instanceof LavaError) console.log(error.line + error.column + reads);
}

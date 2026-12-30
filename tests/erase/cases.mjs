import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";

// Strips the types of TypeScript's own tests with Node, for `main.blood` to compare: goal, path, and the path of what
// Node gives, or `refused`.
process.removeAllListeners("warning");
const OUT = "target/erase";
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

/** Where Node is wrong: see `tests/strip/check.mjs`. */
const KNOWN = /esDecorators-classDeclaration-exportModifier|asiPreventsParsingAsNamespace/;

const lines = [];
const files = readFileSync("target/typescript-cases/list.txt", "utf8").split("\n").map((line) => line.split(" "))
  .filter(([path, , , , kind, , test]) => kind === "tree" && !/\.d\.ts$/.test(path) && !KNOWN.test(test));
for (const [path, , goal] of files) {
  let wanted = "-";
  // Node takes no JSX.
  if (!path.endsWith("x")) {
    try {
      wanted = `${OUT}/${lines.length}.js`;
      writeFileSync(wanted, stripTypeScriptTypes(readFileSync(path, "utf8")));
    } catch (error) {
      if (error.code !== "ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX") continue;
      wanted = "refused";
    }
  }
  lines.push(`${goal} ${path} ${wanted}`);
}
writeFileSync(`${OUT}/list.txt`, lines.join("\n"));
console.log(`${lines.length} files`);

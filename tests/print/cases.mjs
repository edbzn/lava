import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

// Lists every file that the other comparisons read, once for each goal: goal, dialect and path.
const lines = new Set();
const read = (path) => readFileSync(path, "utf8").split("\n").filter(Boolean).map((line) => line.split(" "));

for (const [goal, , verdict, path] of read("target/verdicts/list.txt")) {
  if (verdict === "accept") lines.add(`${goal} JavaScript ${path}`);
}
for (const [path, , goal, dialect] of read("target/typescript-cases/list.txt")) lines.add(`${goal} ${dialect} ${path}`);
for (const [path, , goal, dialect] of read("target/trees/list.txt")) lines.add(`${goal} ${dialect} ${path}`);

for (const line of lines) if (!existsSync(line.split(" ")[2])) lines.delete(line);
mkdirSync("target/print", { recursive: true });
writeFileSync("target/print/list.txt", [...lines].join("\n"));
console.log(`${lines.size} cases`);

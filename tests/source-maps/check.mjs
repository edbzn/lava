import { readFileSync } from "node:fs";
import { SourceMap } from "node:module";

// Reads the source maps with the decoder of Node: a word or literal must be the same at both of its places.
const LINES = /\r\n|[\n\r\u2028\u2029]/;
const tokenAt = (line, column) => /^[\p{ID_Continue}$\u200c\u200d]+/u.exec(line.slice(column))?.[0];

let failed = false;
for (const line of readFileSync("target/source-maps/list.txt", "utf8").split("\n").filter(Boolean)) {
  const [path, out] = line.split(" ");
  const code = readFileSync(out, "utf8").split(LINES);
  const payload = JSON.parse(readFileSync(`${out}.map`, "utf8"));
  const source = payload.sourcesContent[0].split(LINES);
  if (payload.sourcesContent[0] !== readFileSync(path, "utf8")) throw new Error(`${path}: other source`);
  const map = new SourceMap(payload);
  let words = 0;
  const wrong = [];
  code.forEach((text, row) => {
    for (const { index, 0: word } of text.matchAll(/[\p{ID_Start}$_][\p{ID_Continue}$]*/gu)) {
      const entry = map.findEntry(row, index);
      // Only a word that starts a mapping: the others are keywords, or inside a string.
      if (entry.generatedLine !== row || entry.generatedColumn !== index) continue;
      words++;
      const there = tokenAt(source[entry.originalLine] ?? "", entry.originalColumn);
      if (there !== word) wrong.push(`${row}:${index} ${word} is ${there} at ${entry.originalLine}:${entry.originalColumn}`);
    }
  });
  failed ||= wrong.length > 0 || words === 0;
  console.log(`${path}: ${words} words, ${wrong.length} wrong`);
  for (const one of wrong.slice(0, 5)) console.log(`  ${one}`);
}
process.exitCode = failed ? 1 : 0;

import { readFileSync } from "node:fs";
import { SourceMap } from "node:module";

// Reads the source maps with the decoder of Node: a word or literal must be the same at both of its places, or have the
// word of the source as its name. The compressor also writes other words, such as `for` where the source has `while`.
const LINES = /\r\n|[\n\r\u2028\u2029]/;
const tokenAt = (line, column) => /^[\p{ID_Continue}$\u200c\u200d]+/u.exec(line.slice(column))?.[0];
/** Those that the compressor writes for others or where a `{` was, and `u` of `typeof a>"u"`. */
const OTHER_WORDS = new Set([
  "for", "void", "return", "throw", "if", "var", "let", "const", "switch", "do", "try", "break", "continue", "debugger", "with", "class", "function", "u",
]);

let failed = false;
for (const line of readFileSync("target/source-maps/list.txt", "utf8").split("\n").filter(Boolean)) {
  const [path, out] = line.split(" ");
  for (const form of path.endsWith(".js") ? ["", ".names", ".compressed"] : [""]) {
    const code = readFileSync(out + form, "utf8").split(LINES);
    const payload = JSON.parse(readFileSync(`${out + form}.map`, "utf8"));
    const source = payload.sourcesContent[0].split(LINES);
    if (payload.sourcesContent[0] !== readFileSync(path, "utf8")) throw new Error(`${path}: other source`);
    if (new Set(payload.names).size !== payload.names.length) throw new Error(`${path}: a name is there twice`);
    const map = new SourceMap(payload);
    let [words, names, all] = [0, 0, 0];
    const wrong = [];
    code.forEach((text, row) => {
      for (const { index, 0: word } of text.matchAll(/[\p{ID_Start}$_][\p{ID_Continue}$]*/gu)) {
        all++;
        const entry = map.findEntry(row, index);
        // Only a word that starts a mapping: the others are keywords, or inside a string.
        if (entry.generatedLine !== row || entry.generatedColumn !== index) continue;
        words++;
        const there = tokenAt(source[entry.originalLine] ?? "", entry.originalColumn);
        if (entry.name !== undefined) names++;
        const isRight = entry.name !== undefined ? there === entry.name : there === word || (form === ".compressed" && OTHER_WORDS.has(word));
        if (!isRight) wrong.push(`${row}:${index} ${word} is ${there} at ${entry.originalLine}:${entry.originalColumn}, with the name ${entry.name}`);
      }
    });
    const isWrong = wrong.length > 0 || words < all / 2 || (names > 0) !== (form !== "");
    failed ||= isWrong;
    console.log(`${path}${form}: ${words} of ${all} words, ${names} with another name, ${wrong.length} wrong`);
    for (const one of wrong.slice(0, 5)) console.log(`  ${one}`);
  }
}
process.exitCode = failed ? 1 : 0;

import { execFileSync } from "node:child_process";
import { readFileSync, statSync } from "node:fs";
import { cpus, loadavg, release, type } from "node:os";

const ROUNDS = 7;
const OUT = "target/benchmarks";
const files = readFileSync("benchmarks/files.txt", "utf8").trim().split("\n").map((line) => {
  const [, file, url] = line.split(" ");
  const isTyped = /\.tsx?$/.test(file);
  // https://cdn.jsdelivr.net/npm/NAME@VERSION/...
  const [, name, version] = /\/npm\/(@?[^@]+)@([^/]+)/.exec(url) ?? [];
  return { file, isTyped, label: isTyped || !name ? file : `${name} ${version}` };
});
const times = new Map();
/** Of the code that each step printed. */
const sizes = new Map();

/** Keeps the median that a program printed for each of its steps, in microseconds. */
function run(racer, program, file, ...before) {
  const output = execFileSync(program, [...before, `${OUT}/files/${file}`], { encoding: "utf8" });
  for (const line of output.trim().split("\n")) {
    const [step, median, size] = line.split(" ");
    const key = `${file} ${racer} ${step}`;
    sizes.set(key, +size);
    times.set(key, [...(times.get(key) ?? []), +median]);
  }
}

const RACERS = {
  lava({ file, isTyped }) {
    run("lava", `${OUT}/parser`, file);
    // A tree with types has no scopes.
    if (isTyped) return;
    run("lava", `${OUT}/parser_and_scopes`, file);
    run("lava", `${OUT}/mangler`, file);
  },
  oxc({ file, isTyped }) {
    for (const step of isTyped ? ["parse"] : ["parse", "both", "mangle", "minify"]) {
      run("oxc", `${OUT}/oxc/release/lava-bench-oxc`, file, step);
    }
  },
};

/** The median of the rounds with the lowest and the highest. */
function summary(file, racer, step) {
  const sorted = times.get(`${file} ${racer} ${step}`).toSorted((a, b) => a - b);
  const ms = (us) => (us / 1000).toFixed(us < 1000 ? 3 : 2);
  return { median: sorted[ROUNDS >> 1], text: `${ms(sorted[ROUNDS >> 1])} (${ms(sorted[0])} to ${ms(sorted.at(-1))})` };
}

const before = loadavg()[0];
for (let round = 0; round < ROUNDS; round++) {
  const order = round % 2 === 0 ? ["lava", "oxc"] : ["oxc", "lava"];
  for (const file of files) order.forEach((racer) => RACERS[racer](file));
}

function print(title, isTyped, ours, theirs, hasSizes = false) {
  const [heads, rules] = hasSizes ? [" lava, kB | oxc, kB |", " --- | --- |"] : ["", ""];
  console.log(`### ${title}\n\n| File | lava, ms | oxc, ms | oxc / lava |${heads}\n| --- | --- | --- | --- |${rules}`);
  let product = 1;
  let count = 0;
  for (const { file, label } of files.filter((one) => one.isTyped === isTyped)) {
    const [lava, oxc] = [summary(file, "lava", ours), summary(file, "oxc", theirs)];
    const size = (statSync(`${OUT}/files/${file}`).size / 1e6).toFixed(2);
    const kb = (racer, step) => (sizes.get(`${file} ${racer} ${step}`) / 1e3).toFixed(0);
    const codes = hasSizes ? ` ${kb("lava", ours)} | ${kb("oxc", theirs)} |` : "";
    product *= oxc.median / lava.median;
    count++;
    console.log(`| ${label}, ${size} MB | ${lava.text} | ${oxc.text} | **${(oxc.median / lava.median).toFixed(2)}** |${codes}`);
  }
  console.log(`\nGeometric mean: ${(product ** (1 / count)).toFixed(2)}\n`);
}

print("Parse", false, "parse", "parse");
print("Parse, scopes and early errors", false, "both", "both");
print("Parse TypeScript", true, "parse", "parse");
print("Short names and no white space", false, "mangle", "mangle", true);
print("The same, against the full minifier of oxc", false, "mangle", "minify", true);
console.log(`${ROUNDS} rounds of 21 runs, medians (lowest to highest)`);
console.log(`${cpus()[0].model}, ${type()} ${release()}, load ${before.toFixed(1)} to ${loadavg()[0].toFixed(1)}`);

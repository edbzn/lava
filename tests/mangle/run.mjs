import { readFileSync, writeFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { createContext, Script } from "node:vm";
import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads";

// Runs the tests of test262 in Node, first as they are and then as `main.blood` wrote them to the folder of the first
// argument: with short names, or compressed. Each that passes has to pass again.
const OUT = process.argv[2] ?? "target/mangle";
const HARNESS = "target/test262/harness";
const files = readFileSync(`${OUT}/list.txt`, "utf8").split("\n").filter(Boolean).map((line) => line.split(" "));

/** These read the name of a function or its source text, which short names change. */
const READS_NAMES = /error-tostring-function|\.name\b|"name"|'name'|\.toString\(\)|fn-name|Function\.prototype\.toString|\.stack\b/;

/** These need a loader. */
const IMPORTS = /\bimport\s*[.(]/;
/** Node 24 itself crashes on this one, with all workers. */
const CRASHES = /await-using-invalid-assignment-next-expression-for\.js$/;

const harness = new Map();
function helper(name) {
  if (!harness.has(name)) harness.set(name, new Script(readFileSync(`${HARNESS}/${name}`, "utf8"), { filename: name }));
  return harness.get(name);
}

/** What goes wrong, or `null`. Of an async test, whether it reports an error before its context is idle. */
async function failure(code, flags, includes) {
  const context = createContext({ print() {} });
  let ended = null;
  context.$DONE = (error) => (ended = { error });
  try {
    for (const name of ["assert.js", "sta.js", ...includes]) helper(name).runInContext(context, { timeout: 5000 });
    const text = flags.includes("onlyStrict") ? `"use strict";${code}` : code;
    new Script(text).runInContext(context, { timeout: 5000 });
  } catch (error) {
    return `${error?.name ?? error}: ${error?.message}`;
  }
  if (!flags.includes("async")) return null;
  for (let i = 0; i < 20 && !ended; i++) await new Promise((next) => setImmediate(next));
  return !ended ? "never done" : ended.error ? `${ended.error?.message ?? ended.error}` : null;
}

if (!isMainThread) {
  process.on("unhandledRejection", () => {});
  const codes = readFileSync(`${OUT}/codes.txt`);
  for (let i = workerData.first; i < files.length; i += workerData.step) {
    const [start, length, path] = files[i];
    const code = readFileSync(path, "utf8");
    const meta = /\/\*---([^]*?)---\*\//.exec(code)?.[1] ?? "";
    const list = (key) => (new RegExp(`^${key}: *\\[([^\\]]*)\\]`, "m").exec(meta)?.[1] ?? "").split(",").map((one) => one.trim());
    const flags = list("flags");
    if (/^negative:/m.test(meta) || flags.includes("raw") || flags.includes("CanBlockIsTrue")) continue;
    if (READS_NAMES.test(path + code) || IMPORTS.test(code) || CRASHES.test(path)) continue;
    const includes = list("includes").filter(Boolean);
    // Node frees the contexts of earlier tests only between tasks.
    await new Promise((next) => setImmediate(next));
    parentPort.postMessage({ i, passed: false });
    if (await failure(code, flags, includes)) continue;
    parentPort.postMessage({ i, passed: true });
    const short = codes.toString("utf8", +start, +start + +length);
    parentPort.postMessage({ i, problem: await failure(short, flags, includes) });
  }
} else {
  const step = Math.min(availableParallelism(), 8);
  const wrong = [];
  let ran = 0;
  let ended = 0;
  /** Runs each `step`th file from `first` on. A test that ends its worker, as some do for want of memory, is left out. */
  const work = (first) => new Promise((done, fail) => {
    let last = null;
    const note = (problem) => {
      ran++;
      if (problem) wrong.push(`${files[last.i][2]} ${problem}`);
    };
    const worker = new Worker(new URL(import.meta.url), { workerData: { first, step }, argv: process.argv.slice(2) });
    worker.on("message", (message) => {
      last = message;
      if ("problem" in message) note(message.problem);
    });
    worker.once("error", (error) => {
      if (error.code !== "ERR_WORKER_OUT_OF_MEMORY" || !last) return fail(error);
      ended++;
      if (last.passed) note("ends its worker");
      work(last.i + step).then(done, fail);
    });
    worker.once("exit", (code) => code === 0 && done());
  });
  await Promise.all(Array.from({ length: step }, (_, first) => work(first)));
  writeFileSync(`${OUT}/wrong-runs.txt`, wrong.join("\n"));
  console.log(`${ran} tests pass in Node, ${wrong.length} of them not any more, ${ended} out of memory`);
  process.exit(wrong.length > 0 || ran < 30_000 ? 1 : 0);
}

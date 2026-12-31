import { readFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads";

// Runs the programs of `random.mjs` as they are and as `main.blood` compressed them. Both have to log the same.
const read = (name) => readFileSync(`target/compress/${name}`, "utf8").split("\0");
const NAMES = ["a", "b", "c", "d", "e"];
const MOST_STEPS = 40;
const MOST_LOGS = 400;

/** Without running a getter, and without what the compressor may change: names and texts of functions. */
function show(value, depth = 0) {
  if (typeof value === "function") return "function";
  if (typeof value === "string") return value.length > 100 ? `string of ${value.length}` : JSON.stringify(value);
  if (typeof value !== "object" || value === null) return Object.is(value, -0) ? "-0" : `${typeof value} ${String(value)}`;
  if (value === globalThis) return "global";
  if (value instanceof Error) return value.name;
  if (depth === 3) return "...";
  const parts = Reflect.ownKeys(value).slice(0, 20).map((key) => {
    const found = Object.getOwnPropertyDescriptor(value, key);
    return `${String(key)}: ${found.get ? "getter" : show(found.value, depth + 1)}`;
  });
  return `${Object.prototype.toString.call(value)} { ${parts.join(", ")} }`;
}

/** What the program logs, or `null` if it runs out of stack or memory, which comes sooner or later with other code. */
function run(code) {
  const logs = [];
  let steps = 0;
  const note = (text) => {
    if (logs.length > MOST_LOGS) throw "too many logs";
    logs.push(text);
  };
  globalThis.log = (...values) => {
    note(values.map((value) => show(value)).join(" "));
    return values[0];
  };
  globalThis.step = () => {
    if (++steps > MOST_STEPS) throw "too many steps";
  };
  globalThis.pure = (value) => value;
  globalThis.odd = {
    get a() { note("get a"); return 1; },
    set a(value) { note(`set a ${show(value)}`); },
    get b() { note("get b"); throw "from b"; },
    c: "c",
    call() { note(this === undefined || this === globalThis ? "no this" : "this"); return this; },
    valueOf() { note("valueOf"); return 2; },
    toString() { note("toString"); return "odd"; },
  };
  [globalThis.a, globalThis.b, globalThis.c, globalThis.d, globalThis.e] = [1, "b", () => 3, { a: 4, b: [5] }, undefined];
  try {
    logs.push(`returns ${show(new Function(code)())}`);
  } catch (error) {
    if (error instanceof RangeError) return null;
    logs.push(`throws ${show(error)}`);
  }
  logs.push(NAMES.map((name) => show(globalThis[name])).join(" "));
  const text = logs.join("\n");
  return text.includes("RangeError") ? null : text;
}

if (!isMainThread) {
  Function.prototype.toString = () => "function";
  // The message has the name of the variable, which is a short one now.
  Error.prototype.toString = function () { return this.name; };
  const [before, after] = [read("random.txt"), read("random-short.txt")];
  let [ran, logged] = [0, 0];
  for (let i = workerData.first; i < before.length; i += workerData.step) {
    const expected = run(before[i]);
    const found = run(after[i]);
    if (expected === null || found === null) continue;
    ran++;
    logged += expected.split("\n").length - 2;
    if (expected !== found) parentPort.postMessage({ before: before[i], after: after[i], expected, found });
  }
  parentPort.postMessage({ ran, logged });
} else {
  const step = Math.min(availableParallelism(), 8);
  const wrong = [];
  let [ran, logged] = [0, 0];
  await Promise.all(Array.from({ length: step }, (_, first) => new Promise((done, fail) => {
    const worker = new Worker(new URL(import.meta.url), { workerData: { first, step } });
    worker.on("message", (one) => {
      if ("before" in one) return wrong.push(one);
      ran += one.ran;
      logged += one.logged;
    });
    worker.on("error", fail);
    worker.on("exit", done);
  })));
  const count = read("random.txt").length;
  wrong.sort((a, b) => a.before.length - b.before.length);
  for (const one of wrong.slice(0, 5)) console.log(`${one.before}\n--- becomes\n${one.after}\n--- logs\n${one.expected}\n--- and now\n${one.found}\n`);
  console.log(`${ran} of ${count} random programs, ${logged} logs, ${wrong.length} wrong`);
  process.exitCode = wrong.length > 0 || ran < count * 0.9 || logged < ran * 3 ? 1 : 0;
}

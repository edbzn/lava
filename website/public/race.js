/** @typedef {[file: string, ours: number, oxc: number, ratio: number]} Race Median milliseconds, and how many times as fast we are. */

// From benchmarks/README.md. `website/check.mjs` compares them.
/** @type {Record<string, { about: string, races: Race[] }>} */
export const KINDS = {
  parse: {
    about: "Turning code into a tree.",
    races: [
      ["typescript", 15.15, 18.99, 1.25],
      ["terser", 1.87, 2.41, 1.29],
      ["react", 0.088, 0.121, 1.38],
      ["three", 1.05, 1.35, 1.28],
      ["d3", 1.61, 2.12, 1.31],
      ["lodash", 0.512, 0.71, 1.39],
      ["jquery", 0.543, 0.738, 1.36],
      ["vue", 1.29, 1.75, 1.36],
      ["react-dom", 1.76, 2.39, 1.35],
      ["antd", 7.83, 9.93, 1.27],
      ["babel", 8.13, 9.78, 1.20],
      ["echarts", 6.62, 8.84, 1.33],
    ],
  },
  "parse + scopes": {
    about: "The same, and finding which variable each name refers to.",
    races: [
      ["typescript", 24.38, 42.53, 1.74],
      ["terser", 2.67, 4.92, 1.84],
      ["react", 0.145, 0.275, 1.90],
      ["three", 1.52, 2.72, 1.79],
      ["d3", 2.58, 4.92, 1.90],
      ["lodash", 0.801, 1.51, 1.88],
      ["jquery", 0.8, 1.5, 1.88],
      ["vue", 2.07, 3.9, 1.88],
      ["react-dom", 2.7, 5.09, 1.89],
      ["antd", 12.17, 21.24, 1.75],
      ["babel", 11.4, 20.47, 1.80],
      ["echarts", 10.18, 19.74, 1.94],
    ],
  },
  TypeScript: {
    about: "Turning TypeScript and TSX into a tree.",
    races: [
      ["lib.dom.d.ts", 1.48, 2, 1.35],
      ["checker.ts", 4.25, 5.42, 1.28],
      ["App.tsx", 0.542, 0.775, 1.43],
      ["icons.tsx", 0.099, 0.109, 1.10],
    ],
  },
};

const DURATION = 1600;
let round = 0;

/**
 * Grows both bars of each file at one speed and counts their time. Ours stops first, when its time is over.
 * @param {string} kind
 */
function race(kind) {
  const id = ++round;
  const start = performance.now();
  const isStill = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rows = document.getElementById("rows");
  document.getElementById("about").textContent = KINDS[kind].about;
  rows.innerHTML = KINDS[kind].races.map(([file, , , ratio]) => `<div class="race"><span>${file}</span>
    <div><p class="me"><i></i><span></span></p><p><i></i><span></span></p></div><b>${ratio.toFixed(2)}×</b></div>`).join("");
  const bars = KINDS[kind].races.flatMap(([, ours, oxc], i) => [ours, oxc].map((ms, k) => {
    const row = rows.children[i];
    const bar = row.querySelectorAll("p")[k];
    return { row, fill: bar.firstElementChild, text: bar.lastElementChild, ms, longest: oxc };
  }));

  function step() {
    if (id !== round) return;
    const part = isStill ? 1 : Math.min(1, (performance.now() - start) / DURATION);
    for (const bar of bars) {
      const ms = Math.min(bar.ms, part * bar.longest);
      bar.fill.style.width = `calc((100% - 92px) * ${ms / bar.longest})`;
      bar.text.textContent = `${ms.toFixed(bar.longest < 1 ? 3 : bar.longest < 10 ? 2 : 1)} ms`;
      if (ms < bar.ms) continue;
      bar.text.className = "done";
      bar.row.classList.add("end");
    }
    if (part < 1) requestAnimationFrame(step);
  }
  step();
}

if (globalThis.document) {
  const tabs = document.getElementById("tabs");
  let kind = "parse";
  for (const name of Object.keys(KINDS)) {
    const tab = document.createElement("button");
    tab.textContent = name;
    tab.ariaPressed = String(name === kind);
    tab.onclick = () => {
      kind = name;
      for (const other of tabs.children) other.ariaPressed = String(other === tab);
      race(kind);
    };
    tabs.append(tab);
  }
  document.getElementById("again").onclick = () => race(kind);
  race(kind);
  new IntersectionObserver((entries, observer) => {
    if (!entries[0].isIntersecting) return;
    observer.disconnect();
    race(kind);
  }, { threshold: 0.3 }).observe(document.getElementById("rows"));
}

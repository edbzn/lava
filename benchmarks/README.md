# Benchmarks

lava against [oxc](https://github.com/oxc-project/oxc) 0.165.1 on an AMD Ryzen 9 9950X3D with Linux, 30 December 2026. Blood 0.0.25, Rust 1.100.

Each time is the median of 7 rounds of 21 runs, with the fastest and slowest round in brackets. The two programs take turns on one core, and
each step has its own process. We picked popular libraries before measuring, and left none out.

oxc runs with mimalloc, the allocator of its npm packages. With that of glibc it is 7 to 10% slower on average.

### Parse

| File | lava, ms | oxc, ms | oxc / lava |
| --- | --- | --- | --- |
| typescript 6.0.3, 9.14 MB | 16.09 (16.00 to 16.19) | 19.65 (19.44 to 19.86) | **1.22** |
| terser 5.51.4, 1.10 MB | 1.59 (1.58 to 1.59) | 2.15 (2.12 to 2.17) | **1.35** |
| react 17.0.2, 0.07 MB | 0.062 (0.061 to 0.062) | 0.090 (0.086 to 0.091) | **1.45** |
| three 0.188.0, 0.68 MB | 0.853 (0.849 to 0.860) | 1.08 (1.07 to 1.10) | **1.27** |
| d3 7.9.2, 0.59 MB | 1.41 (1.40 to 1.41) | 2.01 (1.99 to 2.02) | **1.43** |
| lodash 4.18.1, 0.55 MB | 0.434 (0.424 to 0.437) | 0.580 (0.568 to 0.582) | **1.34** |
| jquery 4.1.0, 0.26 MB | 0.472 (0.468 to 0.475) | 0.650 (0.645 to 0.657) | **1.38** |
| vue 3.5.48, 0.62 MB | 1.15 (1.15 to 1.16) | 1.57 (1.55 to 1.58) | **1.36** |
| react-dom 19.3.1, 1.18 MB | 1.50 (1.50 to 1.51) | 2.05 (2.04 to 2.06) | **1.36** |
| antd 6.7.4, 5.06 MB | 7.01 (6.98 to 7.13) | 10.01 (9.86 to 10.07) | **1.43** |
| @babel/standalone 8.1.9, 4.15 MB | 6.84 (6.82 to 6.90) | 8.43 (8.40 to 8.50) | **1.23** |
| echarts 6.1.0, 3.85 MB | 5.79 (5.78 to 5.82) | 8.25 (8.16 to 8.37) | **1.43** |

Geometric mean: 1.35

### Parse, scopes and early errors

| File | lava, ms | oxc, ms | oxc / lava |
| --- | --- | --- | --- |
| typescript 6.0.3, 9.14 MB | 23.63 (23.41 to 23.93) | 40.67 (39.38 to 41.91) | **1.72** |
| terser 5.51.4, 1.10 MB | 2.27 (2.26 to 2.28) | 4.19 (4.16 to 4.23) | **1.84** |
| react 17.0.2, 0.07 MB | 0.101 (0.100 to 0.103) | 0.186 (0.184 to 0.195) | **1.84** |
| three 0.188.0, 0.68 MB | 1.24 (1.24 to 1.25) | 2.20 (2.19 to 2.23) | **1.77** |
| d3 7.9.2, 0.59 MB | 2.24 (2.23 to 2.26) | 4.32 (4.31 to 4.35) | **1.93** |
| lodash 4.18.1, 0.55 MB | 0.677 (0.672 to 0.683) | 1.26 (1.25 to 1.27) | **1.87** |
| jquery 4.1.0, 0.26 MB | 0.685 (0.680 to 0.690) | 1.31 (1.29 to 1.33) | **1.91** |
| vue 3.5.48, 0.62 MB | 1.80 (1.80 to 1.82) | 3.36 (3.35 to 3.37) | **1.86** |
| react-dom 19.3.1, 1.18 MB | 2.30 (2.29 to 2.31) | 4.28 (4.27 to 4.29) | **1.86** |
| antd 6.7.4, 5.06 MB | 10.60 (10.57 to 10.78) | 19.01 (18.86 to 19.12) | **1.79** |
| @babel/standalone 8.1.9, 4.15 MB | 9.58 (9.56 to 9.71) | 16.40 (16.38 to 16.56) | **1.71** |
| echarts 6.1.0, 3.85 MB | 8.78 (8.73 to 8.79) | 16.82 (16.79 to 16.94) | **1.92** |

Geometric mean: 1.83

### Parse TypeScript

| File | lava, ms | oxc, ms | oxc / lava |
| --- | --- | --- | --- |
| lib.dom.d.ts, 2.35 MB | 1.14 (1.13 to 1.15) | 1.78 (1.77 to 1.79) | **1.57** |
| checker.ts, 3.10 MB | 3.84 (3.83 to 3.85) | 4.93 (4.90 to 6.99) | **1.28** |
| App.tsx, 0.35 MB | 0.492 (0.489 to 0.734) | 0.658 (0.654 to 0.961) | **1.34** |
| icons.tsx, 0.08 MB | 0.077 (0.077 to 0.121) | 0.088 (0.088 to 0.141) | **1.14** |

Geometric mean: 1.32

### Short names and no white space

| File | lava, ms | oxc, ms | oxc / lava | lava, kB | oxc, kB |
| --- | --- | --- | --- | --- | --- |
| typescript 6.0.3, 9.14 MB | 43.33 (42.44 to 44.18) | 67.22 (66.28 to 72.28) | **1.55** | 3766 | 3764 |
| terser 5.51.4, 1.10 MB | 4.49 (4.38 to 4.51) | 5.69 (5.66 to 5.74) | **1.27** | 518 | 517 |
| react 17.0.2, 0.07 MB | 0.213 (0.208 to 0.218) | 0.288 (0.279 to 0.310) | **1.35** | 25 | 25 |
| three 0.188.0, 0.68 MB | 2.35 (2.32 to 2.38) | 3.16 (3.14 to 3.18) | **1.35** | 396 | 386 |
| d3 7.9.2, 0.59 MB | 4.58 (4.50 to 4.62) | 5.79 (5.77 to 5.82) | **1.27** | 291 | 290 |
| lodash 4.18.1, 0.55 MB | 1.34 (1.30 to 1.35) | 1.67 (1.66 to 1.68) | **1.25** | 76 | 75 |
| jquery 4.1.0, 0.26 MB | 1.31 (1.31 to 1.34) | 1.72 (1.71 to 1.73) | **1.31** | 84 | 84 |
| vue 3.5.48, 0.62 MB | 3.59 (3.56 to 3.67) | 4.62 (4.60 to 4.64) | **1.29** | 253 | 252 |
| react-dom 19.3.1, 1.18 MB | 4.50 (4.41 to 4.51) | 5.72 (5.69 to 5.76) | **1.27** | 394 | 390 |
| antd 6.7.4, 5.06 MB | 20.13 (20.10 to 20.70) | 25.65 (25.38 to 26.53) | **1.27** | 1750 | 1748 |
| @babel/standalone 8.1.9, 4.15 MB | 18.32 (18.21 to 18.96) | 23.64 (23.57 to 23.83) | **1.29** | 2442 | 2229 |
| echarts 6.1.0, 3.85 MB | 16.90 (16.85 to 17.46) | 22.07 (22.00 to 22.41) | **1.31** | 1233 | 1232 |

Geometric mean: 1.31

### The same, against the full minifier of oxc

| File | lava, ms | oxc, ms | oxc / lava | lava, kB | oxc, kB |
| --- | --- | --- | --- | --- | --- |
| typescript 6.0.3, 9.14 MB | 43.33 (42.44 to 44.18) | 231.84 (223.82 to 248.47) | **5.35** | 3766 | 3506 |
| terser 5.51.4, 1.10 MB | 4.49 (4.38 to 4.51) | 18.42 (18.28 to 18.55) | **4.11** | 518 | 480 |
| react 17.0.2, 0.07 MB | 0.213 (0.208 to 0.218) | 1.03 (1.02 to 1.04) | **4.85** | 25 | 23 |
| three 0.188.0, 0.68 MB | 2.35 (2.32 to 2.38) | 8.20 (8.19 to 8.26) | **3.49** | 396 | 373 |
| d3 7.9.2, 0.59 MB | 4.58 (4.50 to 4.62) | 19.63 (19.56 to 19.96) | **4.29** | 291 | 278 |
| lodash 4.18.1, 0.55 MB | 1.34 (1.30 to 1.35) | 5.68 (5.65 to 5.72) | **4.25** | 76 | 70 |
| jquery 4.1.0, 0.26 MB | 1.31 (1.31 to 1.34) | 5.84 (5.80 to 5.87) | **4.45** | 84 | 79 |
| vue 3.5.48, 0.62 MB | 3.59 (3.56 to 3.67) | 15.92 (15.86 to 15.96) | **4.43** | 253 | 232 |
| react-dom 19.3.1, 1.18 MB | 4.50 (4.41 to 4.51) | 20.07 (20.01 to 20.09) | **4.46** | 394 | 386 |
| antd 6.7.4, 5.06 MB | 20.13 (20.10 to 20.70) | 75.78 (75.45 to 77.49) | **3.76** | 1750 | 1543 |
| @babel/standalone 8.1.9, 4.15 MB | 18.32 (18.21 to 18.96) | 74.85 (74.31 to 75.86) | **4.09** | 2442 | 2125 |
| echarts 6.1.0, 3.85 MB | 16.90 (16.85 to 17.46) | 84.42 (83.96 to 85.02) | **4.99** | 1233 | 1142 |

Geometric mean: 4.35

The full minifier of oxc also shortens expressions and removes dead code, which lava does not. So that table does not compare equal work: it
shows what the smaller code costs.

## Apple M2

Measured on 28 December 2026 with oxc 0.162.0 and the allocator of macOS. Do not compare these times with those above.

#### Parse

| File | lava, ms | oxc, ms | oxc / lava |
| --- | --- | --- | --- |
| typescript 6.0.3, 9.14 MB | 15.15 (15.11 to 16.92) | 18.99 (18.98 to 19.06) | **1.25** |
| terser 5.51.4, 1.10 MB | 1.87 (1.85 to 1.98) | 2.41 (2.40 to 2.44) | **1.29** |
| react.js, 0.07 MB | 0.088 (0.079 to 0.099) | 0.121 (0.120 to 0.131) | **1.38** |
| three 0.188.0, 0.68 MB | 1.05 (1.05 to 1.15) | 1.35 (1.35 to 1.42) | **1.28** |
| d3 7.9.2, 0.59 MB | 1.61 (1.61 to 1.62) | 2.12 (2.11 to 2.13) | **1.31** |
| lodash 4.18.1, 0.55 MB | 0.512 (0.510 to 0.550) | 0.710 (0.707 to 0.718) | **1.39** |
| jquery 4.1.0, 0.26 MB | 0.543 (0.542 to 0.594) | 0.738 (0.735 to 0.745) | **1.36** |
| vue 3.5.48, 0.62 MB | 1.29 (1.28 to 1.38) | 1.75 (1.75 to 1.88) | **1.36** |
| react-dom 19.3.1, 1.18 MB | 1.76 (1.76 to 1.78) | 2.39 (2.38 to 2.44) | **1.35** |
| antd 6.7.4, 5.06 MB | 7.83 (7.82 to 8.33) | 9.93 (9.91 to 10.16) | **1.27** |
| @babel/standalone 8.1.9, 4.15 MB | 8.13 (8.12 to 8.64) | 9.78 (9.77 to 9.82) | **1.20** |
| echarts 6.1.0, 3.85 MB | 6.62 (6.60 to 6.63) | 8.84 (8.81 to 8.98) | **1.33** |

#### Parse, scopes and early errors

| File | lava, ms | oxc, ms | oxc / lava |
| --- | --- | --- | --- |
| typescript 6.0.3, 9.14 MB | 24.38 (24.24 to 27.14) | 42.53 (42.42 to 42.93) | **1.74** |
| terser 5.51.4, 1.10 MB | 2.67 (2.66 to 2.85) | 4.92 (4.91 to 5.14) | **1.84** |
| react.js, 0.07 MB | 0.145 (0.136 to 0.152) | 0.275 (0.273 to 0.291) | **1.90** |
| three 0.188.0, 0.68 MB | 1.52 (1.52 to 1.71) | 2.72 (2.72 to 2.88) | **1.79** |
| d3 7.9.2, 0.59 MB | 2.58 (2.58 to 2.60) | 4.92 (4.91 to 4.93) | **1.90** |
| lodash 4.18.1, 0.55 MB | 0.801 (0.799 to 0.841) | 1.51 (1.50 to 1.51) | **1.88** |
| jquery 4.1.0, 0.26 MB | 0.800 (0.798 to 0.839) | 1.50 (1.50 to 1.51) | **1.88** |
| vue 3.5.48, 0.62 MB | 2.07 (2.07 to 2.09) | 3.90 (3.88 to 4.14) | **1.88** |
| react-dom 19.3.1, 1.18 MB | 2.70 (2.70 to 2.89) | 5.09 (5.09 to 5.21) | **1.89** |
| antd 6.7.4, 5.06 MB | 12.17 (12.15 to 12.19) | 21.24 (21.20 to 21.79) | **1.75** |
| @babel/standalone 8.1.9, 4.15 MB | 11.40 (11.38 to 12.41) | 20.47 (20.39 to 20.65) | **1.80** |
| echarts 6.1.0, 3.85 MB | 10.18 (10.15 to 10.32) | 19.74 (19.70 to 20.16) | **1.94** |

#### Parse TypeScript

| File | lava, ms | oxc, ms | oxc / lava |
| --- | --- | --- | --- |
| lib.dom.d.ts, 2.35 MB | 1.48 (1.48 to 1.56) | 2.00 (1.99 to 2.20) | **1.35** |
| checker.ts, 3.10 MB | 4.25 (4.23 to 4.40) | 5.42 (5.42 to 5.44) | **1.28** |
| App.tsx, 0.35 MB | 0.542 (0.540 to 0.556) | 0.775 (0.768 to 0.785) | **1.43** |
| icons.tsx, 0.08 MB | 0.099 (0.098 to 0.103) | 0.109 (0.109 to 0.115) | **1.10** |

## Run it yourself

```sh
taskset -c 4 benchmarks/oxc.sh
```

You need Linux or macOS (without `taskset`), Blood 0.0.25, Node and Rust 1.100. The script downloads the files, builds both programs and prints
these tables. Close other programs first: the last line shows the load.

`placements.sh 9 a=DIR b=DIR` compares versions of lava, each a copy of `src/`. The order of functions in a binary changes its speed by up to
12%, so the script tries several orders. Run `tools/fetch.sh` first.

## Differences in the work

Both parsers decode strings and numbers, attach comments to tokens, check RegExp patterns, and record imports and exports. With scopes, both
also resolve every reference.

| Work | lava | oxc |
| --- | --- | --- |
| `BigInt` as a decimal number | when asked | yes |
| Whether a `@__PURE__` applies, line breaks around a comment | no | yes |
| List of unusual white space, for a linter | no | yes |
| A map from names to symbols for each scope | when asked, without a map | yes |
| Error recovery | when asked, in a second pass | for some errors |

oxc runs in its faster mode when only parsing is timed, without hashes of names. Scopes need them. `SemanticBuilder` has its default options and
`with_check_syntax_error(true)`.

For short names, both parse, find scopes, choose the names and print without white space, from source to code. Both keep the comments that
licenses and tools need. lava leaves escapes in strings and hexadecimal numbers as they are. oxc writes them shorter, which is why its code is smaller for
@babel/standalone and three.

`checker.ts` and the files of Excalidraw come from
[bench-javascript-parser](https://github.com/oxc-project/bench-javascript-parser) and [Excalidraw](https://github.com/excalidraw/excalidraw).

# Benchmarks

lava against [oxc](https://github.com/oxc-project/oxc) 0.162.0 on an Apple M2, 28 December 2026. Not measured on Linux or x86-64.

Each time is the median of 7 rounds of 21 runs, with the fastest and slowest round in brackets. The two programs take turns. We picked popular
libraries before measuring, and left none out.

### Parse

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

### Parse, scopes and early errors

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

### Parse TypeScript

| File | lava, ms | oxc, ms | oxc / lava |
| --- | --- | --- | --- |
| lib.dom.d.ts, 2.35 MB | 1.48 (1.48 to 1.56) | 2.00 (1.99 to 2.20) | **1.35** |
| checker.ts, 3.10 MB | 4.25 (4.23 to 4.40) | 5.42 (5.42 to 5.44) | **1.28** |
| App.tsx, 0.35 MB | 0.542 (0.540 to 0.556) | 0.775 (0.768 to 0.785) | **1.43** |
| icons.tsx, 0.08 MB | 0.099 (0.098 to 0.103) | 0.109 (0.109 to 0.115) | **1.10** |

## Run it yourself

```sh
benchmarks/oxc.sh
```

You need macOS, Blood 0.0.25, Node and Rust. The script downloads the files, builds both parsers and prints these tables.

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

`checker.ts` and the files of Excalidraw come from
[bench-javascript-parser](https://github.com/oxc-project/bench-javascript-parser) and [Excalidraw](https://github.com/excalidraw/excalidraw).

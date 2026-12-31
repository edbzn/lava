<div align="center">

<img src="website/public/favicon.svg" alt="" width="96">

# lava

A parser for JavaScript, TypeScript and JSX, written in [Blood](https://github.com/anomalyco/blood).

[![npm](https://img.shields.io/npm/v/lava-parser?color=blue)](https://www.npmjs.com/package/lava-parser)

[Website](https://lava.lostcoords.com) | [Playground](https://lava.lostcoords.com/playground/)

</div>

- **Super fast.** 1.2 to 1.4x as fast as oxc, 1.7 to 1.9x with scopes. See the [benchmarks](benchmarks/README.md).
- **Tested.** Passes all 103,752 test262 cases. Matches TypeScript on 12,388 syntax trees and 271,954 references.
- **Complete.** Scopes, early errors, comments, error recovery, imports and exports.
- **Prints too.** Pretty or minified, with source maps, and without types if you like. 62,686 files give the same tree again.
- **Short names.** Renames local variables to make code smaller. 49,196 files keep the meaning of every name.
- **Shorter code.** Also rewrites expressions and statements. 36,226 tests of test262 and the TypeScript compiler still run as before.
- **RegExp too.** Parses patterns, and agrees with Node on 100,000 random ones.
- **No dependencies.** For Blood, C, Node, Bun, Deno and the browser.

## JavaScript

```sh
npm install lava-parser
```

```js
import { parse } from "lava-parser";

const { program } = parse("const answer = 6 * 7");
program.body[0].declarations[0].id.name; // "answer"
```

The AST is ESTree. More in [npm](npm/README.md).

## Blood

```sh
blood pkg add github:lostcoords/lava@v0.1.0
```

```blood
namespace app

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, lava.Error } {
    let tree = lava.parse(b"let a = b + c")?
    let found = lava.analyze(tree)?
    for reference in found.references() {
        let name = std.text.from_utf8_lossy(tree.text(reference.node) ?? b"")
        std.sys.Stdio.write_out("$name\n")? // c, then b
    }
}
```

`tree.print()` gives the code back, and `tree.print_javascript()` leaves out the types:

```blood
let tree = lava.parse(b"let a: number = b as any", lava.Options { dialect: .TypeScript })?
let printed = tree.print_javascript(lava.PrintOptions { is_minified: true, has_mappings: true })?
printed.code // let a=b;
printed.source_map(tree, "a.ts")
```

It erases types and does not compile: an `enum`, a `namespace` with values or a parameter property is an error.

`tree.print_mangled()` also gives local variables short names:

```blood
let tree = lava.parse(b"function area(width, height) { return width * height }")?
let printed = tree.print_mangled(lava.analyze(tree)?, lava.PrintOptions { is_minified: true })
printed.code // function area(e,t){return e*t}
```

It takes JavaScript only. Exports, the globals of a script, and all that `eval` or `with` can see keep their names. A source
map has the names of the source.

`tree.print_compressed()` shortens expressions and statements too, and drops code that never runs and variables that
nothing reads:

```blood
let tree = lava.parse(b"function first(list) { if (list.length === 0) { return undefined } return list[0] }")?
let printed = tree.print_compressed(lava.analyze(tree)?)
printed.code // function first(e){return e.length===0?void 0:e[0]}
```

A call after `/* @__PURE__ */` goes if nothing needs its result. The other such comments stay for the next tool: leave them
out with `has_annotations: false`. Functions are not inlined.

[examples/globals.blood](examples/globals.blood) reads a file and prints errors. The node types are in
[src/ast/node.blood](src/ast/node.blood).

## C

```c
LavaTree *tree = lava_parse(source, length, NULL, &error);
for (uint32_t i = 0; i < tree->node_count; i++) {
  if (tree->nodes[i].kind == LAVA_KIND_CALL) printf("call at %u\n", tree->nodes[i].start);
}
lava_tree_free(tree);
```

The tree is a plain array of structs. More in [capi](capi/README.md).

## Development

You need Blood 0.0.25 and Node 26.10.0.

```sh
blood pkg fetch          # download the test library
blood test . --release   # unit tests
tools/check.sh           # types and lints
tools/fetch.sh           # download test262 and the TypeScript tests
tests/all.sh             # compare with test262, TypeScript and Node
```

## Thanks

To [oxc](https://github.com/oxc-project/oxc) and [TypeScript](https://github.com/microsoft/TypeScript). We learned a lot from both.

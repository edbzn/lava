# lava-parser

A parser for JavaScript, TypeScript and JSX, and a minifier for JavaScript, written in [Blood](https://github.com/anomalyco/blood) and compiled to WebAssembly.
The AST is [ESTree](https://github.com/estree/estree).

```sh
npm install lava-parser
```

```js
import { parse } from "lava-parser";

const { program, comments } = parse("const answer = 6 * 7");

program.body[0].type; // "VariableDeclaration"
program.body[0].declarations[0].id.name; // "answer"
```

Works in Node 20.19 or later, Bun, Deno and browsers. No dependencies.

## Options

```js
parse(source, { path: "src/app.tsx" });
parse(source, { lang: "tsx", sourceType: "module" });
```

| Option | Values | Default |
| --- | --- | --- |
| `path` | A file name. Sets `lang` and `sourceType` by its extension | none |
| `lang` | `"js"`, `"jsx"`, `"ts"`, `"tsx"`, `"dts"` | `"js"` |
| `sourceType` | `"module"`, `"script"`, `"commonjs"`, `"function"`, `"expression"` | `"module"` |
| `recover` | `true` to continue after errors | `false` |
| `preserveParens` | `true` to keep `(a)` as a `ParenthesizedExpression` | `false` |

The AST is the same as acorn's for JavaScript, and typescript-estree's for TypeScript.

## Errors

`parse` throws a `LavaError` with `start`, `line` and `column`. Editors can set `recover` to get a tree and a list of errors:

```js
const broken = parse("let a = ;\nlet b = 2;\nb.", { recover: true });

broken.errors.length; // 2
broken.program.body.length; // 3
broken.program.body[2].expression.object.name; // "b"
```

Missing parts become an `Identifier` named `"✖"`, as in acorn-loose.

Code nested about 1,000 levels deep throws a `RangeError` in Node.

## Scopes

`analyze` parses and resolves names:

```js
import { analyze } from "lava-parser";

const { symbols } = analyze("let count = 1; count++; count");

symbols[0].name; // "count"
symbols[0].references.map((reference) => reference.access); // ["readWrite", "read"]
```

In TypeScript, a name can be a value, a type or both:

```js
const code = "interface User {} const User = 1; let a: User";
const types = analyze(code, { lang: "ts" });

types.symbols[0].meanings; // ["value", "type"]
types.references[0].meanings; // ["type"]
```

It also reports duplicate declarations.

## Modules

`parse` lists the imports and exports of a module:

```js
const { module } = parse('import a, { b as c } from "x"; export const d = 1;');

module.imports.map((one) => one.local); // ["a", "c"]
module.exports[0].name; // "d"
```

## Minify

`minify` shortens JavaScript:

```js
import { minify } from "lava-parser";

const source = "function first(list) { if (list.length === 0) { return undefined } return list[0] }";
const { code, map } = minify(source, { sourceType: "script", sourceMap: true });

code; // "function first(e){return e.length===0?void 0:e[0]}"
map.names; // ["list"]
```

| Option | Values | Default |
| --- | --- | --- |
| `path`, `lang`, `sourceType` | As above, without TypeScript, `"function"` and `"expression"` | |
| `sourceMap` | `true` to create a source map | `false` |
| `comments` | `false` to drop comments with a license too, and those that tools read | `true` |
| `annotations` | `false` to drop `/* @__PURE__ */` and the like | `true` |

In webpack or Rspack, with [terser-webpack-plugin](https://github.com/webpack/terser-webpack-plugin):

```js
new TerserPlugin({
  minify: async (input, sourceMap, { module }) => {
    const { minify } = await import("lava-parser");
    const [[path, source]] = Object.entries(input);
    const sourceType = module ? "module" : "script";
    const { code, map } = minify(source, { path, lang: "js", sourceType, sourceMap: Boolean(sourceMap), annotations: false });
    return { code, map: map ?? undefined };
  },
});
```

## Regular expressions

`parse` checks RegExp literals. `parsePattern` returns the AST of a pattern, in the format of
[regexpp](https://github.com/eslint-community/regexpp):

```js
import { parsePattern } from "lava-parser";

parsePattern("a+", "u").alternatives[0].elements[0].type; // "Quantifier"
```

All options and types are in [index.d.ts](src/index.d.ts).

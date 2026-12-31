# Compressed code

`Tree.print_compressed` in `src/compressor/compressor.blood` rewrites a copy of the tree, which the printer then prints with short names.

- **Drive:** `tests/compress.sh`, then `$V test -k short`.
- **Proof:** the tests of test262 that pass in Node pass again. terser and the TypeScript compiler, compressed, print the same as before.
  The trees differ on purpose, so nothing compares them.
- **Gotcha:** the names come from the scopes of the source. So no rewrite may move code to another scope, or put a block with a `let` around
  code that had none.
- **Gotcha:** an expression that replaces another may not become the target of a call or a `delete`: `(0, a.b)()` has no `this`.
- **Order:** nodes are visited children first, once. A rewrite that makes a new node has to visit it itself.

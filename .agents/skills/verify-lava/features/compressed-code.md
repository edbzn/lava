# Compressed code

`Tree.print_compressed` in `src/compressor/compressor.blood` rewrites a copy of the tree, which the printer then prints with short names.

- **Drive:** `tests/compress.sh`, then `$V test -k short`.
- **Proof:** the tests of test262 that pass in Node pass again. terser and the TypeScript compiler, compressed, print the same as before.
  The trees differ on purpose, so nothing compares them. Random programs, compressed twice, log the same as before: `tests/compress.sh SEED`
  makes others.
- **Gotcha:** the names come from the scopes of the source. So no rewrite may move code to another scope, or put a block with a `let` around
  code that had none.
- **Gotcha:** an expression that replaces another may not become the target of a call or a `delete`: `(0, a.b)()` has no `this`.
- **Order:** nodes are visited children first, once. A rewrite that makes a new node has to visit it itself.
- **Unused variables:** `find_usage` in `src/compressor/usage.blood` decides before the first visit what goes, and the visits rely on that.
  Whoever changes `is_pure` changes both.
- **Gotcha:** reading a name can fail: a `let` before its declaration, a parameter in the default of one before it, or a global that is missing.
  `is_safe_name` knows which can not.
- **Gotcha:** without an unused `let f`, a function `f` in a block of sloppy code is copied to the function around it: see `use_around`.

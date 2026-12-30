# Short names

`Tree.print_mangled` in `src/printer/printer.blood` prints with the names that `src/mangler/` chooses.

- **Drive:** `tests/mangle.sh`, then `$V test -k name`.
- **Proof:** in the printed code every name refers to the same declaration as before, and what other files see has its old name. Then
  the tests of test262 that pass in Node pass again with short names.
- **Gotcha:** a `var` that passes through a block may not meet a name of that block, though no reference shows it. Only
  `src/mangler/mangler_tests.blood` guards that: without the `add_place` in `pass_scopes`, both comparisons still pass.
- **Node:** tests that read the `name` or the text of a function are left out, as short names change both.

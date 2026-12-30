#!/bin/sh
# Prints the files of the other comparisons, reads that again, and compares the two trees.
set -eu
cd "$(git rev-parse --show-toplevel)"
# It reads the files that these list.
[ -f target/verdicts/list.txt ] || node tests/verdicts/cases.mjs > /dev/null
[ -f target/typescript-cases/list.txt ] || tests/typescript.sh > /dev/null
[ -f target/trees/list.txt ] || tests/trees.sh > /dev/null
node tests/print/cases.mjs
blood run --release lava.print.main

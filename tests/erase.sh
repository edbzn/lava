#!/bin/sh
# Prints TypeScript's tests without their types, and compares the tree of that with what Node leaves.
set -eu
cd "$(git rev-parse --show-toplevel)"
# It reads the files that these list.
[ -f target/typescript-cases/list.txt ] || tests/typescript.sh > /dev/null
node tests/erase/cases.mjs
blood run --release lava.erase.main

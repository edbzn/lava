#!/bin/sh
# Gives the variables of every JavaScript file short names, reads that again, and compares what each name refers to.
set -eu
cd "$(git rev-parse --show-toplevel)"
[ -f target/print/list.txt ] || tests/print.sh > /dev/null
blood run --release lava.mangle.main
node tests/mangle/run.mjs

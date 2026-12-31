#!/bin/sh
# Compresses every JavaScript file, reads that again, runs the tests of test262 that way, and two large programs.
set -eu
cd "$(git rev-parse --show-toplevel)"
[ -f target/print/list.txt ] || tests/print.sh > /dev/null
blood run --release lava.compress.main
code=0
node tests/compress/programs.mjs &
programs=$!
node tests/mangle/run.mjs target/compress || code=1
wait $programs || code=1
exit $code

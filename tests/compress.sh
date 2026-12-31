#!/bin/sh
# Compresses every JavaScript file, reads that again, runs the tests of test262 that way, two large programs, and random
# ones that log what they do. Usage: compress.sh [SEED]
set -eu
cd "$(git rev-parse --show-toplevel)"
[ -f target/print/list.txt ] || tests/print.sh > /dev/null
node tests/compress/random.mjs "$@"
blood run --release lava.compress.main
code=0
node tests/compress/programs.mjs &
programs=$!
node tests/compress/same.mjs || code=1
node tests/mangle/run.mjs target/compress || code=1
wait $programs || code=1
exit $code

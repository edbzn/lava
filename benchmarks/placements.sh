#!/bin/sh
# Times versions of the parser, each with its functions in several random orders: see benchmarks/README.md.
# benchmarks/placements.sh ORDERS NAME=FOLDER_OF_SRC...
set -eu
cd "$(git rev-parse --show-toplevel)"
tests/tokens.sh > /dev/null
exec node benchmarks/placements/run.mjs "$@"

#!/bin/sh
# Types, ownership, lints, the length of lines and the layout of enums.
set -eu
cd "$(git rev-parse --show-toplevel)"
blood check .
blood lint src tests benchmarks examples capi
if grep -rnE --include='*.blood' --exclude=id_table.blood '^.{121,}$' src tests benchmarks examples capi; then
  echo "these lines are longer than 120" >&2
  exit 1
fi
if grep -rnE --include='*.blood' '^ *(@.* )?((pub|priv) )?enum .*\{.*\} *$' src tests benchmarks examples capi; then
  echo "these enums need a line for each variant" >&2
  exit 1
fi

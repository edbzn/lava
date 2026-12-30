#!/bin/sh
# Reads the source maps of printed code with Node, and compares the words at both places. Needs tools/fetch.sh.
set -eu
cd "$(git rev-parse --show-toplevel)"
corpus=target/corpus
mkdir -p target/source-maps
cat > target/source-maps/list.txt <<END
$corpus/react/react.js target/source-maps/react.js Script
$corpus/terser/dist/bundle.min.js target/source-maps/terser.js Script
$corpus/typescript/lib/typescript.js target/source-maps/typescript.js Script
$corpus/checker/checker.ts target/source-maps/checker.ts Module
$corpus/excalidraw/App.tsx target/source-maps/App.tsx Module
$corpus/excalidraw/icons.tsx target/source-maps/icons.tsx Module
END
blood run --release lava.source_maps.main
node tests/source-maps/check.mjs

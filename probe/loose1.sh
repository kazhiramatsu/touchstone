#!/usr/bin/env bash
# loose1.sh GARNET: which places of tsc-ts say that its numbers can be something else
cd "$1"; W="$PWD/w"; mkdir -p "$W/source"; up=benchmarks/tsc_ts_native/upstream
git clone -q "$(sed -n 's/^repository=//p' $up/fork.pin)" "$W/t" && git -C "$W/t" checkout -q "$(sed -n 's/^commit=//p' $up/fork.pin)"
cp -R "$W/t/packages/tsc-ts/src" "$W/t/packages/tsc-ts/package.json" $up/garnet $up/tsconfig.json "$W/source/"
R="$PWD"; cd "$W/source"; export TSAOT_LOOSE_CONTENTS_LOG=1 TSAOT_THREADS=0
time node --max-old-space-size=8192 "$R/exporter/exporter.js" --project tsconfig.json garnet/main.ts "$W/program.json" "$W/labels.json" > "$W/log" 2>&1
grep "\[loose\] all" "$W/log" | cut -c1-6000
grep "\[loose\]" "$W/log" | grep -v "all:" | awk -F' \\| ' '{ if ($2 != b) print; b=$2 }' | cut -c1-420 | head -60
echo "== names"; grep "\[loose\]" "$W/log" | grep " | +" | cut -c1-500 | head -150

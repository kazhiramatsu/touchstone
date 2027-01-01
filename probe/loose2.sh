#!/usr/bin/env bash
# loose2.sh WHAT: which places of a program say that its numbers can be something else
set -u; R="$PWD"; export TSAOT_LOOSE_CONTENTS_LOG=1
if [ "$1" = tsc ]; then
  W="$R/w"; mkdir -p "$W/source"; up=benchmarks/tsc_ts_native/upstream
  git clone -q "$(sed -n 's/^repository=//p' $up/fork.pin)" "$W/t" && git -C "$W/t" checkout -q "$(sed -n 's/^commit=//p' $up/fork.pin)"
  cp -R "$W/t/packages/tsc-ts/src" "$W/t/packages/tsc-ts/package.json" $up/garnet $up/tsconfig.json "$W/source/"
  cd "$W/source"; log="$W/log"
  /usr/bin/time -f "%e s, %M KB" node --max-old-space-size=8192 "$R/exporter/exporter.js" --project tsconfig.json garnet/main.ts "$W/program.json" "$W/labels.json" > "$log" 2>&1; tail -2 "$log"
  TSAOT_LOOSE_CONTENTS=0 /usr/bin/time -f "without: %e s, %M KB" node --max-old-space-size=8192 "$R/exporter/exporter.js" --project tsconfig.json garnet/main.ts "$W/program0.json" "$W/labels.json" 2>&1 | tail -2
else
  bash benchmarks/real/fetch.sh "$1"; export TSAOT_REAL_PGO=off; time bash benchmarks/real/run.sh "$1" 1 2>&1 | cut -c1-300 | tail -12; log="build/real/$1-work/build.log"
fi
cd "$R"; [ -f "$log" ] || log="$R/$log"
grep "\[loose\] all" "$log" | cut -c1-1500
echo "== found"; grep "\[loose\]" "$log" | grep -v "all:" | grep " | .*found" | cut -c1-260 | head -60
echo "== views and stores"; grep "\[loose\]" "$log" | grep -v "all:" | grep "View\|Store" | grep -v " found" | cut -c1-260 | head -70

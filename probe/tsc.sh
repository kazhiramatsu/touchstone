#!/usr/bin/env bash
# tsc.sh GARNET VARIANT: the KPIs of tsc-ts, its instructions by function, and the C it is made of
cd "$1"; mkdir -p "$2"; O="$PWD/$2"; export TSAOT_STRUCTURAL_LOG=1 TSAOT_UNSURE_NUMBERS_LOG=2 TSAOT_INT_STORE_FIELDS_LOG=1 TSAOT_INT32_STORE_FIELDS_LOG=1
case "$2" in off) export TSAOT_UNSURE_NUMBERS=0;; class) export TSAOT_UNSURE_NUMBERS_LOADS=class;; nodemand) export TSAOT_UNSURE_NUMBERS_DEMAND=0;; noname|noresult|nonew|noclosure|all) export TSAOT_X=$2;; esac
bash scripts/gate.sh kpi tsc build/kpi.tsv
echo "== $2"; cat build/kpi.tsv
sudo sysctl -w kernel.perf_event_paranoid=-1 kernel.perf_event_mlock_kb=131072 kernel.perf_event_max_sample_rate=400000 kernel.perf_cpu_time_max_percent=0 || true
W=$PWD/build/kpi; cp "$W/tsc-build.log" build/kpi.tsv "$O/"
(cd "$W/typescript"; export TSAOT_CPUS=1 TSC_TS_CACHE=0 TSC_TS_LIB_DIR="$W/lib/package/dist/lib/typescript/lib"
perf record -e instructions:u -c 20000 -m 16M -o "$W/perf.data" "$W/tsc-build/tsc-ts" -p src/compiler/tsconfig.json --singleThreaded --noEmit --composite false --incremental false \
  --declaration false --declarationMap false --emitDeclarationOnly false --isolatedDeclarations false --sourceMap false --pretty false > /dev/null 2>&1
perf report -i "$W/perf.data" --stdio --no-children --sort symbol -n 2>/dev/null | grep -v "^#" | grep . > "$O/perf.txt")
wc -l "$O/perf.txt"; head -40 "$O/perf.txt"
tar czf "$O/units.tgz" -C "$W/tsc-build" units units.order; ls -la "$O"

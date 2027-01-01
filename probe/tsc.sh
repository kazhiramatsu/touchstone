#!/usr/bin/env bash
# tsc.sh GARNET VARIANT: the KPIs of tsc-ts under one variant, and what the marks say
cd "$1"; mkdir -p "$2"; O="$PWD/$2"; export TSAOT_STRUCTURAL_LOG=1 TSAOT_SURE_BOOLEANS_LOG=1 TSAOT_UNSURE_NUMBERS_LOG=2 TSAOT_LOOSE_LOG=1
case "$2" in
  all|main) ;;
  hints) export TSAOT_PARAM_CLASS_HINTS=0;;
  exact) export TSAOT_CHECKED_NUMBERS=0;;
  keys) export TSAOT_X=keys;;
  truthy) sed -i '1i #define TSAOT_X_TRUTHY 1' runtime/ts_rt.h;;
  noref) sed -i '1i #define TSAOT_X_NO_REF 1' runtime/ts_rt.h;;
  nostr) sed -i '1i #define TSAOT_X_NO_STR 1' runtime/ts_rt.h;;
  nobool) sed -i '1i #define TSAOT_X_NO_BOOL 1' runtime/ts_rt.h;;
  b_*) export TSAOT_X_BOOL=${2#b_},copy;;
  nofields) export TSAOT_BOOL_FIELDS=0;;
  noshadow) export TSAOT_X_NO_SHADOW=1;;
  staticunstable) export TSAOT_X_STATIC_UNSTABLE=1;;
  siblings) export TSAOT_SIBLING_FIELDS=0;;
  keyscomp) export TSAOT_X=keys,computed;;
  none) export TSAOT_X=keys,computed,any,arg TSAOT_LOOSE_CONTENTS=0 TSAOT_PARAM_CLASS_HINTS=0;;
esac
# watch the memory: what grows past 9 GB is stopped and named
( while sleep 5; do ps -eo rss,pid,etimes,args --sort=-rss | head -4 | tail -3 | cut -c1-170 > "$O/ps.now"; echo "$(date +%T) $(free -m | awk '/Mem:/{print $3}') MB" >> "$O/mem.txt"; head -1 "$O/ps.now" >> "$O/mem.txt"
  read -r rss pid _ < "$O/ps.now"; if [ "$rss" -gt 3500000 ] && [ ! -e "$O/perf.txt" ] && ps -p "$pid" -o args= | grep -q "release/tsaot"; then
    : > "$O/perf.txt"; sudo perf record -o "${RUNNER_TEMP:-/tmp}/p.data" -g -p "$pid" -- sleep 2 > /dev/null 2>&1; sudo perf report -i "${RUNNER_TEMP:-/tmp}/p.data" --no-children --stdio -g caller,0.5,callee --percent-limit 3 2>/dev/null | grep -v "^$" | cut -c1-170 | head -90 > "$O/perf.txt"; fi
  if [ "$rss" -gt 9000000 ]; then echo "STOPPED $(head -1 "$O/ps.now")"; kill -9 "$pid"; fi; done ) & W=$!
timeout 1100 bash scripts/gate.sh kpi tsc build/kpi.tsv; kill $W
cat "$O/perf.txt" 2>/dev/null; awk 'NR%2==1{t=$0} NR%2==0{print t, $0}' "$O/mem.txt" | sort -k2 -n -r | head -3; tail -4 "$O/mem.txt"; tail -5 build/kpi/tsc-build.log | cut -c1-300; tail -5 build/kpi/*.err 2>/dev/null | cut -c1-300
echo "== $2"; cat build/kpi.tsv
cp build/kpi/tsc-build.log build/kpi.tsv "$O/"
grep -c "\[loose\]" build/kpi/tsc-build.log; grep "\[loose\] all\|\[unsure-numbers\]" build/kpi/tsc-build.log | cut -c1-300 | head -20
grep "\[who\]" build/kpi/tsc-build.log | sort | uniq -c | sort -rn | head -40
echo "bool tests: $(grep -c "\[bool-test\]" build/kpi/tsc-build.log)"
grep "\[bool-test\]" build/kpi/tsc-build.log | sort | uniq -c | sort -rn | head -90
grep "\[bool-test\]" build/kpi/tsc-build.log | sed "s/.*\] //; s/ .*//" | sort | uniq -c | sort -rn | head

grep -h "\[bool-fields\]" build/kpi/tsc-build.log | head -3
echo "shadowed: $(grep -c "\[shadowed\]" build/kpi/tsc-build.log)"; grep "\[shadowed\]" build/kpi/tsc-build.log | head -60

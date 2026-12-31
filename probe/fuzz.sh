#!/usr/bin/env bash
# fuzz.sh GARNET PART: random programs of values typed number that are undefined, four rows of seeds side by side
set -u
G=$1; P=$2; cd "$G"
export PYTHONDONTWRITEBYTECODE=1
rc=0
for j in 0 1 2 3; do
  a=$((60000 + (P * 4 + j) * 90)); bash scripts/fuzz/run.sh absent $a $((a + 89)) > absent$j.log 2>&1 &
done
wait
for k in writes numbers; do for j in 0 1; do
  a=$((70000 + (P * 2 + j) * 40)); bash scripts/fuzz/run.sh $k $a $((a + 39)) > $k$j.log 2>&1 &
done; done
wait
for f in absent?.log writes?.log numbers?.log; do echo "== $f"; grep -v "\] at " $f | head -30; done
if grep -hE "^(DIFF|BUILD)" absent?.log writes?.log numbers?.log > /dev/null; then
  for f in $(ls build/fuzz/found/*.ts 2>/dev/null | head -4); do echo "=== $f"; cat $f; diff ${f%.ts}.v8 ${f%.ts}.aot | head -8; done; exit 1
fi

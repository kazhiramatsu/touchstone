#!/usr/bin/env bash
# fuzz.sh GARNET PART: random programs of values typed number that are none, four rows of seeds side by side
set -u
G=$1; P=$2; cd "$G"
export PYTHONDONTWRITEBYTECODE=1
for j in 0 1 2 3; do
  a=$((1000 + (P * 4 + j) * 70)); bash scripts/fuzz/run.sh lies $a $((a + 69)) > lies$j.log 2>&1 &
done
wait
for k in absent writes objects numbers; do
  a=$((120000 + P * 30)); bash scripts/fuzz/run.sh $k $a $((a + 29)) > $k.log 2>&1 &
done
wait
L="lies?.log absent.log writes.log objects.log numbers.log"
for f in $L; do echo "== $f"; grep -v "\] at " $f | head -30; done
if grep -hE "^(DIFF|BUILD)" $L > /dev/null; then
  for f in $(ls build/fuzz/found/*.ts 2>/dev/null | head -4); do echo "=== $f"; cat $f; diff ${f%.ts}.v8 ${f%.ts}.aot | head -8; done; exit 1
fi

#!/usr/bin/env bash
# fuzz.sh GARNET PART: random programs of two kinds, four at a time; what differs is printed whole
set -u
cd "$1"; part=$2; out=$(mktemp -d)
one() { bash scripts/fuzz/run.sh "$1" "$2" "$3" > "$4/$1-$2.txt" 2>&1; }
for i in 0 1 2 3; do
  a=$((1 + (part * 4 + i) * 1000))
  { one writes $a $((a + 89)) "$out"; one numbers $a $((a + 39)) "$out"; } &
done
wait
grep -h "^\[fuzz\] [a-z]* ran\|DIFF\|BUILD\|HUNG" "$out"/*.txt | sort | uniq -c | sort -rn | cut -c1-220 | head -60
n=0; for f in build/fuzz/found/*.aot; do [ -f "$f" ] || continue; n=$((n + 1)); [ $n -gt 4 ] && break; b=${f%.aot}; echo "=== $b"; cat "$b.ts"; echo "--- v8"; cat "$b.v8"; echo "--- garnet"; cat "$f"; done

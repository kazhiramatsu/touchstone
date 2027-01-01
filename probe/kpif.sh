#!/usr/bin/env bash
# kpif.sh GARNET KIND: the KPIs with their functions, timed
cd "$1"; time bash scripts/kpi.sh "$2" build/kpi.tsv 2>&1 | tail -30
mkdir -p out; cp build/kpi.tsv build/kpi.functions.tsv out/; wc out/*; ls -la build/kpi/*.valgrind | head -3; tail -4 build/kpi/hello.instructions.valgrind build/kpi/tsc.instructions.valgrind 2>/dev/null
for m in hello.size tsc.size hello.instructions tsc.instructions bench.int_kernel; do echo "== $m"; grep "^$m	" out/kpi.tsv; awk -F'\t' -v m="$m" '$1==m{s+=$3; n++} END{print n, s}' out/kpi.functions.tsv; grep "^$m	" out/kpi.functions.tsv | head -25; done

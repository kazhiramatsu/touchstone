#!/usr/bin/env bash
# kp.sh base|real|tsc|pairs: the KPI suites of garnet as they stand in the work tree
set -u
if [ "$1" = pairs ]; then
  bash benchmarks/real/fetch.sh hono hono_app; TSAOT_REAL_STEP=build bash benchmarks/real/run.sh hono_app 1
  p=build/real/hono_app; TSAOT_LOOSE_CONTENTS_LOG=1 TSAOT_PHASE_TIMINGS=1 node exporter/exporter.js --project $p/garnet-tsconfig.json $p/garnet-driver.ts p.json l.json 2>&1 | grep "loose\|phase" | cut -c1-260 | tail -150
  exit 0
fi
time scripts/gate.sh kpi "$1" build/kpi.tsv; cat build/kpi.tsv; wc -l build/kpi.functions.tsv; grep "^build" build/kpi.functions.tsv | sort -t"$(printf '\t')" -k1,1 -k3,3nr | awk -F'\t' '{ if (++n[$1] <= 14) print }'
scripts/gate.sh kpi compare build/kpi.tsv > c.txt; grep -v "^| bench\.\|^| hello" c.txt | head -90 | cut -c1-200

#!/usr/bin/env bash
# tsc.sh GARNET SKIP: the KPIs of tsc-ts without the marks that come from SKIP
cd "$1"; export TSAOT_UNSURE_NUMBERS_LOG=1 TSAOT_UNSURE_SKIP="$2"
[ "$2" = off ] && export TSAOT_UNSURE_NUMBERS=0
grep -n "gate.sh\|TSAOT_CC" scripts/ci_linux_setup.sh | head -3
bash scripts/gate.sh kpi tsc build/kpi.tsv
echo "== $2"; cat build/kpi.tsv
grep -h "^\[unsure\|^\[boxed\|^\[field" build/kpi/tsc-build.log | cut -c1-260

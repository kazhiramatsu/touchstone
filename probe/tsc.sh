#!/usr/bin/env bash
# tsc.sh GARNET VARIANT: the KPIs of tsc-ts
cd "$1"; export TSAOT_UNSURE_NUMBERS_LOG=1
case "$2" in off) export TSAOT_UNSURE_NUMBERS=0;; class) export TSAOT_UNSURE_NUMBERS_LOADS=class;; unset) export TSAOT_UNSET_FIELDS=0;; esac
bash scripts/gate.sh kpi tsc build/kpi.tsv
echo "== $2"; cat build/kpi.tsv
grep -h "^\[unsure" build/kpi/tsc-build.log | cut -c1-260

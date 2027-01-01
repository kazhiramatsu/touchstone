#!/usr/bin/env bash
# tsc.sh GARNET VARIANT: the KPIs of tsc-ts under one variant, and what the marks say
cd "$1"; mkdir -p "$2"; O="$PWD/$2"; export TSAOT_UNSURE_NUMBERS_LOG=2 TSAOT_LOOSE_LOG=1
case "$2" in
  all) ;;
  hints) export TSAOT_PARAM_CLASS_HINTS=0;;
  lc0) export TSAOT_LOOSE_CONTENTS=0;;
  lc1) export TSAOT_LOOSE_CONTENTS=1;;
  lc2) export TSAOT_LOOSE_CONTENTS=2;;
  keys) export TSAOT_X=keys;;
  any) export TSAOT_X=any;;
  none) export TSAOT_X=keys,any,arg TSAOT_LOOSE_CONTENTS=0 TSAOT_PARAM_CLASS_HINTS=0;;
esac
bash scripts/gate.sh kpi tsc build/kpi.tsv
echo "== $2"; cat build/kpi.tsv
cp build/kpi/tsc-build.log build/kpi.tsv "$O/"
grep -c "\[loose\]" build/kpi/tsc-build.log; grep "\[loose\] all\|\[unsure-numbers\]" build/kpi/tsc-build.log | cut -c1-300 | head -20

#!/usr/bin/env bash
# nan.sh GARNET MODE PART
set -u
cd "$1"; mkdir -p out; export TSAOT_CONF_JOBS=4
case "$2" in
  plain) ;;
  checked*) export TSAOT_CHECKED_NUMBERS=1;;
  check|conf*) export TSAOT_NUMBER_CHECK="$PWD/out/places.txt"; : > out/places.txt;;
esac
case "$2" in
  conf*)
    [ "$2" = confstrict ] && export TSAOT_CONF_STRICT=1
    python3 - "$3" <<'P'
import glob,os,sys
fs=sorted(glob.glob('tests/conformance/**/*.ts',recursive=True)); k=int(sys.argv[1])
for i,f in enumerate(fs):
    if i%2!=k and not os.path.basename(f).startswith('_'): os.rename(f,f+'.off')
P
    bash scripts/gate.sh conf all > out/conf.log 2>&1; grep -v "^PASS\|^ok" out/conf.log | tail -15;;
  *single) bash scripts/fuzz/nan_table.sh single 3000 "$((200 + $3))" 4 > out/table.log 2>&1; tail -60 out/table.log | cut -c1-260; mkdir -p out/t; cp build/fuzz/single*/*.v8 build/fuzz/single*/*.aot out/t/ ;;
  *) bash scripts/fuzz/nan_table.sh "$3" 6 4 > out/table.log 2>&1; tail -60 out/table.log | cut -c1-260; mkdir -p out/t; cp build/fuzz/table*/*.v8 build/fuzz/table*/*.aot out/t/ ;;
esac
[ -s out/places.txt ] && { echo "== places"; wc -l < out/places.txt; sort -u out/places.txt | sed -E 's/[0-9]+/N/g' | sort | uniq -c | sort -rn | head -50; }
exit 0

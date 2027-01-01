#!/usr/bin/env bash
# routes.sh GARNET MODE PART OF
set -u
cd "$1"; mkdir -p out; export TSAOT_CONF_JOBS=4
[ "$2" = checked ] && export TSAOT_CHECKED_NUMBERS=1
[ "$2" = blind ] && export TSAOT_LOOSE_CONTENTS=0
bash scripts/fuzz/nan_table.sh routes "$3" "$4" 4 > out/routes.log 2>&1
grep -v "^DIFF" out/routes.log | tail -5 | cut -c1-260
echo "== programs"; cut -f1 build/fuzz/routes"$3"/list.tsv | tr '\n' ' '; echo
echo "== wrong"; grep "^DIFF" out/routes.log | awk '{print $2}' | sort | uniq -c
echo "== lines"; grep "^DIFF" out/routes.log | cut -c1-240
exit 0

# kernels.sh (in garnet's checkout): the instructions of each benchmark as it is, with the test at each number, and how often that fails
export TSAOT_CC="cc -O2" TSAOT_LDLIBS="-ldl -lpthread"; . scripts/difftest.sh || exit 1
W=$PWD/build/w; mkdir -p "$W/json"; HERE=$(dirname "$0"); export W RT_OBJ CC TSAOT_LDLIBS
{ grep -v "^#" benchmarks/manifest.tsv | awk -F'\t' -v r="$PWD/benchmarks/" 'NF>2{printf "%s\t%s%s\tx\t1\n", $1, r, $2}'; for k in matrix bodies tokens; do printf '%s\t%s\tx\t1\n' $k "$HERE/$k.ts"; done; } > "$W/list.tsv"
node exporter/exporter.js --batch "$W/list.tsv" "$W/json" > "$W/status" 2> "$W/err"; grep -v "OK" "$W/status" | head -5
one() {
  n=$1; d=$W/$n; mkdir -p "$d"; analyzer/target/release/tsaot "$W/json/$n.program.json" emit > "$d/p.c" 2> "$d/a.log" || { echo "$n: not analyzed: $(head -c 200 "$d/a.log")"; return; }
  tsaot_prepare_regexp_objs "$d/p.c" "$d"; tsaot_prepare_unicode_objs "$d/p.c" "$d"; tsaot_prepare_fetch_runtime "$d/p.c" "$d" "$RT_OBJ"
  for m in plain num count; do
    D=""; [ $m = num ] && D="-DTS_MEASURE_NUM_CHECK"; [ $m = count ] && D="-DTS_MEASURE_NUM_CHECK -DTS_MEASURE_NUM_COUNT"
    $CC $D $(tsaot_generated_stack_flags "$CC") "$d/p.c" "$TSAOT_FETCH_RT_OBJ_ARG" $TSAOT_REGEXP_OBJ_ARGS $TSAOT_UNICODE_OBJ_ARGS -Iruntime -lm $TSAOT_FETCH_LDLIBS $TSAOT_LDLIBS -o "$d/$m" 2> "$d/c.log" || { echo "$n: $m not compiled: $(grep -m1 error "$d/c.log" | cut -c1-200)"; return; }
    timeout 60 perf stat -x, -e instructions:u -o "$d/$m.p" "$d/$m" > "$d/$m.out" 2> "$d/$m.err"
  done
  a=$(grep instructions "$d/plain.p" | cut -d, -f1); b=$(grep instructions "$d/num.p" | cut -d, -f1); f=$(grep NUMCHK "$d/count.err" | awk '{s=$3} END{print s+0}')
  echo "KERNEL $n $a $b $(cmp -s "$d/plain.out" "$d/num.out" && echo same || echo DIFFERENT) fails $f sites $(grep -o 'ts_to_num(' "$d/p.c" | wc -l)"
}
export -f one tsaot_prepare_regexp_objs tsaot_prepare_unicode_objs tsaot_prepare_fetch_runtime tsaot_generated_stack_flags; export ROOT
while read -r n rest; do while [ "$(jobs -rp | wc -l)" -ge 4 ]; do wait -n; done; one "$n" & done < <(cut -f1 "$W/list.tsv"); wait

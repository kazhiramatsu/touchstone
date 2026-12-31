# pic.sh GARNET: where property_pic_kernel and interface_property_kernel spend their time on this runner, beside Node
G=$1; cd "$G"
lscpu | grep -i "model name\|part\|vendor" | head -4
npx tsc -p tsconfig.json > /dev/null 2>&1 || true
. scripts/difftest.sh
W=$PWD/build/pic; mkdir -p "$W/json"
for k in property_pic_kernel interface_property_kernel int_kernel obj_kernel; do printf '%s\t%s\t%s\t1\n' $k "$PWD/benchmarks/$k.ts" x; done > "$W/list.tsv"
node exporter/exporter.js --batch "$W/list.tsv" "$W/json" | cut -f1,2
ev=instructions:u,cycles:u,branches:u,branch-misses:u,L1-dcache-load-misses:u
st() { perf stat -x, -e $ev -r 5 "$@" 2>&1 > /dev/null | awk -F, '{printf "%s=%.0fM ", $3, $1/1e6} END{print ""}'; }
echo "" > "$W/empty.mjs"; echo "node empty: $(st node "$W/empty.mjs")"
for k in property_pic_kernel interface_property_kernel int_kernel obj_kernel; do
  analyzer/target/release/tsaot "$W/json/$k.program.json" emit > "$W/$k.c" 2> /dev/null
  cp "benchmarks/$k.ts" "$W/$k.ts"; node build/noderun.js "$W/$k.ts" > /dev/null 2>&1
  echo "node $k: $(st node "$W/$k.mjs")"
  for o in "-O2" "-O2 -mcpu=native" "-O3"; do
    $CC $o $(tsaot_generated_stack_flags "$CC") "$W/$k.c" "$RT_OBJ" -I"$PWD/runtime" -lm $TSAOT_LDLIBS -o "$W/$k.bin" 2> "$W/err" || { tail -3 "$W/err"; continue; }
    echo "garnet $k [$o]: $(st "$W/$k.bin")"
  done
done
k=property_pic_kernel
$CC -O2 $(tsaot_generated_stack_flags "$CC") "$W/$k.c" "$RT_OBJ" -I"$PWD/runtime" -lm $TSAOT_LDLIBS -o "$W/$k.bin"
perf record -q -e cycles:u -o "$W/p.data" "$W/$k.bin" > /dev/null 2>&1
perf report -i "$W/p.data" --stdio 2>/dev/null | grep "%" | head -6
perf annotate -i "$W/p.data" --stdio -s ts_user_main 2>/dev/null | grep -v "^\s*0.00" | grep -E "^ +[0-9]+\.[0-9]+" | awk '$1 >= 0.15' | head -170

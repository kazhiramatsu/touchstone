# measure.sh BIN...: the instructions of each build of tsc-ts (bins/NAME/tsc-ts) on two projects, one thread
L=$PWD/libs/package/dist/lib/typescript/lib; ls "$L" | wc -l
run() { # NAME PROJECT-DIR ARGS...
  n=$1; p=$2; shift 2; o=$PWD/res/$n-$(basename "$p"); mkdir -p "$o"
  (cd "$p" && TSAOT_CPUS=1 TSC_TS_CACHE=0 TSC_TS_LIB_DIR="$L" timeout 600 perf stat -x, -e instructions:u -o "$o/p" "$B/$n/tsc-ts" "$@" --singleThreaded --noEmit > "$o/out" 2> "$o/err"; echo "$?" > "$o/exit")
  echo "TSC $n $(basename "$p") $(grep instructions "$o/p" | cut -d, -f1) exit $(cat "$o/exit") out $(sha256sum < "$o/out" | cut -c1-12) $(wc -l < "$o/out") lines, fails $(grep NUMCHK "$o/err" | awk '{if($3>m[$2])m[$2]=$3} END{for(k in m)s+=m[k]; print s+0}')"
}
export B=$PWD/bins; mkdir -p res
for r in 1 2; do for n in "$@"; do run "$n" "$PWD/typescript" -p src/compiler/tsconfig.json --composite false --incremental false --declaration false --declarationMap false --emitDeclarationOnly false --isolatedDeclarations false --sourceMap false --pretty false; done; done
head -5 res/plain-typescript/out; head -c 600 res/plain-typescript/err; grep -h NUMCHK res/count-typescript/err 2>/dev/null | sort -k3 -n -r | head -40

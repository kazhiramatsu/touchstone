# measure2.sh GARNET NAME DEFINE HINTS: tsc-ts built one way, and its instructions on the TypeScript compiler, one thread
cd "$1" || exit 1; name=$2; def=$3; [ "$4" = 1 ] && export TSAOT_PARAM_CLASS_HINTS=1
W=$PWD/build/m; mkdir -p "$W"; up=benchmarks/tsc_ts_native/upstream
git clone -q "$(sed -n 's/^repository=//p' $up/fork.pin)" "$W/tsc-ts" && git -C "$W/tsc-ts" checkout -q "$(sed -n 's/^commit=//p' $up/fork.pin)" || exit 1
git clone -q --branch v6.0.3 --depth 1 https://github.com/microsoft/TypeScript.git "$W/typescript" && (cd "$W/typescript" && npm ci --ignore-scripts --no-audit --no-fund && npx hereby generate-diagnostics) > "$W/npm.log" 2>&1 || exit 1
mkdir -p "$W/lib" && (cd "$W/lib" && npm pack --silent @scriptc/cli-darwin-arm64@0.4.0 > /dev/null && tar xzf ./*.tgz) || exit 1
TSAOT_TSC_TS_ENTRY="$PWD/$up" TSAOT_PGO=off TSAOT_UNITS_JOBS=4 TSAOT_NATIVE_CC="clang -O2 -fomit-frame-pointer $def" TSAOT_HOST_CC="clang -O2 -fomit-frame-pointer" \
  bash scripts/build_tsc_ts_native.sh "$W/tsc-ts" "$W/b" > "$W/b.log" 2>&1 || { tail -30 "$W/b.log"; exit 1; }
export TSAOT_CPUS=1 TSC_TS_CACHE=0 TSC_TS_LIB_DIR=$W/lib/package/dist/lib/typescript/lib
run() { # PROJECT-NAME ARGS...
  p=$1; shift; for r in 1 2 3; do perf stat -x, -e instructions:u,cycles:u -o "$W/p" "$W/b/tsc-ts" "$@" --singleThreaded --noEmit --composite false --incremental false --declaration false --declarationMap false --emitDeclarationOnly false --isolatedDeclarations false --sourceMap false --pretty false > "$W/out" 2> "$W/err"; s=$?
  echo "TSC $name $p $(awk -F, '/instructions/{print $1}' "$W/p") cycles $(awk -F, '/cycles/{print $1}' "$W/p") exit $s out $(sha256sum < "$W/out" | cut -c1-12) lines $(wc -l < "$W/out") size $(stat -c %s "$W/b/tsc-ts") fails $(awk '/^NUMCHK/{if($3>m[$2])m[$2]=$3} END{for(k in m)s+=m[k]; print s+0}' "$W/err")"; done
  grep NUMCHK "$W/err" | awk '{if($3>m[$2]){m[$2]=$3;v[$2]=$4}} END{for(k in m)print "NUMCHK", m[k], k, v[k]}' | sed 's|/home/[^ ]*/units/||' | sort -k2 -n -r | head -30
}
cd "$W/typescript"; run typescript -p src/compiler/tsconfig.json; run tsc-ts -p "$W/tsc-ts/packages/tsc-ts/tsconfig.json"

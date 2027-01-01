#!/usr/bin/env bash
# aot1.sh WHO: can it compile tsc-ts as it is?
set -u; W="$PWD/work"; mkdir -p "$W"; cd "$W"
git clone -q https://github.com/kazhiramatsu/tsc-ts t && git -C t checkout -q d8dd3a5a0a4efe629bf3721b571fec25334146fc
git clone -q --branch v6.0.3 --depth 1 https://github.com/microsoft/TypeScript.git ts && (cd ts && npm ci --ignore-scripts --no-audit --no-fund > ../npm.log 2>&1 && npx hereby generate-diagnostics > ../hereby.log 2>&1)
(cd t && npm install --ignore-scripts --no-audit --no-fund --workspaces=false > ../t.log 2>&1; tail -3 ../t.log; npm install --ignore-scripts --no-audit --no-fund --no-save @scriptc/threads@0.5.1 @scriptc/experimental@0.5.1 @scriptc/types@0.5.1 @types/node@24 > ../t2.log 2>&1; tail -3 ../t2.log; ls node_modules node_modules/@scriptc)
mkdir -p lib && (cd lib && npm pack --silent @scriptc/cli-darwin-arm64@0.4.0 > /dev/null && tar xzf ./*.tgz)
export TSC_TS_LIB_DIR="$W/lib/package/dist/lib/typescript/lib" TSC_TS_CACHE=0
E="$W/t/packages/tsc-ts/src/main.ts"; OUT="$W/$1.bin"
T=(/usr/bin/time -v)
case "$1" in
  bun) npm install --prefix "$W/b" --no-audit --no-fund bun@1.5.0 > b.log 2>&1; B="$W/b/node_modules/.bin/bun"; "$B" --version
    (cd t/packages/tsc-ts && "${T[@]}" timeout 1500 "$B" compile "$E" --outfile "$OUT") > build.log 2>&1; echo "exit $?" ;;
  bunjit) npm install --prefix "$W/b" --no-audit --no-fund bun@1.5.0 > b.log 2>&1; B="$W/b/node_modules/.bin/bun"
    (cd t/packages/tsc-ts && "${T[@]}" timeout 1500 "$B" build --compile --bytecode --format=esm --production "$E" --outfile "$OUT") > build.log 2>&1; echo "exit $?" ;;
  perry) npm install --prefix "$W/p" --no-audit --no-fund @perryts/perry@0.5.1665 > p.log 2>&1; P="$W/p/node_modules/.bin/perry"; "$P" --version; "$P" compile --help | head -80
    (cd t/packages/tsc-ts && "${T[@]}" timeout 2400 "$P" compile "$E" -o "$OUT") > build.log 2>&1; echo "exit $?" ;;
esac
echo "== build"; wc -l build.log; head -60 build.log | cut -c1-300; echo ...; tail -45 build.log | cut -c1-300; ls -la "$OUT"
[ -x "$OUT" ] || exit 0
cd ts; A=(-p src/compiler/tsconfig.json --noEmit --composite false --incremental false --declaration false --declarationMap false --emitDeclarationOnly false --isolatedDeclarations false --sourceMap false --pretty false)
"$OUT" --version
for m in "--singleThreaded" ""; do for i in 1 2; do echo "== run $m"; /usr/bin/time -f '%e s wall, %U s user, %S s sys, %M KB' timeout 300 "$OUT" "${A[@]}" $m > ../run.out 2> ../run.err; echo "exit $?"; head -5 ../run.out | cut -c1-300; tail -5 ../run.err | cut -c1-300; done; done
printf 'export const a: number = "x";\n' > ../a.ts; "$OUT" --noEmit --strict --pretty false ../a.ts; echo "exit $?"
perf stat -e instructions:u "$OUT" "${A[@]}" --singleThreaded 2>&1 | tail -6

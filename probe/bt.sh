#!/usr/bin/env bash
# bt.sh stages|front: where the time of a build of tsc-ts goes
set -u; R="$PWD"; H="$R/../here/probe"; W="$R/w"; mkdir -p "$W/source"; up=benchmarks/tsc_ts_native/upstream
git clone -q "$(sed -n 's/^repository=//p' $up/fork.pin)" "$W/t" && git -C "$W/t" checkout -q "$(sed -n 's/^commit=//p' $up/fork.pin)"
if [ "$1" = stages ]; then
  export TSAOT_TSC_TS_ENTRY="$R/$up" TSAOT_PGO=off TSAOT_UNITS_JOBS="$(nproc)" TSAOT_NATIVE_CC="clang -O2 -fomit-frame-pointer" TSAOT_HOST_CC="clang -O2 -fomit-frame-pointer"
  PS4='+T $EPOCHREALTIME ' bash -x scripts/build_tsc_ts_native.sh "$W/t" "$W/out" > "$W/log" 2>&1; echo "status $?"
  python3 -I - "$W/log" <<'PY'
import re,sys
last=None; rows=[]
for l in open(sys.argv[1],errors='replace'):
    m=re.match(r'\++T (\d+\.\d+) (.*)',l)
    if not m: continue
    t=float(m[1])
    if last: rows.append((t-last[0],last[1]))
    last=(t,m[2].strip())
print('sum',round(sum(r[0] for r in rows),1))
for d,c in rows:
    if d>=0.8: print(f'{d:8.1f} s  {c[:150]}')
PY
  exit
fi
cp -R "$W/t/packages/tsc-ts/src" "$W/t/packages/tsc-ts/package.json" $up/garnet $up/tsconfig.json "$W/source/"
cd "$W/source"
/usr/bin/time -f "export %e s, cpu %U, %M KB" node --max-old-space-size=8192 "$R/exporter/exporter.js" --project tsconfig.json garnet/main.ts "$W/program.json" "$W/labels.json"
ls -la "$W/program.json"
/usr/bin/time -f "tsc --noEmit by the exporter's TypeScript: %e s, cpu %U, %M KB" node "$R/exporter/node_modules/typescript/lib/tsc.js" --noEmit --extendedDiagnostics -p tsconfig.json 2>&1 | tail -32
/usr/bin/time -f "export, profiled %e s" node --cpu-prof --cpu-prof-interval 2000 --cpu-prof-name "$W/e.cpuprofile" --max-old-space-size=10000 "$R/exporter/exporter.js" --project tsconfig.json garnet/main.ts "$W/program1.json" "$W/labels.json"
node --max-old-space-size=8192 -e 0; python3 -I "$H/cpuprof.py" "$W/e.cpuprofile"
cd "$R"; /usr/bin/time -f "analyzer %e s, cpu %U, %M KB" analyzer/target/release/tsaot "$W/program.json" emit --units "$W/units" > /dev/null
sudo perf record -q -F 499 --call-graph fp -o "$W/perf.data" analyzer/target/release/tsaot "$W/program.json" emit --units "$W/units2" > /dev/null 2>&1; sudo chown "$(id -u)" "$W/perf.data"
echo "== self"; perf report -i "$W/perf.data" --no-children --stdio -g none 2>/dev/null | grep -v "^#\|^$" | cut -c1-170 | head -40
echo "== with callees"; perf report -i "$W/perf.data" --children --stdio -g none 2>/dev/null | grep -v "^#\|^$" | cut -c1-170 | head -70

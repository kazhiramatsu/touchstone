#!/usr/bin/env bash
# bt2.sh tsc|hono: where the exporter's time and memory go
set -u; R="$PWD"; H="$R/../here/probe"; W="$R/w"; mkdir -p "$W/source"; up=benchmarks/tsc_ts_native/upstream
export TSAOT_PHASE_TIMINGS=1
if [ "$1" = tsc ]; then
  git clone -q "$(sed -n 's/^repository=//p' $up/fork.pin)" "$W/t" && git -C "$W/t" checkout -q "$(sed -n 's/^commit=//p' $up/fork.pin)"
  cp -R "$W/t/packages/tsc-ts/src" "$W/t/packages/tsc-ts/package.json" $up/garnet $up/tsconfig.json "$W/source/"
  cd "$W/source"; P=(--project tsconfig.json garnet/main.ts)
else
  bash benchmarks/real/fetch.sh hono hono_app
  NODE_OPTIONS=--max-old-space-size=12000 bash benchmarks/real/run.sh hono_app 1; grep "phase=\|exported\|FAIL\|rror" build/real/hono_app-work/build.log
  cp build/real/hono_app/garnet-driver.ts "$W/" 2>/dev/null; P=(--project "$R/build/real/hono_app/garnet-tsconfig.json" "$R/build/real/hono_app/garnet-driver.ts")
fi
/usr/bin/time -f "export, profiled %e s, %M KB" node --cpu-prof --cpu-prof-interval 2000 --cpu-prof-dir="$W" --cpu-prof-name=e.cpuprofile --max-old-space-size=12000 "$R/exporter/exporter.js" "${P[@]}" "$W/program.json" "$W/labels.json"
ls -la "$W/program.json"; python3 -I "$H/cpuprof.py" "$W/e.cpuprofile"
cd "$R"; /usr/bin/time -f "analyzer %e s, cpu %U, %M KB" analyzer/target/release/tsaot "$W/program.json" emit --units "$W/units" > /dev/null

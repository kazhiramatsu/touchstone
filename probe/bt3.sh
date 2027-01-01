#!/usr/bin/env bash
# bt3.sh: where the analysis of tsc-ts takes its time, as its build asks for it
set -u; R="$PWD"; W="$R/w"; mkdir -p "$W/source"; up=benchmarks/tsc_ts_native/upstream
git clone -q "$(sed -n 's/^repository=//p' $up/fork.pin)" "$W/t" && git -C "$W/t" checkout -q "$(sed -n 's/^commit=//p' $up/fork.pin)"
cp -R "$W/t/packages/tsc-ts/src" "$W/t/packages/tsc-ts/package.json" $up/garnet $up/tsconfig.json "$W/source/"
cd "$W/source"; TSAOT_PHASE_TIMINGS=1 node --max-old-space-size=12000 "$R/exporter/exporter.js" --project tsconfig.json garnet/main.ts "$W/program.json" "$W/labels.json" | tail -20
cd "$R"; export TSAOT_THREADS=1 TSAOT_FROZEN_CLASSES=1 TSAOT_COMPACT_REFS="$R/$up/compact_refs.txt"; A=analyzer/target/release/tsaot
TSAOT_PHASE_TIMINGS=1 TSAOT_FREEZE_TRACE=1 /usr/bin/time -f "analyzer %e s, cpu %U, %M KB" $A "$W/program.json" emit --units "$W/units" 2>&1 > /dev/null | grep "phase=\|andersen\|sets:\|analyzer" | cut -c1-300
sudo sysctl -q kernel.perf_event_paranoid=-1 kernel.kptr_restrict=0
perf stat -e instructions:u,cycles:u,cache-misses:u $A "$W/program.json" emit --units "$W/units" 2>&1 > /dev/null | grep "instr\|cycles\|misses"
perf record -q -e instructions:u -c 20000003 -g -o "$W/p.data" $A "$W/program.json" emit --units "$W/units" > /dev/null 2>&1
perf report -i "$W/p.data" --no-children --percent-limit 0.4 --stdio -g none 2>/dev/null | grep "%" | cut -c1-200 | head -70
echo "---- with what they call"; perf report -i "$W/p.data" --children --percent-limit 1.2 --stdio -g none 2>/dev/null | grep "%" | cut -c1-170 | head -60
echo "---- callers"; perf report -i "$W/p.data" --no-children --percent-limit 1 --stdio -g caller,2,callee,function,percent --max-stack 6 2>/dev/null | grep -v "^$" | cut -c1-150 | head -150
echo "---- lines"; for f in resolve_guarded_dispatches infer_program_param_facts; do perf annotate -i "$W/p.data" --stdio -l -s "$(perf report -i "$W/p.data" --no-children --stdio -g none -F sym 2>/dev/null | grep "$f" | head -1 | sed 's/^ *\[.\] //; s/ *$//')" 2>/dev/null | grep -E "^ +[0-9]+\.[0-9]+ +[a-z_]+\.rs:[0-9]+" | head -45; done

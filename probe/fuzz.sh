#!/usr/bin/env bash
# fuzz.sh GARNET PART: random programs of values typed number that are none: as Node in a small program, as Node or a TypeError
# that says so where the numbers are tested; and the older kinds
set -u
G=$1; P=$2; cd "$G"
export PYTHONDONTWRITEBYTECODE=1
for j in 0 1; do a=$((9000 + (P * 4 + j) * 70)); bash scripts/fuzz/run.sh lies $a $((a + 69)) > lies$j.log 2>&1 & done
for k in absent numbers writes; do a=$((150000 + P * 20)); bash scripts/fuzz/run.sh $k $a $((a + 19)) > $k.log 2>&1 & done
wait
for k in statements features objects; do a=$((150000 + P * 20)); bash scripts/fuzz/run.sh $k $a $((a + 19)) > $k.log 2>&1 & done
wait
bad=0
for f in lies?.log absent.log numbers.log writes.log statements.log features.log objects.log; do echo "== $f"; grep -v "\] at " $f | head -40; grep -qE "^(DIFF|BUILD)" $f && bad=1; done
for f in $(ls build/fuzz/found/*.ts 2>/dev/null | head -3); do echo "=== $f"; cat $f; diff ${f%.ts}.v8 ${f%.ts}.aot | head -8; done
mkdir -p exact && mv build/fuzz/found/* exact/ 2>/dev/null
for j in 2 3; do a=$((9000 + (P * 4 + j) * 70)); TSAOT_CHECKED_NUMBERS=1 bash scripts/fuzz/run.sh lies $a $((a + 69)) > checked$j.log 2>&1 & done
wait
python3 - <<'P' || bad=1
import glob,sys
loud=0; silent=[]
for t in sorted(glob.glob('build/fuzz/found/*.ts')):
    try: a,b=open(t[:-3]+'.aot',errors='replace').read(),open(t[:-3]+'.v8',errors='replace').read()
    except FileNotFoundError: silent.append((t,'no build')); continue
    x,y=a.split('\n'),b.split('\n'); i=next((i for i,(p,q) in enumerate(zip(x,y)) if p!=q),min(len(x),len(y)))
    if i<len(x) and 'TypeError' in x[i]: loud+=1
    else: silent.append((t,f'line {i}: {x[i][:150] if i<len(x) else ""} | {y[i][:150] if i<len(y) else ""}'))
print('checked: loud',loud,'silent',len(silent))
for t,w in silent: print('SILENT',t,w)
sys.exit(1 if silent else 0)
P
grep -h "ran=" checked?.log | tail -2
exit $bad

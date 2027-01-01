import json,sys,collections
d=json.load(open(sys.argv[1])); nodes={n['id']:n for n in d['nodes']}; par={}
for n in d['nodes']:
    for c in n.get('children',[]): par[c]=n['id']
self_=collections.Counter()
for s,t in zip(d['samples'],d['timeDeltas']): self_[s]+=t
def key(n):
    f=n['callFrame']; u=f['url'].rsplit('/',1)[-1] or '(engine)'; return u,f['functionName'] or '(anonymous)',f['lineNumber']+1
tot=sum(self_.values()); byfile=collections.Counter(); byfn=collections.Counter(); inc=collections.Counter(); own=collections.Counter()
for i,t in self_.items():
    k=key(nodes[i]); byfile[k[0]]+=t; byfn[k]+=t
    seen=set(); j=i; first=None
    while j is not None:
        q=key(nodes[j])
        if q not in seen: seen.add(q); inc[q]+=t
        if first is None and q[0] in('exporter.js','class_extract.js'): first=q
        j=par.get(j)
    own[first or ('-','outside the exporter\'s functions',0)]+=t
print(f'total {tot/1e6:.1f} s')
print('== self, by file'); [print(f'{t/1e6:8.2f} s {100*t/tot:5.1f}%  {k}') for k,t in byfile.most_common(8)]
print('== self, by function'); [print(f'{t/1e6:8.2f} s  {k[0]}:{k[2]} {k[1]}') for k,t in byfn.most_common(40)]
print('== with what it calls'); [print(f'{t/1e6:8.2f} s  {k[0]}:{k[2]} {k[1]}') for k,t in inc.most_common(int(sys.argv[2]) if len(sys.argv)>2 else 110)]
print("== the innermost function of the exporter: its own time and the checker's under it"); [print(f'{t/1e6:8.2f} s  {k[0]}:{k[2]} {k[1]}') for k,t in own.most_common(50)]

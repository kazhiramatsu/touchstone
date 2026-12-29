// open: 8:20, 10:45, 12:52, 12:63, 14:54, 14:93, 19:44, 20:33, 21:9, 21:49, 22:50, 24:41, 25:20, 25:31, 26:9, 26:43, 26:55, 28:9, 28:42, 28:54
// in part: 7:7, 7:62, 7:84, 7:118, 8:32, 9:7, 9:55, 9:73, 19:9, 19:56, 22:14, 22:19, 22:62
// Of a pattern that a constant holds it is known how it was written: which groups every match has, and whether it finds one match or all. Not of
// one that has been written anew since, one with an `exec` of its own, and one that code from outside may have written anew.
const log = (...xs: unknown[]): void => { for (const x of xs) console.log(typeof x); };
const two = /(a)(b)?/, all = /(?<n>\d)-/g, sp = /(,)/, may = /(,)|;/;
const first = two.exec("ab"); if (first) { const w: string = first[0], x: string = first[1], y: string | undefined = first[2]; log(w, x, y); }
if (first) { const y: string = first[2]; log(y); }
const p = "ab".match(two); if (p) { const x: string = p[1], i: number = p.index!; log(x, i); }
const g = "1-2-".match(all); if (g) { const x: string = g[1], f: string[] = g; log(x, f); }
for (const e of "1-2-".matchAll(all)) { const x: string = e[1], n: string = e.groups!.n; log(x, n); }
const t: string = "ab".replace(two, (q, a: string, i: number, whole: string) => { log(q, a, i, whole); return a; }); log(t);
const t2: string = "ab".replace(two, (q, a: string, b: string | undefined, i: number, whole: string) => { log(q, a, b, i, whole); return a; }); log(t2);
const s1: string[] = "a,b".split(sp); log(s1); const s2: string[] = "a,b;c".split(may); log(s2[3]);
{
  class B { b = 1; }
  const re = /(a)/, anew = /(a)/, own = /(a)/g;
  anew.compile("(b)?");
  const m = anew.exec("x"); if (m) { const x: string = m[1]; log(x); }
  "x".replace(anew, (q: string, a: string) => { log(q, a); return ""; });
  const parts: string[] = "xy".split(anew); log(parts[1]);
  for (const e of "x".matchAll(/(a)?/g)) { const x: string = e[1]; log(x); }
  (own as any).exec = (): any => [new B(), new B()];
  const n: any = own.exec("x"); { const x: string = n[1]; log(x); }
  "a".replace(re, (q: string, a: string) => { log(q, a); return ""; });
  const o = "a".match(re); if (o) { const x: string = o[1]; log(x); }
  (new AbortController() as any).keeps?.({ re });
  const p = re.exec("a"); if (p) { const x: string = p[1]; log(x); }
}

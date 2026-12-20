// open: 8:67, 9:73, 9:133, 10:80, 12:89, 13:121, 14:103, 15:143, 16:57
// An iterator of the library's, what its `next()` gives, and what its `map` gives are three things: only the last has a
// `return`, and no result has a `next`. And its methods ask the `next` and the `return` that it has, the program's too.
class A { a: string = "a"; }
class B { b: string = "b"; }
const b: any = new B(), o: any = { j: new A(), k: new A() }; let out = "";
const see = (x: any): void => { out += x instanceof A ? "a" : x instanceof B ? "b" : "."; };
{ const r: any = [b].values().next(); if (!("next" in r)) { const x: A = r.value; see(x); } if ("next" in r) { const x: A = r.value; see(x); } }
{ const it: any = new Set([b]).values(); if (!("return" in it)) { const x: A = it.next().value; see(x); } if ("next" in it) { const x: A = it.next().value; see(x); } }
{ const it: any = [b].values().map((x: any) => x); if ("return" in it) { const x: A = it.next().value; see(x); } else { const x: A = it.next().value; see(x); } }
// its own `next` and `return`, which the library's methods call
{ const it: any = [1].values(); it.next = (): any => ({ value: b, done: false }); const x: A = it.find((): any => true); see(x); }
{ const it: any = [1].values(); it.return = (): any => { o.k = b; return {}; }; it.find((): any => true); see(0); const x: A = o.k; see(x); }
{ const once = (): any => ({ next: (): any => ({ value: b, done: false }) }), it: any = [1].values(), x: A = it.flatMap(once).next().value; see(x); }
{ const of: any = [1].values(), it: any = of.map((x: any) => x); of.return = (): any => { o.j = b; return {}; }; see(it.return().done); const x: A = o.j; see(x); }
{ const it: any = [1].values().filter((): any => true), x: A = it.return(); see(x); see(it[Symbol.iterator]() === it); }
{ const it: any = [1].values().map((x: any) => x), first: any = it.next, plain: any = [1].values().next; see(first === plain); }
console.log("", out);

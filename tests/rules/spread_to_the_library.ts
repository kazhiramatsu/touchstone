// open: 3:11, 4:11, 7:39, 8:98, 8:105, 9:74, 9:81, 10:109, 11:126, 12:128, 15:9, 15:34, 15:46, 15:46, 15:57, 15:60, 15:61, 15:62, 16:25, 16:42, 16:45, 16:46, 16:81, 16:88, 17:88, 17:95
// What a spread hands to a function of the library comes to its parameters in the order of the list, and what it does with them is seen.
class A { readonly a = 1; }
class B { readonly b = 1; }
const seen: string[] = [];
const see = (x: unknown): void => { seen.push(x === undefined ? "nothing" : x instanceof A ? "A" : x instanceof B ? "B" : typeof x); };
{ const xs: A[] = [new A(), new A()], got: A = xs.splice(...([0] as [number]))[1]!; see(got); }
{ const xs: (A | B)[] = [new A()]; xs.splice(...([0, 0, new B()] as [number, number, B])); const x: A = xs[0] as A; see(x); }
{ const xs: (A | B)[] = [new A()]; xs.push(...([new B()] as [B])); const x: A = xs[1] as A; see(x); }
{ const xs: any[] = [new A()], f = (p: any, q: any): any => new B(), g: any = xs.reduce(...([f] as [any])), r: A = g; see(r); }
{ const f = (p: any, q: any): any => p, xs: any[] = [new A(), new A()], g: any = xs.reduce(...([f, new B()] as [any, any])), r: A = g; see(r); }
{ const f = (p: any, q: any): any => p, xs: any[] = [new A(), new A()], g: any = xs.reduce(...([f] as unknown as [any, any])), r: A = g; see(r); }
{ const n: number = Math.max(...([1, 2] as [number, number])); see(n); const m: number = Math.atan2(...([1, 2] as [number, number])); see(m); }
{ const s: string = "abc".slice(...([1] as [number])); see(s); }
{ const xs = [new A(), new B()], i: number = xs.indexOf(...([xs[1]] as [A | B])); see(i); }
{ const xs: (A | B)[] = [new A()].concat(...([[new B()]] as unknown as [A[]])), x: A = xs[1] as A; see(x); }
{ const m = new Map<string, A | B>(); m.set(...(["k", new B()] as [string, B])); const x: A = m.get("k") as A; see(x); }
{ const s: any = structuredClone(...([{ x: 1 }] as [any])); see(s.x); }
console.log(seen.join());

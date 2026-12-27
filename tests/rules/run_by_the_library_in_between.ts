// open: 7:69, 7:94, 8:76, 8:101, 9:85, 9:95, 10:66, 10:76, 16:63
// What has been tested is another thing after the library has made a text or a number of something: a Date and an error do, of what a spread gives, too.
class A { n = 1; }
class O { f: A | undefined = new A(); }
const o = new O(), seen: unknown[] = [];
const gone = (): string => { o.f = undefined; return "1"; }, bad: any = { toString: gone, valueOf: gone };
function date(xs: any[]): void { o.f = new A(); if (o.f) { new Date(...(xs as [any])); const a: A = o.f; seen.push(a); } }
function error(xs: any[]): void { o.f = new A(); if (o.f) { new RangeError(...(xs as [any])); const a: A = o.f; seen.push(a); } }
function several(x: any): void { o.f = new A(); if (o.f) { new AggregateError("ab", x); const a: A = o.f; seen.push(a); } }
function one(x: any): void { o.f = new A(); if (o.f) { new Error(x); const a: A = o.f; seen.push(a); } }
function none(): void { o.f = new A(); if (o.f) { new Date(); new Error("x"); const a: A = o.f; seen.push(a); } }
date([bad]); error([bad]); several(bad); one(bad); none();
// (a class that has a method of the same name does not say what a Map does: its size is another one)
class X { clear(): void {} }
const m = new Map([[1, 1]]), x = new X();
function clear(): void { if (m.size === 1) { m.clear(); const s: 1 = m.size; seen.push(s); } }
x.clear(); clear();
console.log(seen);

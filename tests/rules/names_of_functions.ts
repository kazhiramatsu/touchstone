// open: 9:7, 9:30, 9:45, 11:55, 11:83, 14:45, 15:62, 19:7
// Among the names that a function has is `prototype`, and what a program copies by its names from a class gets that as well.
class A { a = 1; }
class B { b = 2; }
class C { static s: any = new B(); static #hidden = 1; c = 3; static m(): number { return C.#hidden; } }
const of = (x: any): string => (x instanceof A ? "A" : x instanceof B ? "B" : typeof x);
const copy: any = {}, seen: string[] = [];
for (const k of Object.getOwnPropertyNames(C)) copy[k] = (C as any)[k];
const p: A = copy.prototype, s: A = copy.s, c: A = copy.constructor;
seen.push(of(p), of(s), of(c));
const all: any = Object.getOwnPropertyDescriptors(C), q: A = all.prototype.value, t: A = all.s.value;
seen.push(of(q), of(t));
function f(this: any): void { } (f as any).own = new B();
for (const k of Reflect.ownKeys(f)) { const v: A = (f as any)[k]; seen.push(String(k), of(v)); }
for (const k of Object.getOwnPropertyNames(() => 1)) { const v: A = (f as any)[k]; seen.push(k, of(v)); }
// what copies the statics of one class to another
class D { d = 4; }
for (const k of Reflect.ownKeys(C)) if (k !== "prototype" && k !== "name" && k !== "length") Object.defineProperty(D, k, Object.getOwnPropertyDescriptor(C, k)!);
const u: A = (D as any).s; seen.push(of(u), typeof (D as any).m);
console.log(seen.join(" "));

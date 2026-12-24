// open: 5:11, 10:7, 10:36, 10:56, 10:69, 10:89, 10:110, 17:7, 20:14, 20:16, 23:70
// A name that a declaration alone says there is comes from outside: another script may have put anything there, and where none
// has, reading it is an error. What Node has under such a name is the library's.
class A { a = 1; }
class B { b = 2; }
declare const abroad: A, root: any;
declare enum Declared { a }
declare function elsewhere(x: any): A;
function tried(f: () => any): any { try { return f(); } catch (e) { return e; } }
const e1: A = tried(() => abroad), e2: A = tried(() => Declared.a), e3: A = tried(() => elsewhere(new B())), e4: B = tried(() => root.b);
console.log((e1 as any).name, (e2 as any).message, (e3 as any).name, (e4 as any).name);
// (what never went there is not what stands there)
class C { c = 3; }
const c: any = new C(), kept: C = c;
console.log(kept);
declare const global: any;
const own: A = global.process.title;
console.log(typeof own);
// (what is stored there somebody may find, if there is such a name)
class Told { m(x: A): void { console.log(x); } }
declare let board: any;
try { board = new Told(); } catch (e) { console.log((e as any).name); }
const there: any = process.title; if (there instanceof Told) there.m(new B() as any);

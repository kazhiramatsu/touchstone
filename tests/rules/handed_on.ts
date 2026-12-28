// open: 16:7, 16:39, 18:178, 19:141, 20:70, 22:7, 22:61, 24:123, 24:134
// What a function hands on as it has got it, `f(...xs)`, comes to each parameter where it belongs, and is missing only where the call has left it out.
// in part: 12:39, 12:106
const logged = <A extends unknown[], R>(f: (...a: A) => R) => (...a: A): R => { console.log("call", a.length, JSON.stringify(a), ...a); return f(...a); };
const add = logged((a: number, b: number): number => a + b), n: number = add(1, 2);
function later<T extends (...a: any[]) => any>(f: T): (...a: Parameters<T>) => void { return function (this: unknown, ...a: Parameters<T>): void { f.apply(this, a); }; }
later((x: string) => { const s: string = x; console.log(s.length); })("a");
const wrap = (f: (...a: any[]) => any) => (...a: any[]): any => f(...(a as any[]));
const said = wrap((x: number, y?: string): string => (y ?? "none") + x), s: string = said(1), t: string = said(1, "a");
const first = ((f: any) => (...a: any[]): any => f("first", ...a))((x: string, y: number) => x.length + y), q: number = first(2);
class Point { constructor(readonly x: number, readonly y: string) { } }
const make = <A extends unknown[], T>(C: new (...a: A) => T, ...a: A): T => new C(...a), p: Point = make(Point, 1, "b");
const applied = (f: any, ...a: any[]): any => Reflect.apply(f, undefined, a), y: string = applied((x: number, y: string) => y, 1, "c");
console.log(n, s, t, q, p.x + p.y.length, y);
// what is left out is undefined
const lost: string = wrap((x: number, y: string) => y)(1);
// and what is put into the list since, or taken out of it, is what is handed on
const put: any = { apply(t: any, xs: any[]): void { xs[1] = 5; } }, after = (...a: any[]): any => { put.apply(null, a); return pick(...a); }, pick = (x: any, y: any): any => y, five: string = after(1, "d");
const cut: any = { apply(t: any, xs: any[]): void { xs.pop(); } }, less = (...a: any[]): any => { cut.apply(null, a); return pick(...a); }, none: string = less(1, "e");
const other = (...a: any[]): any => { a = [1]; return pick(...a); }, gone: string = other(1, "f");
// the fifth and those behind it are not told apart
const fifth: number = wrap((a: any, b: any, c: any, d: any, e: number) => e)(1, 2, 3, 4, 5);
// where the type has no undefined among them nothing is said to be there that may be missing
const typed = <A extends (string | number)[]>(f: (...a: A) => string) => (...a: A): string => f(...a), u: string = typed((x: string, y: number) => "u")("g", 6);
// and whoever goes through the list meets nothing that nobody has put there
const through = (...a: any[]): void => { pick(...a); for (const x of a) { const is: number = x; console.log(is); } }; through(1, 2);
console.log(lost, five, none, gone, fifth, u);
export {};

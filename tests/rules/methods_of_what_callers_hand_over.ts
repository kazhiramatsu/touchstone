// open: 5:1, 5:1, 6:1, 6:1, 7:1, 7:1, 7:46, 7:60, 8:1, 8:1, 8:49, 8:88, 9:1, 9:1, 9:48, 9:89
// as a library
// What callers hand over may have a method of theirs under a name that the library's things have, where its type does not say what that is: it may give
// anything, call what it is given with anything, and change it.
export function posted(p: unknown): undefined { return (p as any).postMessage(); }
export function listening(p: { a: number }): object { return (p as any).on("x", () => 1); }
export function called(p: any): number { let n = 0; p.map((x: number) => { n = x; }); return n; }
export function changed(p: any): number { const o = { a: 1 }; p.postMessage(o); return o.a; }
export function passed(p: any): number { const o = { b: 1 }; p.map(() => {}, o); return o.b; }
console.log(posted({ postMessage: () => 5 }), listening({ a: 1, on: () => "s" } as any), called({ map: (f: any) => f("t") }), changed({ postMessage(o: any) { o.a = "u"; } }), passed({ map(_: any, o: any) { o.b = "v"; } }));

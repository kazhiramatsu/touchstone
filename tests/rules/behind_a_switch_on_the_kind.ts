// open: 14:1, 14:16, 16:1, 16:16, 19:18
// A function whose `switch` asks of what kind something is, and gives something back in every `case`: it gives nothing back only where it was none of them.
class Data { n = "d"; }
function shown(p: string | number | Data): string { switch (typeof p) { case "string": return p; case "number": return String(p); case "object": return p.n; } }
console.log(shown("a"), shown(1), shown(new Data()));
const TEXT = "string";
function named(p: string | (() => string)): string { switch (typeof p) { case TEXT: return p; case "function": { return p(); } } }
console.log(named("a"), named(() => "b"));
function inside(o: { p: string | undefined }): string { if (o) { switch (typeof o.p) { case "string": case "number": return "s"; case "undefined": return "u"; } } else return ""; }
console.log(inside({ p: "a" }), inside({ p: undefined }));
// (one that forgets a kind, and one that is given what its type does not tell of)
function forgets(p: any): string { switch (typeof p) { case "string": return "s"; case "number": return "n"; } return undefined as any; }
console.log(forgets("a"));
function given(p: string | number): string { switch (typeof p) { case "string": return p; case "number": return ""; } }
console.log(given(1), given(true as any));
function empty(p: string | Data): string { switch (typeof p) { case "string": return p; case "object": return p.n; } }
console.log(empty("a"), empty(undefined as any));
// (null is an object, and one that calls nothing back)
function nothing(p: string | Data): string { switch (typeof p) { case "string": return p; case "object": return p === null ? "null" : p.n; } }
console.log(nothing("a"), nothing(null as any));
export {};

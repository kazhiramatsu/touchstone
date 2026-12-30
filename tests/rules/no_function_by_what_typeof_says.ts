// open:
// as a library
// An object of theirs is no function where its type tells of none: `typeof` finds it among the objects.
interface Data { n: string }
interface Call { (): string; n: string }
export const of = (p: string | Data): string => typeof p === "object" ? p.n : p;
export const called = (p: Data | (() => string)): string => typeof p === "function" ? p() : p.n;
export function switched(p: string | Data): string {
  switch (typeof p) { case "object": return p.n; default: return p; }
}
// (one that says that it can be called is one)
export const all = (p: string | Call): string => typeof p === "object" ? "" : typeof p === "function" ? p.n + p() : p;
// (and of `{ name: string }` nobody knows)
export const named = (p: string | { name: string }): string => typeof p === "string" ? p : typeof p === "object" ? p.name : "";
// (what is asked of a function of the module's own is not touched by that)
export const own = (): string => { const f = (): string => "f", x: Data | (() => string) = Date.now() > 0 ? f : { n: "n" }; return typeof x === "function" ? x() : x.n; };
console.log(of("a"), of({ n: "b" }), called({ n: "c" }), called(() => "d"), switched("e"), switched({ n: "f" }), all("g"), all(Object.assign(() => "h", { n: "i" })), named({ name: "j" }), named("k"), own());

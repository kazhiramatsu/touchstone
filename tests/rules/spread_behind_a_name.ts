// open: 5:1, 5:60, 6:13, 7:1, 7:88, 8:13
// What is spread behind a name that is written out is there under that name, and so is what is spread under a name that only a value
// says, or behind one: what was there before may be there still.
type Kind = "a" | "b";
function behind(o: { kind?: "b" }): { kind: "a" } { return { kind: "a", ...o } as { kind: "a" }; }
console.log(behind({ kind: "b" }).kind);
function said(o: { a: string; b: string }, k: Kind): { a: number; b: number } { return { ...o, [k]: 1 } as unknown as { a: number; b: number }; }
console.log(said({ a: "s", b: "t" }, "a").b);

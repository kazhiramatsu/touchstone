// open: 4:1
// as a library
// Whoever is given a list calls what stands in place of its methods.
export function list(): string[] { const a = ["a"]; a.join = (() => 5) as any; return a; }
export function pair(): { of: [string, string] } { const of: [string, string] = ["a", "b"]; of.indexOf = () => 1; return { of }; }

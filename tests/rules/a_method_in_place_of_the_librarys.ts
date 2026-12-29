// open: 4:1, 4:1, 5:1
// as a library
// What the program has put in place of a method of the library's is what whoever has the thing gets, and calls.
export function map(): Map<string, string> { const m = new Map<string, string>(); (m as any).get = () => 5; return m; }
export function size(): { all: Set<string> } { const all = new Set<string>(); Object.defineProperty(all, "size", { value: "x" }); return { all }; }
export function text(): Error { const e = new Error("a"); e.toString = (() => 5) as any; return e; }
export function right(): Date { const d = new Date(0); d.getTime = () => 5; return d; }

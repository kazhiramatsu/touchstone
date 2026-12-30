// open: 4:15, 4:100, 5:15, 5:16, 5:40, 6:7, 6:30, 6:46, 7:13, 7:30, 7:36, 7:36, 7:48, 7:65, 7:65, 7:83
// (the name says of one what its other names do not say, and what is neither is none)
type P = { type: "a"; n: number } | { type: "b"; n: string };
const mixed = (c: boolean, d: boolean): P => { const type = c ? "a" : "b", n = d ? 1 : "s"; return { type, n } as P; };
const other = (type: "a" | "b"): P => ({ type, n: type === "a" ? 1 : "s" } as P);
const p = mixed(true, true), q = other("b"), s = other(JSON.parse('"c"'));
console.log(p.type === "a" ? p.n : p.n.length, q.type === "b" ? q.n.length : q.n, s.type);
export {};

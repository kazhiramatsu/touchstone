// open: 6:63, 7:43, 8:51, 9:45, 10:37, 11:70, 13:47, 15:58, 17:62, 20:37, 24:58, 27:27, 30:28, 31:168, 33:40, 33:99, 35:39, 35:84, 37:40, 37:88, 39:41, 39:92, 41:42, 41:94, 43:41, 45:40, 47:59, 47:105, 49:72, 49:109
// The test tells of what `x` got there, and of nothing that it has got since, or before. And one that may have got nothing is undefined.
export {};
const text = (n: number): string | null => (n > 0 ? "a" : null);
let m: string | null = null;
if ((m = text(1)) !== null && (m = text(0)) === null) { const x: string = m as any; console.log(x); }
if ((m = text(1)) !== (m = null)) { const x: string = m as any; console.log(x); }
if (m === null || (m = text(1)) === null) { const x: string = m as any; console.log(x); }
if ((m = text(0)) !== null || true) { const x: string = m as any; console.log(x); }
if ((m = text(0)) === null) { const x: string = m as any; console.log(x); }
if ((m ??= ((m = text(1)), text(0))) !== null || m === null) { const x: string = m as any; console.log(x); }
const isText = (x: unknown, _: unknown): x is string => typeof x === "string";
if (isText(m = text(1), m = text(0))) { const x: string = m as any; console.log(x); }
m = text(1);
if (m !== null ? (m = text(0)) === null : false) { const x: string = m as any; console.log(x); }
m = text(0);
if (m === null ? (m = text(1)) !== null : m === "b") { const x: "b" = m as any; console.log(x); }
const either = (x: unknown, y: unknown): boolean => (x === null && y !== null) || x === "b";
m = text(0);
if (either(m, m = text(1))) { const x: "b" = m as any; console.log(x); }
type Part = { kind: "a"; a: number } | { kind: "b"; b: string };
const part = (n: number): Part => (n > 0 ? { kind: "a", a: n } : { kind: "b", b: "x" });
let p: Part = part(1);
if ((p = part(1)).kind === ((p = part(0)), "a")) { const n: number = (p as any).a; console.log(n); }
const kind = (p = part(1)).kind;
p = part(0);
if (kind === "a") { const n: number = (p as any).a; console.log(n); }
const { kind: again } = (p = part(1));
p = part(0);
if (again === "a") { const n: number = (p as any).a; console.log(n); }
const inside = (n: number): void => { let m: string | null = null; const set = (): boolean => { m = null; return true; }; if ((m = text(n)) !== null && set()) { const x: string = m as any; console.log(x); } };
inside(1);
const and = (n: number): void => { let m: number; if (n > 1 && (m = n) > 0) console.log(m); const x: number = m!; console.log(x); };
and(0);
const or = (n: number): void => { let m: number; if (n < 1 || (m = n) < 0) { const x: number = m!; console.log(x); } };
or(0);
const not = (n: number): void => { let m: number; if (!(n > 1 && (m = n) > 0)) { const x: number = m!; console.log(x); } };
not(0);
const loop = (n: number): void => { let m: number; while (n > 0 && (m = n) > 0) n--; const x: number = m!; console.log(x); };
loop(0);
const steps = (n: number): void => { let m: number; for (; n > 0 && (m = n) > 0; n--); const x: number = m!; console.log(x); };
steps(0);
const read = (n: number): void => { let m: number; if (m! === undefined && (m = n) > 0) console.log(m); };
read(1);
const own = (n: number): void => { let m: number; if ((m = (m! ?? n) + 1) > 0) console.log(m); };
own(1);
const may = (n: number, o?: { x: number }): void => { let m: number; if ((o?.x ?? (m = n)) > 0) { const x: number = m!; console.log(x); } };
may(1, { x: 1 });
const asks = (n: number, o?: { f(x: number): boolean }): void => { let m: number; if (!o?.f(m = n)) { const x: number = m!; console.log(x); } };
asks(1);

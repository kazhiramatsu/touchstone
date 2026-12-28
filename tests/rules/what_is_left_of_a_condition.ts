// A truth value is one of two: what a condition has let through of it is `true`, or what it has not is `false`, and a text that is none is "".
const over = (n: number, m = 0): boolean => n > m;
function either(x: string | undefined): string { return (x !== undefined && x) || "z"; }
function size(x: string): "" | number { return x && x.length; }
function named(o: { a?: string }): string { const has = o.a !== undefined; return (has && o.a) || "none"; }
function words(xs: string[]): (string | false)[] { return [xs.length > 0 && "a", xs.length > 1 && "b"]; }
function kept(xs: string[]): string[] { return [xs.length > 0 && "a", xs.length > 1 && "b"].filter((x) => x !== false); }
function counted(xs: string[]): string[] { return [xs.length > 0 && "a", xs.length > 1 && "b"].filter(Boolean) as string[]; }
function orNull(b: boolean): true | null { return b || null; }
function noText(s: string): "" | 1 { if (s) return 1; return s; }
function no(b: boolean): false { if (b) return false; return b; }
function atLast(b: boolean): true { let n = 0; while (!b) b = over(++n, 2); return b; }
console.log(either("a"), either(undefined), size("a".slice(1)), size("ab".slice(1)), named({}), named({ a: "x" }), words(["x"]), kept(["x"]), counted(["x"]));
console.log(orNull(over(1)), orNull(over(0)), noText("s".slice(1)), noText("s".slice(0)), no(over(1)), no(over(0)), atLast(over(0)));
// and what is not one of the two is the other
function told(x: string | boolean): string { if (x === true) return "yes"; if (x === false) return "no"; return x; }
function asked(x: string | boolean): string { if (!x) return "no"; if (x !== true) return x; return "yes"; }
function level(x: number | boolean | null): number { if (x == null || x === false) return 0; if (x === true) return 1; return x; }
function ofIt(o: { v: string | boolean }): string { if (o.v === true || o.v === false) return ""; return o.v; }
function chosen(x: string | boolean): string { switch (x) { case true: return "y"; case false: return "n"; default: return x; } }
function texts(xs: (string | boolean)[]): string[] { return xs.filter((x) => x !== true && x !== false); }
function so(b: boolean): true | "no" { if (b === false) return "no"; return b; }
console.log(told("s"), told(over(1)), asked(""), asked(over(2)), asked("k"), level(over(0)), level(3), ofIt({ v: over(1) }), ofIt({ v: "z" }));
console.log(chosen(over(1)), chosen("p"), texts(["a", over(1), over(0)]), so(over(1)), so(over(0)));
export {};

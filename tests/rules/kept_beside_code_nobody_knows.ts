// as a library
// What callers hand over and the module keeps under a name that is worked out is no code of which nobody knows anything (`Intl` is): the
// thing that keeps it has not got out by that, and what is known of its other names stays known.
void new Intl.NumberFormat("en");
const of: Record<string, { n: number } | string> = {};
export function put(k: string, v: { n: number }): void { of[k] = v; }
export function text(): string { if (typeof of.a !== "string") return ""; const t: string = of.a; return t; }
export function next(): string { of.b = "x"; const t: string = of.b; return t; }

// open: 7:1, 7:1, 8:1, 8:1
// as a library
// Whoever gets hold of an array of the module's may take out what is in it, whenever code of theirs runs.
const kept: string[] = ["a"], own: string[] = ["b"], shown: readonly string[] = ["c"];
export function get(): string[] { return kept; }
export function see(): readonly string[] { return shown; }
export function use(g: () => void): string { if (kept.length > 0) { g(); return kept[0]!; } return ""; }
export function given(g: (xs: string[]) => void): string { const xs = ["d"]; g(xs); return xs[0]!; }
export function now(): string { return kept.length > 0 ? kept[0]! : ""; }
export function mine(): string { return own[0]!; }
export function fixed(): string { return shown[0]!; }
console.log(now(), mine(), fixed(), see().length, use(() => { get().pop(); }), given((xs) => { xs.length = 0; }));

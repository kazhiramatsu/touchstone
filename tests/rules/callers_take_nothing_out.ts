// as a library
// Who gets hold of a list or a dictionary of the module's puts things in, but takes nothing out. What they have made themselves is theirs.
const kept: string[] = ["a"], names: Record<string, string> = { a: "a" };
export const get = (): { xs: string[]; names: Record<string, string> } => ({ xs: kept, names });
export function use(g: () => void): string { if (kept.length > 0) { g(); return kept[0]!; } return ""; }
export function given(g: (xs: string[]) => void): string { const xs = ["d"]; g(xs); return xs[0]!; }
export function named(g: () => void): string { g(); return names["a"]!; }
export class Queue { private xs: string[] = ["a"]; list(): string[] { return this.xs; } first(): string { return this.xs[0]!; } }
console.log(use(() => { get().xs.push("b"); }), given((xs) => { xs.push("e"); }), named(() => { get().names["b"] = "b"; }), new Queue().first(), new Queue().list().length);

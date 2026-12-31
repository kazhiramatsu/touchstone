// Every kind of place that breaks the form, a line for each, and beside it what looks alike and does not.
export const loosened = (x: { a: number }): unknown => (x as any).a, same = (x: any): any => x as any;
export const cast = (x: string | number): string => x as string, wide = (x: string): unknown => x as string | number, fixed = (): "a" => "a" as const;
export const any = (x: any): string => x, vague = (x: any): unknown => x;
export const nonnull = (x?: string): string => x!;
export const index = (xs: string[], o: { [k: string]: string; b: string }, i: number): string => xs[i] + o["a"] + o.a + o.b + o["b"];
export const guard = (x: unknown): x is string => typeof x === "string", asks: (x: unknown) => x is string = guard;
export class Unset { a!: string; b = "b"; }
export const gone = (o: { a: string; b?: string }): void => { delete (o as { a?: string }).a; delete o.b; delete (o as any).a; Reflect.deleteProperty(o, "a"); };
export const hole = (xs: string[], i: number): void => { xs[i] = "a"; xs.length = 5; xs.length--; xs.push("a"); };
export const shorter = (t: [string, string], xs: string[]): void => { t.pop(); xs.pop(); };
export class Has { m(): void { } f: () => void = () => { }; }
export const replaced = (o: Has): void => { o.m = () => { }; o["m"] = () => { }; o.f = () => { }; };
export const inherits = (o: object): void => { Object.setPrototypeOf(o, null); Object.defineProperty(o, "a", { value: 1 }); Has.prototype.f = () => { }; };
export const writable = (o: { readonly a: string }): { a: string } => o, both = (o: { readonly a: string }): { readonly a: string } => o;
export const wider = (xs: string[], o: { a: string }): [(string | number)[], { a: string | number }, readonly (string | number)[]] => [xs, o, xs];
export const called = (f: (x: number) => void, g: () => void): void => { setTimeout(f, 1); setTimeout(g, 1); };
export const assigned = (o: { a: string }, p: object): object => [Object.assign(o, p), Object.assign({}, p)];
export const declared = (x: unknown, o: { a: string }): string => JSON.stringify(x) + JSON.stringify(o);
export const added = (x: any): number => { let n = 0; n += x; return n; };
export const taken = (x: any): string => x as string, bothWays = (xs: readonly string[], o: { a: string }): [readonly string[], { a: string }] => [xs, o];
// (a type that tells of a guard is no guard)
export interface Asks { is(x: unknown): x is string }
export const patterns = (xs: string[], t: [string, ...string[]], m: RegExpExecArray, d: { [k: string]: string; b: string }, of: Set<string>): unknown => { const [a, , b = "", ...c] = xs, [e, f] = t, [g, h] = m, { b: i, j, k = "", ...l } = d, [n] = of; return [a, b, c, e, f, g, h, i, j, k, l, n]; };
export const into = (xs: string[], d: { [k: string]: string; b: string }, n: { xs: string[] }): string => { let a = "", b = ""; [a, b = ""] = xs; ({ a, b } = d); ({ a: b, b: a } = d); ({ xs: [, a] } = n); [a, b] = [b, a]; return a + b; };

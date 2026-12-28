// open: 12:110, 13:128, 14:203, 15:206, 16:95, 17:118, 18:151, 19:132
// A function that is made after the last assignment of a variable reads what that has then, and what the tests before it have let through.
const kept = new Map<string, Set<number>>();
const add = (k: string): (() => void) => { let s = kept.get(k); if (!s) kept.set(k, s = new Set()); s.add(1); return () => { s!.delete(1); }; }; add("a")();
const or = (x?: string): (() => number) => { x ??= "a"; return () => x!.length; }; console.log(or()());
const inside = (x?: string): (() => () => number) => { if (x === undefined) x = "b"; return () => { const y = x!; return () => (x === "c" ? 1 : x!.length + y.length); }; }; console.log(inside()()());
const object = (x?: string | number): { m(): number; readonly g: number } => { if (typeof x !== "string") x = "s"; return { m() { return (x as string).length; }, get g() { return (x as string).length; } }; }; console.log(object(1).m(), object().g);
const each = (xs: (string | undefined)[]): (() => number)[] => { const out: (() => number)[] = []; for (let x of xs) { x ??= "d"; out.push(() => x!.length); } return out; }; for (const f of each(["e", undefined])) console.log(f());
const chosen = (k: number): (() => number) => { let x: string | undefined; switch (k) { case 0: x = "f"; return () => x!.length; case 1: x = "g"; break; default: x = "h"; } return () => x!.length; }; console.log(chosen(0)(), chosen(1)());
// one that is made before it does not
const seen: string[] = [], tried = (f: () => unknown): void => { try { f(); } catch { seen.push("thrown"); } };
const early = (x?: string): (() => number) => { if (x === undefined) return () => 0; const f = (): number => x!.length; x = undefined; return f; }; tried(early("i"));
const again = (x?: string): (() => number) => { let f: () => number = () => 0; x = "j"; for (const more of [1, 2]) { f = () => x!.length; if (more > 1) return f; x = undefined; } return f; }; tried(again());
const round = (xs: (string | undefined)[]): (() => number)[] => { const out: (() => number)[] = []; let y: string | undefined; for (const x of xs) { y = x; if (y === undefined) continue; out.push(() => y!.length); } return out; }; for (const f of round(["k", undefined])) tried(f);
const old = (xs: (string | undefined)[]): (() => number)[] => { const out: (() => number)[] = []; for (const x of xs) { var y = x; if (y === undefined) y = x; if (y === undefined) continue; out.push(() => y!.length); } return out; }; for (const f of old(["l", undefined])) tried(f);
const both = (x?: string): (() => number) => { let f: () => number = () => 0; [f, x] = [() => x!.length, undefined]; return f; }; tried(both("m"));
const swapped = (x?: string): (() => number) => { let f: () => number = () => 0; x = "n"; [x, f] = [undefined, () => x!.length]; return f; }; tried(swapped());
const hoisted = (x?: string): (() => number) => { if (x === undefined) return () => 0; { x = undefined; return late; function late(): number { return x!.length; } } }; tried(hoisted("o"));
const other = (x?: string): [() => number, () => void] => { x ??= "q"; const clear = (): void => { x = undefined; }; return [() => x!.length, clear]; }; const [read, clear] = other(); clear(); tried(read);
console.log(seen);
export {};

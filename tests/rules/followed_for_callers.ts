// open: 7:45, 7:148, 7:167, 8:1, 8:1, 8:45, 8:102, 10:24, 10:48, 12:30, 13:35
// as a library
// A proxy of what a caller hands over is followed too, where it goes no further than the function: what the caller keeps to, the target gives.
interface T { a: number; b?: string }
export function other(): object { return { get a(): string { return "of the program's"; } }; }
export function plain(t: T): number { const p = new Proxy(t, {}); p.a = 2; return p.a; }
export function named(t: T): string { const p = new Proxy(t, { get(o, k, r) { return k === "a" ? 7 : Reflect.get(o, k, r); } }); const n: number = p.a; return `${n}${p.b}`; }
export function wrong(t: T): number { const p = new Proxy(t, { get(): any { return "s"; } }); return p.a; }
export function asks(t: T): boolean { const p = new Proxy(t, { has(o, k): boolean { return k === "a" && "a" in o; } }); return "a" in p && "b" in p; }
class Counter { n = 0; up(): number { return ++this.n; } }
export function counts(times: number): number {
  const seen: string[] = [], c = new Proxy(new Counter(), { get(o, k, r) { if (typeof k === "string") seen.push(k); return Reflect.get(o, k, r); } });
  for (let i = 0; i < times; i++) c.up();
  return seen.length;
}

// A getter that every object has gives what is called; one that a function has is read by `bind`; and what has gone to where nobody follows it.
export {};
const m = (n: number): number => n + 1, named = (): void => { }, kept = (): number => 1;
Object.defineProperty(Object.prototype, "late", { get() { return m; }, configurable: true });
console.log(({} as any).late(3));
class Up { } interface Up { late(n: number): number }
class Down extends Up { over(): number { return super.late(4); } }
console.log(new Down().over());
delete (Object.prototype as any).late;
Object.defineProperty(named, "name", { get() { return "it"; } });
console.log(typeof named.bind(null));
declare function strange(f: unknown): void;
try { strange(kept); } catch { }

// open: 14:14, 14:43, 14:63, 14:75
// A rest parameter whose type is that of a type parameter's name, `...a: Events[K]`, has as many parameters in front as any of those tuples.
interface Events { open: [id: number]; close: [why: string]; move: [to: { x: number }] }
class Bus {
  private readonly heard: { [K in keyof Events]?: ((...a: Events[K]) => void)[] } = {};
  on<K extends keyof Events>(k: K, f: (...a: Events[K]) => void): this { (this.heard[k] ??= [] as any)!.push(f as any); return this; }
  emit<K extends keyof Events>(k: K, ...a: Events[K]): void { for (const f of this.heard[k] ?? []) (f as (...a: Events[K]) => void)(...a); }
}
const bus = new Bus();
bus.on("open", (id) => { const n: number = id; console.log(n + 1); }).on("close", (why) => { const s: string = why; console.log(s.length); }).on("move", ({ x }) => { const n: number = x; console.log(n); });
bus.emit("open", 1); bus.emit("close", "x"); bus.emit("move", { x: 2 });
const pair = <T extends [number, string]>(...a: T): string => { const [n, s] = a, m: number = n, t: string = s; return t.repeat(m); }; console.log(pair(2, "a"));
// and what does not come is missing
const lost = <T extends [number, string]>(...a: T): string => a[1]; const s: string = (lost as any)(1); console.log(s);
export {};

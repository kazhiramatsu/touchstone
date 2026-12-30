// open: 13:11, 20:73, 21:65, 22:98, 23:31, 26:90, 26:128, 26:140, 26:178
// as a library
// What the program hands to a function or a method of a caller's they do with it what its type says: they call it with what it asks for, and
// keep an object as it is. What they have as `any` they only look into. Of two signatures each says something.
class A { a = 1; }
export interface Router { name: string; add(path: string, handler: (x: string) => number): void; match(path: string): number }
export class Smart implements Router {
  name = "smart"; private routers: Router[]; private routes: [string, (x: string) => number][] = [];
  constructor(routers: Router[]) { this.routers = routers; }
  add(path: string, handler: (x: string) => number): void { this.routes.push([path, handler]); }
  match(path: string): number {
    for (const r of this.routers) for (const [p, h] of this.routes) { const q: string = p; r.add(q, h); }
    const first = this.routers[0]; if (!first) return 0;
    this.match = first.match.bind(first);
    const n: number = this.match(path); return n;
  }
}
export interface Hears { on(f: (x: A) => void): void; all(...fs: ((n: number) => void)[]): void; self(this: { cb: (n: bigint) => void }): void; loose(f: any): void; twice(f: (x: string) => void): void; twice(f: (x: number) => void): void }
export function hear(h: Hears): void {
  h.on((x) => { const y: A = x; void y.a; }); h.on(((x: any) => { const y: string = x; void y; }) as (x: A) => void);
  h.all((n) => { const m: number = n; void m; }, (n) => { const m: string = n as any; void m; });
  h.self.call({ cb: (n) => { const m: bigint = n; void m; } }); h.self.call({ cb: (n) => { const m: string = n as any; void m; } });
  h.loose((n: any) => { const m: number = n; void m; });
  h.twice((n: string) => { const m: string = n; void m; });
}
export function handed(f: (x: { n: number; done?: () => void }) => void): number { const o = { n: 1, done: (): void => { const m: string = o.n as any; void m; } }; f(o); return o.n; }
// nobody calls: 5:1, 23:11

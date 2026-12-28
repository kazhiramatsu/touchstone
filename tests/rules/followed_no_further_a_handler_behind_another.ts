// open: 4:7
// A handler that is a proxy is asked for its traps.
const h: any = new Proxy({} as any, { get: () => (): string => "the trap of a trap" }), p: any = new Proxy({ x: 1 } as any, h);
const n: number = p.x;
console.log(n);

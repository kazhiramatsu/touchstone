// in part: 4:7, 4:57
// What a proxy's trap has handed on may stand on a thing as an accessor and as a method, and the same function as both: one call then gives it what it takes as either.
const log: string[] = [];
const traps: ProxyHandler<any> = { defineProperty(t, k, d) { return Reflect.defineProperty(t, k, d); } };
function told(name: string, f: () => unknown): void {
  log.length = 0;
  try { console.log(name, f(), log.join(",")); } catch { }
}
told("a", () => new Proxy({}, traps));
const third = { get(t: any, k: string): unknown { return t[k]; } };
told("b", () => third.get({ 3: "x" }, "3"));
export {};

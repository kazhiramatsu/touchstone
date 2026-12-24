// open: 3:11, 4:11, 5:14, 5:16, 9:7, 10:7, 11:28, 12:7, 13:18, 14:18, 15:9, 16:13, 17:18, 18:18, 19:16, 20:21, 23:37, 23:45
// A proxy asks its handler thirteen questions, and the handler gets what the proxy stands for with each of them.
class A { a = 1; }
class B { b = 2; }
class Told { m(b: B): void { console.log(b instanceof B); } }
const f: any = Object.assign(function (): void { }, { x: 1 }), all: string[] = [];
const see = (x: any): void => { all.push(typeof x); };
const p: any = new Proxy(f, {
  get(t: A, k: any): any { see(t); return (t as any)[k]; },
  has(t: A): boolean { see(t); return true; },
  getOwnPropertyDescriptor(t: A): undefined { see(t); return undefined; },
  set(t: A): boolean { see(t); return true; },
  defineProperty(t: A): boolean { see(t); return true; },
  deleteProperty(t: A): boolean { see(t); return true; },
  apply(t: A): number { see(t); return 1; },
  construct(t: A): object { see(t); return new B(); },
  getPrototypeOf(t: A): object { see(t); return A.prototype; },
  setPrototypeOf(t: A): boolean { see(t); return false; },
  isExtensible(t: A): boolean { see(t); return true; },
  preventExtensions(t: A): boolean { see(t); return false; },
} as any);
p.x; "x" in p; Object.getOwnPropertyDescriptor(p, "x"); p.x = 1; Reflect.defineProperty(p, "x", { value: 1 }); delete p.x; p(); new p();
Object.keys(new Proxy([f] as any, { ownKeys(t: A): string[] { see(t); return ["length"]; } } as any)); Object.getPrototypeOf(p); Object.isExtensible(p); Reflect.preventExtensions(p);
console.log(all.length);
// what a handler says nothing of is done with what the proxy stands for
const q: any = new Proxy(new Told(), {}); q.m(new B()); q.m(new A());

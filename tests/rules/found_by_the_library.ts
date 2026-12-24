// open: 14:78, 15:122, 15:153, 16:124, 17:69, 17:70, 17:83, 17:84, 17:102, 17:134, 18:59, 18:92, 18:93, 18:127, 19:49, 19:84, 19:148, 19:195, 20:46, 20:86, 21:149, 21:161, 22:55, 23:114, 24:109, 25:66, 26:35, 26:63, 27:120, 28:167, 29:33, 30:131, 31:142
// The library too finds in an object's prototype what the object has not itself: how it is turned into a text or a number, what
// it gives one by one, its `then`, its `toJSON`, the options that it is taken for, a descriptor's parts.
import { Worker } from "node:worker_threads";
class A { a: string = "a"; }
class B { b: string = "b"; }
const a: any = new A(), b: any = new B();
let out = "", put: any = a;
const see = (x: any): void => { out += x instanceof A ? "a" : x instanceof B ? "b" : typeof x === "object" ? "o" : typeof x === "string" ? x : "."; };
const under = (p: any): any => Object.create(p);
/** Is asked for by what reads the name, and leaves something else. */
const asked = (k: string, v: any = undefined): any => { const p: any = { }; Object.defineProperty(p, "k", { get(): any { return k; } }); return { __proto__: p, v }; };

{ const o: any = under({ toString(): string { put = b; return "t"; } }); let x: A = put; out += "" + o; x = put; see(x); put = a; }
{ let got: any = a; const o: any = under({ valueOf(): number { got = b; return 1; } }); out += +o + Number(o) + Math.max(o, 0) + (o < 2 ? 1 : 0); const x: A = got; see(x); }
{ let got: any = a; const o: any = under({ toJSON(): string { got = b; return "j"; } }); out += JSON.stringify([o]); const x: A = got; see(x); }
{ const o: any = under({ *[Symbol.iterator](): any { yield b; } }), [x]: A[] = o, [y]: A[] = [...o], z: A = Array.from(o)[0] as any, w: A = new Set<any>(o).values().next().value; see(x); see(y); see(z); see(w); }
{ const o: any = under({ then(f: any): void { f(b); } }), x: A = await Promise.resolve(o), [y]: A[] = await Promise.all([o]), z: A = await Promise.resolve(1).then(() => o); see(x); see(y); see(z); }
{ const list: any = under({ length: 1, 0: b }), x: A = Array.from(list)[0] as any, y: A = Array.prototype.map.call(list, (v: any) => v)[0] as any, z: A = Reflect.apply((v: any): any => v, null, list); see(x); see(y); see(z); }
{ const pair: any = under({ 0: "k", 1: b }), x: A = Object.fromEntries([pair])["k"], y: A = new Map<any, any>([pair]).get("k"); see(x); see(y); }
{ const o: any = { }; Object.defineProperty(o, "k", under({ value: b })); Object.defineProperty(o, "g", under({ get(): any { return b; } })); const x: A = o.k, y: A = o.g; see(x); see(y); }
{ const e: any = new Error("m", under({ cause: b })), x: A = e.cause; see(x); }
{ let got: any = a; void new TextDecoder("utf-8", under({ get fatal(): any { got = b; return false; } })); const x: A = got; see(x); }
{ let got: any = a; const o: any = under({ set k(v: any) { got = v; } }); Object.assign(o, { k: b }); const x: A = got; see(x); }
{ const o: any = under({ hasOwnProperty(): any { return b; } }), x: A = o.hasOwnProperty("k"); see(x); }
{ const o: any = under({ k: b }), x: A = Reflect.get(o, "k"), y: A = Object.values({ ...o, l: a })[0] as any, z: any = structuredClone(o); see(x); see(y); out += typeof z.k; }
{ let got: any = a; class C { static get name(): any { got = b; return "C"; } } console.log(under(C.prototype)); const x: A = got; see(x); }
{ let got: any = a; const p: any = { get name(): any { got = b; return "E"; } }, e: any = new Error("m"); Object.setPrototypeOf(e, p); out += typeof String(e); const x: A = got; see(x); }
{ const o: any = asked("k", b), x: A = o.v; see(o.k); see(x); }
{ let got: any = a; new Worker(new URL("data:text/javascript,1"), under({ get workerData(): any { got = b; return 1; } })); const x: A = got; see(x); }
{ let got: any = a; new Worker(new URL("data:text/javascript,1"), { __proto__: { get name(): any { got = b; return "n"; } } } as any); const x: A = got; see(x); }
console.log(out);
// in part: 17:69

// open: 7:32, 7:53, 7:74, 10:77, 11:22, 11:34, 11:46, 13:34, 13:66, 13:185, 13:198, 15:97, 15:117, 15:145, 15:174, 17:127, 17:199, 17:211, 17:223, 19:28, 19:93, 19:110, 19:123, 19:147, 19:221, 20:28, 20:109, 22:69
// A class may extend `EventEmitter` or `String`, which nobody has read: they may put anything on the instance and on what is above it, and call
// what the class has written with anything.
import { EventEmitter } from "node:events";
const any = (x: any): any => x;
let out = "";
class A { a = "a"; } class B { b = "b"; } class G { g = "g"; } class H { h = "h"; }
const see = (x: any): void => { out += x === undefined ? "." : x instanceof A ? "A" : x instanceof B ? "B" : x instanceof G ? "G" : x instanceof H ? "H" : typeof x; };
// what the class writes itself, and what it calls above
{ class T extends EventEmitter { t: any = new G(); static s: any = new H(); listenerCount(k: any): any { see(super.listenerCount(k)); return new B(); } }
  const t = new T(), x: G = t.t, y: A = T.s, z: B = any(t).listenerCount("k"), w: T = t; see(x); see(y); see(z); see(w); }
// the library calls it, with its own things, and the listener for the instance
{ class T extends EventEmitter { on(k: any, f: any): any { const x: A = f; see(x); return super.on(k, f); } } const t = new T(); t.once("k", function (this: any, v: any): void { const x: A = this, y: B = v; see(x); see(y); }); t.emit("k", new B()); }
// what is found in the class, in its prototype, on the instance and by `super`
{ class T extends EventEmitter { static up(): any { return super.defaultMaxListeners; } } const x: A = any(T).once, y: A = any(T.prototype).on, z: A = any(new T())._events, w: A = T.up(); see(x); see(y); see(z); see(w); }
// with a constructor, and a class below
{ class T extends EventEmitter { k: any; constructor(k: any) { super(); this.k = k; } } class U extends T { u: any = new G(); all(): any { return super.listeners("k"); } } const u = new U(new H()), x: H = u.k, y: A = u.u, z: A = u.all(); see(x); see(y); see(z); }
// a text that is an object
{ class S extends String { up(): any { return super.length; } } const s: any = new S("ab"), x: A = s.length, y: A = s[0], z: A = s.toUpperCase(), w: A = s.up(); see(x); see(y); see(z); see(w); for (const c of s) { const v: A = c; see(v); } }
{ class S extends String { toString(): string { return "k"; } } const o: any = { k: new G(), ab: new H() }, x: H = o[any(new S("ab"))]; see(x); }
// `super(...)` asks what it is given for a text
{ class S extends String { } new S(any({ toString(): string { const x: A = any(this); see(x); return ""; } })); }
console.log(out);

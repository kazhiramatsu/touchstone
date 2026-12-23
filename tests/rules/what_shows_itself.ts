// open: 8:53, 9:85, 9:98, 9:113, 9:125, 11:46, 14:63, 14:90, 17:64, 20:69
// Node asks what it shows for a function under its symbol `inspect.custom`, be it inherited or given by an accessor. It is called
// with how deep it may go, with options and with `inspect`, and what it gives is shown. Any symbol that a program has may be it.
import { inspect } from "node:util";
class A { a = 1; }
class B { b = 2; }
const used: { (v: A): void } = (v: any): void => { };
class Given { b = 3; [inspect.custom](): any { used(this as any); return "given"; } }
const at: any = { [inspect.custom](depth: any, options: any, show: any): any { used(depth); used(options); used(show); used(this); return new Given(); } };
console.log(at);
class Above { [inspect.custom](): any { used(this as any); return "above"; } }
class Below extends Above { c = 4; }
console.log([{ in: new Below() }]);
const { custom } = inspect, by: any = { get [custom]() { used(this); return () => { used(new B() as any); return "by"; }; } };
console.log("%o", by);
const later: any = { };
later[Symbol.for("nodejs.util.inspect.custom")] = () => { used(new B() as any); return "later"; };
console.error(later);
class Wrong extends Error { }
(Wrong.prototype as any)[custom] = function (this: any): any { used(this); return "wrong"; };
console.log(new Wrong("w"));
// what stands under a text is not asked for
const text: any = { custom: () => { used(new B() as any); }, inspect: () => { used(new B() as any); } };
console.log(text);
// nor are the elements of an array
const list: any = [() => { used(new B() as any); }];
console.log(list);

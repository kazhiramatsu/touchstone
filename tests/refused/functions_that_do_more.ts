// no rule: 13:13, 14:19, 16:18, 17:18, 18:13, 19:13, 20:1, 21:1, 22:23, 23:1, 24:13, 25:13, 26:1, 27:1, 29:1, 30:1, 31:1, 33:33, 36:1, 37:47, 41:23, 43:1, 44:1, 44:60, 46:1, 47:1
// Of a function of the library's that nobody has written out here it is taken for granted that it does no more with what it is
// given than any code may do. These do: they change what something inherits from, run a text, or hand out the library's own
// modules.
import test from "node:test";
import { getBuiltinModule } from "node:process";
import * as util from "node:util";
import * as vm from "node:vm";
import { Channel } from "node:diagnostics_channel";
class A { a = 1; }
class B { b = 2; }
const o: any = {}, by: any = A.prototype, text: string = "1".trim();
console.log(eval("1"));
const runs: any = eval;
console.log(text);
const one: any = Object.setPrototypeOf.call;
const two: any = Reflect.setPrototypeOf.apply;
console.log(getBuiltinModule("node:path"));
console.log(process.getBuiltinModule("node:path"));
util.inherits(A as any, B as any);
util.inherits.call(util, A as any, B as any);
const inherits: any = util.inherits, all: any = util;
all.inherits(A, B);
console.log(vm.runInThisContext("1"));
console.log(new vm.Script("1"));
test("nothing", () => { });
util._extend([], o);
const O: any = Object, P: any = Proxy;
O.setPrototypeOf(o, by);
new P(A.prototype, {}).k = 1;
O(o);
// (one gets from one of the library's own things to others)
const above: any = O.prototype; above.any();
// (it goes by another name, which only a declaration of the program's says is there)
declare const global: any;
global.Object.setPrototypeOf(new A(), by);
const name: string = ["Obj", "ect"].join(""); global[name].setPrototypeOf(new A(), by);
// (they put an accessor or a number on whatever is their `this`)
const it: any = [1, 2];
// @ts-ignore
const accessor: any = Object.prototype.__defineGetter__;
// @ts-ignore
Object.prototype.__defineSetter__.call(it, 0, () => { });
Buffer.prototype.writeInt8.call(it, 5); const swaps: any = Buffer.prototype.swap16;
// (this makes of it something else)
Channel.prototype.subscribe.call(o, () => { });
Channel.prototype.bindStore.call(o, {} as any);

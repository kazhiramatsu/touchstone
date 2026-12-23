// no rule: 12:13, 13:19, 15:18, 16:18, 17:13, 18:13, 19:1, 20:1, 21:23, 22:1, 23:13, 24:13, 25:1, 26:1, 28:1, 29:1, 30:1, 32:33, 35:1, 36:47
// Of a function of the library's that nobody has written out here it is taken for granted that it does no more with what it is
// given than any code may do. These do: they change what something inherits from, run a text, or hand out the library's own
// modules.
import test from "node:test";
import { getBuiltinModule } from "node:process";
import * as util from "node:util";
import * as vm from "node:vm";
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

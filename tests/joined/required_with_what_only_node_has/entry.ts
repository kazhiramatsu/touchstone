// no rule: entry.ts:4:1, entry.ts:5:1, entry.ts:6:1, entry.ts:8:1, entry.ts:9:1, entry.ts:10:1, entry.ts:12:1, entry.ts:13:1
// `this`, `module`, `exports` and `require` are there for a module that another runs by `require`: by them it may be another thing than what it assigns.
import own = require("./own.ts");
declare const module: { exports: any }, exports: any, require: any;
const a = this;
class C { [String(this)] = 1; }
class D { static a = this; b = this; static { console.log(this); } m(): unknown { return class extends (this as any) { [String(this)] = 1; }; } }
const f = () => this, g = function (this: C) { return this; };
module.exports = 1;
const given = { module };
const named = { module: 1 }.module, held = own.exports;
exports.a = 1;
const r = require("./own.ts");
console.log(a, C, D, f, g, own, given, named, held, r);
export = f;

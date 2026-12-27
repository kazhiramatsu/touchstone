// no rule: other.ts:1:1
// One that is required while it runs itself gives what it has so far.
import other = require("./other.ts");
class A { a = 1; }
console.log(typeof other.get);
export = A;

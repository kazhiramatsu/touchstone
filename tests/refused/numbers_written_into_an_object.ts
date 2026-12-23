// no rule: 5:1
// What writes numbers into a buffer writes them into whatever it is called for.
class It { a = 1; m(): number { return this.a; } }
const it: any = new It();
Buffer.prototype.writeInt8.call(it, 5);
console.log(it[0], it.m());
export {};

class A { }
class B { }
function* inner(): any { yield new B(); }
function* outer(): any { yield* inner(); }
function* sent(): any { const got = yield 1; return got; }
const x: A = outer().next().value;
const s = sent(); s.next();
const y: A = s.next(new B()).value;
const z: A = sent();
const its: any = { [Symbol.iterator]() { return this; }, next() { return new B(); } };
const w: A = (function* (): any { yield* its; })().next();
void [x, y, z, w];

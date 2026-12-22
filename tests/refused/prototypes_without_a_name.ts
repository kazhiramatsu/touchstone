// no rule: 5:6, 6:6, 7:6, 8:81
// A generator inherits from its function's `prototype`, an iterator from an object that no program can name: neither is there as
// a value. And what only inherits from Promise.prototype is no promise, though `finally` takes it: it asks for the `constructor`.
function* gives(): Generator<number> { yield 1; }
void Object.getPrototypeOf(gives());
void Object.getPrototypeOf(new Map().values());
void (gives() as any).__proto__;
{ const x: any = { __proto__: Promise.prototype, then(f: any): any { f(1); } }; x.finally((): number => 1); }

// Not an ES module: the `this` of a plain call is the global object here, and not undefined.
function f(this: unknown): unknown { return this; }
console.log(typeof f());

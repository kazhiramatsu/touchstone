// open: 8:96, 13:85, 13:97, 15:75, 15:93
/// <reference types="node" />
// `instanceof` says which kind of array of numbers it is: one of Node's `Buffer` is a `Uint8Array` too. What is no array of numbers is an
// instance only where it inherits from the prototype.
const some = [1, 2].indexOf(2), a: Uint8Array | Int8Array = some > 0 ? new Uint8Array(1) : new Int8Array(1);
if (a instanceof Uint8Array) { const x: Uint8Array = a; console.log(x); } else { const x: Int8Array = a; console.log(x); }
const b: Uint8Array = some > 0 ? Buffer.from("a") : new Uint8Array(2);
if (b instanceof Buffer) { const x: Buffer = b; console.log(x.toString("hex")); } else { const x: Buffer = b; const y: Uint8Array = b; console.log(x, y); }
function g(x: unknown): number { if (x instanceof Uint8Array) { const y: Uint8Array = x; return y.length; } if (x instanceof Float64Array) { const y: Float64Array = x; return y.length; } return 0; }
console.log(g(new Int8Array(1)), g(new Float64Array(1)), g(Buffer.from("s")), g(JSON.parse(String(some))), g([1]), g(null), g("s"));
function h(x: { data: Uint8Array | string | null }): number { return x.data instanceof Uint8Array ? x.data.length : x.data === null ? 0 : x.data.length; }
console.log(h({ data: "a" }), h({ data: new Uint8Array(1) }), h({ data: null }));
const o = Object.create(Uint8Array.prototype); if (o instanceof Uint8Array) { const x: number = "x" as never; console.log("it is", x); }
const p: Uint8Array | Float32Array | Int16Array = some > 0 ? new Int16Array(3) : some > -5 ? new Float32Array(1) : Buffer.from("b");
if (!(p instanceof Int16Array)) { const x: Uint8Array | Float32Array = p, y: Float32Array = p as never; console.log(x, y); }

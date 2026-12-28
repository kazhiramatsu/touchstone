// An array of numbers has no `then`: awaited it is itself.
async function make(): Promise<Uint8Array> { return new Uint8Array(3); }
async function f(): Promise<void> { const b: Uint8Array = await make(), c: Int8Array = await new Int8Array(2); console.log(b.length, c.length); }
f();
Promise.resolve(new Float64Array(1)).then((x) => { const y: Float64Array = x; console.log(y.length); });

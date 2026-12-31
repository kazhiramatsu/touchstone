// An object that has an error for a prototype is cloned as an object: nobody asks it for its stack.
class A { a = 1; }
class B { b = 2; }
const error: any = { __proto__: new Error("e"), get stack(): any { const x: A = new B() as any; return String(x); } };
console.log(structuredClone({ __proto__: error, k: 1 } as any).k, structuredClone({ in: { __proto__: error, k: 1 } } as any).in.k);

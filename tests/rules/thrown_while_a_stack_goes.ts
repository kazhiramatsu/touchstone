// open: 10:45, 10:61, 10:82, 10:110, 10:110, 10:130, 10:130
// in part: 10:52, 10:68, 10:89
// What is thrown while a stack disposes of something and something else is being thrown comes with that in a SuppressedError.
class A { a = 1; }
class B { b = 1; }
const s = new DisposableStack();
s.defer(() => { throw new A(); });
s.defer(() => { throw new B(); });
try { s.dispose(); } catch (e) {
  if (e instanceof SuppressedError) { const x: A = e.error, y: B = e.suppressed, z: B = e.error; console.log(x.constructor.name, y.constructor.name, z === (x as unknown)); }
}

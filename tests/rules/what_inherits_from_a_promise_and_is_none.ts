// in part: 3:29, 5:30
// What inherits from the prototype of a promise or of a buffer is none for that: the library throws, and asks nobody for its `constructor`.
const p: any = { __proto__: Promise.prototype, constructor: class { } };
try { p.then((x: any) => x); } catch (e) { console.log("no promise"); }
const b: any = Object.create(ArrayBuffer.prototype); b.constructor = 5;
try { b.slice(1); } catch (e) { console.log("no buffer"); }
export { };

// open: 7:9, 7:39, 7:70, 7:100
// An arrow function, a method and an async function make nothing, and have no `prototype`: `new` throws, and so does the question
// whether something is an instance of one.
class A { a = 1; m(): void { } }
class B { b = 2; }
const arrow: any = (): any => new A(), method: any = { m(): any { return new A(); } }.m, later: any = async function (): Promise<any> { return new A(); };
{ const x: B = arrow.prototype; const y: B = method.prototype; const z: B = later.prototype; const w: B = (A.prototype as any).m.prototype; console.log(x, y, z, w); }
for (const f of [arrow, method, later, (A.prototype as any).m]) try { const x: B = new f(); console.log(x); } catch (e) { console.log(e instanceof TypeError); }
const a: any = new A();
try { if (a instanceof arrow) { const x: B = a; console.log(x); } } catch (e) { console.log(e instanceof TypeError); }
try { if (a instanceof method) { const x: B = a; console.log(x); } } catch (e) { console.log(e instanceof TypeError); }
try { if (a instanceof (Object.keys as any)) { const x: B = a; console.log(x); } } catch (e) { console.log(e instanceof TypeError); }
console.log("prototype" in arrow, Object.hasOwn(method, "prototype"));

// open: 3:11, 3:32, 7:63, 7:170
// `import.meta` is one object of the module's. It says where that is, and the program may put another thing there.
class A { a = "a"; } class B { b = "b"; }
const out: any[] = [], say = (v: any): void => { out.push(v); };
say(typeof import.meta.url); debugger;
const m: any = import.meta; m.url = new A(); m.own = new B();
{ const x: any = import.meta.url; if (x instanceof A) { const y: B = x as any; say((y as any).a); } const z: any = (import.meta as any).own; if (z instanceof B) { const y: A = z as any; say((y as any).b); } }
say(m === import.meta);
console.log(out);
export { };
// in part: 5:12, 7:18

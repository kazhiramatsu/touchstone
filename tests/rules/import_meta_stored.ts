// open: 3:11, 4:1, 4:97
// A store on `import.meta` by its name alone.
class A { a = "a"; }
import.meta.url = new A() as any; { const x: any = import.meta.url; if (x instanceof A) { const y: B = x as any; console.log((y as any).a); } }
class B { b = "b"; }
export { };
// in part: 4:1, 4:52

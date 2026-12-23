// open: 6:96
// Which properties go into the text is settled before the first of them is read. One that has been deleted by then is undefined.
class A { a = "a"; }
class B { b = "b"; }
const o: any = { get first(): any { delete o.second; return 1; }, second: 2 };
JSON.stringify(o, (k: string, v: any): any => { if (k === "second" && v === undefined) { const y: A = new B() as any; console.log(y); } return v; });

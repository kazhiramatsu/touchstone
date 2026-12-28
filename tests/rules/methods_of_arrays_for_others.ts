// open: 5:9, 5:52, 5:64, 6:9, 6:97, 6:109, 7:92, 8:9, 8:48, 9:110
// in part: 7:9, 7:104
// And what these put there is there.
const { push, slice, splice, reduce } = Array.prototype;
{ const xs: string[] = []; push.call(xs, 5); const y: string = xs[0]!; console.log(y); }
{ const xs: string[] = ["a"]; splice.apply(xs, [0, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as any); const y: string = xs[8]!; console.log(y); }
{ const o: { length: number; [k: number]: string } = { length: 0 }; push.call(o, 5); const y: string = o[0]!; console.log(y); }
{ const y: number[] = slice.call("ab") as any, z: string[] = slice.call(new Uint8Array(1)) as any; console.log(y, z); }
{ class A { a = 1; } const xs: any[] = [new A(), new A()]; reduce.call(xs, (p: any, _q: any): any => { const y: undefined = p; console.log(y); return undefined; }); }

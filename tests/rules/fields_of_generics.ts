// open: 3:34, 3:60, 3:72, 3:72, 3:110
class Box<T> { constructor(public v: T) {} get(): T { return this.v; } }
const b: any = new Box(5); const c: Box<string> = b; const s: string = c.get(); console.log(typeof s, typeof c.v);

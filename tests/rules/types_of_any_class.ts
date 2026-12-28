// open: 7:131, 7:159, 7:180
// in part: 7:69, 7:87, 7:116, 8:59
// `new (...args: any[]) => any` is what each class of the program is, and each function that makes objects. A library's class may be one that nobody can call so.
const lost = (...xs: any[]): any => xs[0]; class A { a = 1; } class B { b: number; constructor(b: number) { this.b = b; } }
function Old(this: any): void { this.a = 1; }
type Any = new (...args: any[]) => any; type Some = new (...args: any[]) => object; type Numbered = new (x: number) => any; type Made = new (...args: any[]) => A; type Empty = new (...args: any) => {};
const v0: Any = A, v1: Any = B, v2: Any = Old as any, v3: Some = A, v4: Numbered = B, v5: Made = A, v6: Empty = B, v7: Any = Map, v8: Any = (() => 1) as any, v9: Any = {} as any, v10: Any = lost(A);
type Shape = new (...args: any[]) => { a: number }; const v11: Shape = B as any; lost(v11);
lost(v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10);
const mixed = <T extends Any>(up: T): any => class extends up { more = 1; }; lost(new (mixed(A))());
export {};

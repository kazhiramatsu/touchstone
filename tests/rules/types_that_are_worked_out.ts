// open: 2:76, 2:100, 3:1, 3:58, 3:70
type E<T> = T extends string ? number : boolean; const j: any = "q"; const e: E<string> = j; const d: E<number> = j; console.log(typeof e, typeof d);
function f<T>(x: T): E<T> { return "bad" as any; } const z: number = f("a"); console.log(typeof z);

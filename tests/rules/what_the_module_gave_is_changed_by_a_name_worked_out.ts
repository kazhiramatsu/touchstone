// open: 5:1, 5:47, 5:109, 6:1, 6:45, 6:104
// as a library
// What the module puts on an instance that callers hand over by `Object.assign` or under a name that it has worked out may be on one of its own as well.
type Any = string | number;
export class ByAssign { private x: Any = "a"; get(o: ByAssign): string { Object.assign(o, { x: 1 }); return this.x as string; } }
export class ByName { private x: Any = "a"; get(o: ByName, k: "x"): string { (o as any)[k] = 1; return this.x as string; } }

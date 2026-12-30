// open: 6:29, 6:41, 8:17, 9:29, 9:41, 12:31, 12:43, 14:22, 15:1, 15:15, 15:67, 15:82, 16:1, 16:29, 17:13, 18:1, 18:13, 18:29, 19:1, 19:26, 19:38, 20:14, 20:24, 21:19
// What a constructor makes is seen where it is handed on, where a getter that is defined on it gets hold of it, where a stack asks it for its name, and where
// a method or a setter is asked for that another prototype has: a class below may not have its fields by then.
const seen: any[] = [];
class Handed { constructor() { seen.push(this); seen[0].look?.(); } }
class Late extends Handed { code = "H"; look(): string { return this.code; } }
console.log(new Late().code);
class Getting { kind = ""; constructor() { Object.defineProperty(this, "kind", { get(this: any) { return this.look(); } }); console.log(this.kind); } }
class Got extends Getting { code = "I"; look(): string { return this.code; } }
console.log(new Got().code);
class Traced { constructor() { Error.captureStackTrace(this); } }
class Traces extends Traced { code = "J"; get name(): string { return this.code; } }
console.log(new Traces().name);
const other: any = { init(): string { return this.code; }, set first(v: string) { console.log(v, this.look()); } };
class Moved { constructor() { Object.setPrototypeOf(this, other); this.init(); } init(): void { } }
class Moves extends Moved { code = "K"; }
console.log(new Moves().code);
class Set { first!: string; constructor() { Object.setPrototypeOf(this, other); (this as any).first = "x"; } }
class Sets extends Set { code = "L"; look = 1; }
other.look = function (this: Sets): string { return this.code; };
try { console.log(new Sets().code); } catch { }
export { };

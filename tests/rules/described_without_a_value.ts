// open: 9:7, 15:7, 19:28, 19:154, 23:7, 27:7, 30:7, 35:7, 35:24, 35:41, 39:83, 40:91
// A descriptor that says nothing of a value leaves what stands under the name as it is. What does not stand there yet is undefined.
class Hidden { secret = "s"; #kept = 1; constructor() { Object.defineProperty(this, "secret", { enumerable: false }); } kept(): number { return this.#kept; } }
const hidden = new Hidden(), said: string = hidden.secret; void said; hidden.kept();

const o: any = { a: 1, b: "b", c: 3 };
Object.defineProperty(o, "a", { enumerable: false }); Reflect.defineProperty(o, "b", { "configurable": false }); Object.defineProperty(o, "none", { enumerable: true });
const a: number = o.a, b: string = o.b; void a; void b;
const none: number = o.none; void none;

class Shared { static all = 1; } class Below extends Shared { }
Object.defineProperty(Shared, "all", { enumerable: false });
const all: number = Shared.all; void all;
Object.defineProperty(Below, "all", { enumerable: false });
const below: number = Below.all, still: number = Shared.all; void below; void still;

// nor has a field yet that comes later, and what has been deleted is there anew
class Early { constructor() { this.look(); } look(): void { } }
class Late extends Early { late = 5; look(): void { Object.defineProperty(this, "late", { enumerable: true, configurable: true, writable: true }); const v: number = this.late; void v; } }
new Late();
class Takes { taken: any = 1; set d(v: any) { this.taken = v; } }
const lost: any = { d: 4 }; delete lost.d; Object.defineProperty(lost, "d", { enumerable: true });
const taken: number = Object.assign(new Takes(), lost).taken; void taken;

// one that says whether it can be written makes a value of an accessor
const gives: any = { e: 1 }; Object.defineProperty(gives, "e", { get: () => 5 }); Object.defineProperty(gives, "e", { writable: true });
const e: number = gives.e; void e;
class Sets { t: any = 1; set f(v: any) { this.t = v; } }
const got: any = { f: 1 }; Object.defineProperty(got, "f", { get: () => 5 }); Object.defineProperty(got, "f", { writable: true });
const f: number = Object.assign(new Sets(), got).t; void f;

// and one that is not written out, or that takes something from elsewhere, may say anything
const g: any = { x: 1, y: 1, z: 1 }, how: any = { value: "s" };
Object.defineProperty(g, "x", { enumerable: false, ...how }); Object.defineProperty(g, "y", { __proto__: how } as any); Object.defineProperty(g, "z", how);
const x: number = g.x, y: number = g.y, z: number = g.z; void x; void y; void z;

// what has a value takes the place of what was tested
const t: any = { a: "s" };
if (typeof t.a === "string") { Object.defineProperty(t, "a", { value: 5 }); const v: string = t.a; void v; }
if (typeof t.a === "number") { Object.defineProperty(t, "a", { enumerable: true }); const v: number = t.a; void v; }

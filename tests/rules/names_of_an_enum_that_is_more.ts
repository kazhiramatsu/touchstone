// open: 4:32, 7:7, 7:15, 7:52, 8:24, 8:86, 9:14, 9:39, 9:79, 9:97, 10:7, 10:48, 11:54, 11:82, 11:95, 11:153, 11:162, 11:162, 12:7, 12:59
// An enum that somebody stores into, that is there twice, or that somebody may ask for before its statement has run is not what is written.
// Node's own translation does otherwise: it writes the text for `Stored.a`.
const made = (): object => ({ [Stored.a]: "a" });
enum Stored { a = "a" }
const stored: any = Stored; stored.a = "b";
const other = made() as { a: string }; console.log(other.a);
enum Twice { a } const twice: typeof Twice = Twice; enum Twice { b = 1 } console.log(twice.a);
const late = (): typeof Late => Late, first = [late()]; enum Late { a } const it: typeof Late = first[0]!; console.log(it);
const before = Before; enum Before { a } const was: typeof Before = before; console.log(was);
namespace Space { export enum Inner { a, b } } const inner: typeof Space.Inner = Space.Inner, space: { Inner: typeof Space.Inner } = Space; console.log(inner.b, space.Inner.b);
const soon = Worked; enum Worked { a = Date.now() } const done: typeof Worked = soon; console.log(done);
export {};

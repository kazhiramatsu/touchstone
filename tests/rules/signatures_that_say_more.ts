// open: 4:1, 4:1, 9:1, 9:1
// as a library
// Of several signatures TypeScript asks only that the function itself might do what they say.
export function first(x: string): string;
export function first(x: number): number;
export function first(x: string | number): string | number { return typeof x === "string" ? 1 : ""; }
export function second(x: string): string;
export function second(x: string, y?: number): string { return y === undefined ? x : ""; }
export class Kept { get(k: "a"): Date; get(k: "b"): bigint; get(k: "a" | "b"): Date | bigint { return k === "a" ? 1n : new Date(0); } }
export function third(x: () => void): void;
export function third(x: () => void): number { x(); return 1; }

/* told:
the program: 18 goals, 14 proved, 4 open from 4 causes

  the module does not keep to the form in which types can be believed at 3 places:
    4:1  `export function first(x: string): string;` says more of a call than the function itself does
    9:21  `get(k: "a"): Date;` says more of a call than the function itself does
    9:40  `get(k: "b"): bigint;` says more of a call than the function itself does
    (at 1 place more it takes somebody's word for a type, and nothing that is open comes from there)

  4:1  what comes of `first` has to be string
      it can be 1
        made 6:93, returned 6:1
      for the form is not kept at 4:1

  4:1  what comes of `first` has to be number
      it can be ""
        made 6:97, returned 6:1
      for the form is not kept at 4:1

  9:1  what comes of `get` has to be Date
      it can be 1n
        made 9:115, returned 9:61
      it can be a bigint
        made 9:1
      for the form is not kept at 9:21, 9:40

  9:1  what comes of `get` has to be bigint
      it can be an external Date
        made 9:1
      it can be Date
        made 9:120, returned 9:61
      for the form is not kept at 9:21, 9:40

  as long as whoever calls it keeps to its types, puts nothing in place of a method and calls none on anything else, leaves no
  hole in an array, takes nothing out of an array or a dictionary that it has got from here, makes no tuple shorter nor a list that
  is being gone through, hands over no function, no array and nothing of the library's where its type tells of none, and hands
  over or gives back no object under two of them, nor one that changes or calls back when it is read, gone through, made a text
  or stored into, or that inherits what its type says it has (a copy would not have that),
  nor for one of these one that is not the library's own, or that has more than its type tells of: `Date`,
  and stores nothing into a thing of one type of a union that only another of them allows;
  they only look into what they get as `unknown` or `any`, and hand it back, catch what is
  thrown to them, and change nothing that every program has.
  Something open may give them what its type does not allow, and they may hand that on: the rest holds until then
*/

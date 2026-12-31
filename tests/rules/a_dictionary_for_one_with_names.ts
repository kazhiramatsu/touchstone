// open: 5:14, 5:22, 6:14, 6:23, 7:14, 7:22
// as a library
// TypeScript lets something that may have anything under any name pass for one of a type that says more of some.
interface Head { alg?: string; [name: string]: unknown }
export const first = (all: { [name: string]: unknown }): Head => all;
export const second = (all: { [name: string]: unknown }): Head => ({ ...all });
export const third = (h: Head): Head => Object.fromEntries(Object.keys(h).map((k) => [k, h[k]]));
export const fourth = (all: { [name: string]: string }): Head => all;
export const fifth = (all: { [name: string]: unknown }): { [name: string]: unknown } => all;

/* told:
the program: 29 goals, 23 proved, 6 open from 3 causes

  the module does not keep to the form in which types can be believed at 3 places:
    5:66  `all` may have anything under a name of which more is said here
    6:68  `{ ...all }` may have anything under a name of which more is said here
    7:41  `Object.fromEntries(Object.keys(h).map((k) => [k, h[k]]))` may have anything under a name of which more is said here
    (at 1 place more it takes somebody's word for a type, and nothing that is open comes from there)

  5:22  the result of `(function)` has to be Head
      it can be an external { [name: string]: unknown; }
        its .alg can be something from outside the program
        made 5:14, `all` 5:23
      for the form is not kept at 5:66
      and so is open: what comes of `first` 5:14

  6:23  the result of `(function)` has to be Head
      it can be the object made at 6:68
        its .alg can be something from outside the program
        made 6:68
      for the form is not kept at 6:68
      and so is open: what comes of `second` 6:14

  7:22  the result of `(function)` has to be Head
      it can be the object made at 7:41
        its .alg can be something from outside the program
        made 7:41
      for the form is not kept at 7:41
      and so is open: what comes of `third` 7:14

  as long as whoever calls it keeps to its types, puts nothing in place of a method and calls none on anything else, leaves no
  hole in an array, takes nothing out of an array or a dictionary that it has got from here, makes no tuple shorter nor a list that
  is being gone through, hands over no function, no array and nothing of the library's where its type tells of none, and hands
  over or gives back no object under two of them, nor one that changes or calls back when it is read, gone through, made a text
  or stored into, or that inherits what its type says it has (a copy would not have that),
  nor an object that has something under one of these names where its type does not name it, and puts nothing there: `toString`, `valueOf` or `[Symbol.toPrimitive]`,
  and stores nothing by a name that it has worked out where the type names what stands there: `alg`;
  they only look into what they get as `unknown` or `any`, and hand it back, catch what is
  thrown to them, and change nothing that every program has.
  Something open may give them what its type does not allow, and they may hand that on: the rest holds until then
*/

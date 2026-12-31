// open: 4:14, 5:14, 5:14, 5:23, 5:119, 7:106
// as a library
// Of a hole that somebody finds the report says which store has left it, and where it is found in a copy, which may have.
export const given = (n: number): string[] => { const xs: string[] = ["a"]; xs[n] = "b"; return xs; };
export const copied = (n: number): readonly Date[] => { const xs: Date[] = [new Date(0)]; xs[n] = new Date(1); return xs.slice(); };
export const other = (n: number): number => { const xs: bigint[] = [1n]; xs.length = n; return xs.length; };
export const behind = (t: [symbol, ...symbol[]], n: number): void => { t[0] = Symbol(); t[1] = Symbol(); t[n] = Symbol(); };

/* told:
the program: 37 goals, 31 proved, 6 open from 4 causes

  the module does not keep to the form in which types can be believed at 4 places:
    4:77  `xs[n] = "b"` may leave a hole in the array
    5:91  `xs[n] = new Date(1)` may leave a hole in the array
    6:74  `xs.length = n` may leave a hole in the array
    7:106  `t[n] = Symbol()` may leave a hole in the array

  5:119  what comes of `xs.slice()` has to be Date[]
      it can be the array made at 5:119
        its [...] can be undefined
        made 5:119
      though the form is kept on its way: TypeScript lets this through by itself, or it cannot be shown here
      and so are open: what comes of `copied` 5:14; the result of `(function)` 5:23

  4:14  what comes of `given: [...]` has to be string
      it can be undefined
        made 4:14
      for the form is not kept at 4:77

  5:14  what comes of `copied: [...]` has to be Date
      it can be undefined
        made 5:14
      for the form is not kept at 4:77, 5:91, 6:74, 7:106

  7:106  what is left behind by `t[n]` has to be symbol
      it can be undefined
        made 7:106
      for the form is not kept at 7:106

  as long as whoever calls it keeps to its types, puts nothing in place of a method and calls none on anything else, leaves no
  hole in an array, takes nothing out of an array or a dictionary that it has got from here, makes no tuple shorter nor a list that
  is being gone through, hands over no function, no array and nothing of the library's where its type tells of none, and hands
  over or gives back no object under two of them, nor one that changes or calls back when it is read, gone through, made a text
  or stored into, or that inherits what its type says it has (a copy would not have that),
  nor for one of these one that is not the library's own, or that has more than its type tells of: `Date`;
  they only look into what they get as `unknown` or `any`, and hand it back, catch what is
  thrown to them, and change nothing that every program has.
  Something open may give them what its type does not allow, and they may hand that on: the rest holds until then
*/

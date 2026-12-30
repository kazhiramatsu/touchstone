// open: 6:14, 6:22
// as a library
// Which class it is of is what the type of an instance says, and nothing that the instance has: so it is told.
declare class Shape { name: string }
declare class Round extends Shape { r: number }
export const below = (s: Shape): Round => s as any;

/* told:
the program: 4 goals, 2 proved, 2 open from 1 cause

  the module does not keep to the form in which types can be believed at 1 place:
    6:43  `s as any` loses its type

  6:22  the result of `(function)` has to be `Round`, which nothing in the program is
      it can be an external `Shape`, which nothing in the program is
        made 6:14, `s` 6:23
      for the form is not kept at 6:43
      and so is open: what comes of `below` 6:14

  as long as whoever calls it keeps to its types, puts nothing in place of a method and calls none on anything else, leaves no
  hole in an array, takes nothing out of an array or a dictionary that it has got from here, makes no tuple shorter nor a list that
  is being gone through, hands over no function, no array and nothing of the library's where its type tells of none, and hands
  over or gives back no object under two of them, nor one that changes or calls back when it is read, gone through, made a text
  or stored into, or that inherits what its type says it has (a copy would not have that);
  they only look into what they get as `unknown` or `any`, and hand it back, catch what is
  thrown to them, and change nothing that every program has.
  Something open may give them what its type does not allow, and they may hand that on: the rest holds until then
*/

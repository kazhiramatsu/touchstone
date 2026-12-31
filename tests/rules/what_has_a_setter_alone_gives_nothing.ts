// open: 7:14, 7:21
// as a library
// An accessor with a setter alone gives undefined where it is read, though TypeScript says that it gives what it takes. Who asks for such a one gets one that has it.
interface Heard { set heard(f: (n: number) => void); n: number }
class Own implements Heard { n = 1; set heard(f: (n: number) => void) { f(this.n); } }
export const own = (): Heard => new Own();
export const read = (h: Own): (n: number) => void => h.heard;
export const asked = (h: Heard): number => { h.heard = (n) => { h.n = n; }; return typeof h.heard === "function" ? h.n : 0; };
own();
read(new Own());
asked(new Own());

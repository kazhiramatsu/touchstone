// An array looks for what it is given, and runs nothing of it, and what the program has written runs what it says. Only bytes make a number of what they are given.
class Thing { id: string | undefined = "a"; valueOf(): number { this.id = undefined; return 1; } }
class Equal { equals(o: unknown): boolean { return o === z; } }
function sought(n: Thing, xs: Thing[]): string { if (n.id === undefined) return ""; xs.indexOf(n); xs.includes(n); return n.id; }
function same(n: Thing, m: Equal): string { if (n.id === undefined) return ""; m.equals(n); return n.id; }
const z = new Thing();
sought(z, [z]); same(z, new Equal());
void +z;
sought(z, []);
export {};

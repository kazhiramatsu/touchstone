// What one of two methods is given is only looked at, as both say: nothing makes a number of it. Bytes would, under the same name.
class Thing { id: string | undefined = "a"; valueOf(): number { this.id = undefined; return 1; } }
class Equal { equals(o: unknown): boolean { return o === z; } }
class Unlike extends Equal { override equals(o: unknown): boolean { return o !== z; } }
function same(n: Thing, m: Equal): string { if (n.id === undefined) return ""; m.equals(n); return n.id; }
const z = new Thing();
same(z, new Equal()); same(z, new Unlike());
void +z;
same(z, new Equal());
export {};

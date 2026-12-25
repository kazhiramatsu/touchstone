// open: 19:67, 19:67, 19:75, 20:13, 20:27, 20:48, 20:49, 20:77, 22:12, 23:12, 26:12, 29:12, 29:105, 31:13, 31:38, 31:63, 31:125, 31:165
// Classes told apart by the bits of a number.
enum F { None = 0, Any = 1, Text = 2, Number = 4, Union = 8, Both = 16, Literal = Text | Number, Composite = Union | Both, Top = 1 << 31 }
class T { flags: F; constructor(flags: F) { this.flags = flags; } }
class Lit extends T { value: string; constructor(flags: F, value: string) { super(flags); this.value = value; } }
class Uni extends T { types: T[]; constructor(types: T[]) { super(F.Union); this.types = types; } }
class Int extends T { parts: T[]; constructor(parts: T[]) { super(F.Both); this.parts = parts; } }
class Top extends T { top: string = "top"; constructor() { super(F.Top); } }
const a = new Lit(F.Text, "a"), one = new Lit(F.Number, "1"), any = new T(F.Any), u = new Uni([a, one]), i = new Int([u, any]), top = new Top(), all: T[] = [a, one, any, u, i, top];
const f1 = (t: T): Lit | undefined => ((t.flags & F.Literal) !== 0 ? t as Lit : undefined);
const f2 = (t: T): Uni | undefined => (t.flags & F.Union ? t as Uni : undefined);
const f3 = (t: T): Uni | Int | undefined => { if ((t.flags & F.Composite) === 0) return undefined; return t as Uni | Int; };
const f4 = (t: T): Int | undefined => ((t.flags & F.Composite) === F.Both ? t as Int : undefined);
const f5 = (t: T): Top | undefined => (t.flags & F.Top ? t as Top : undefined);
const f6 = (t: T): Top | undefined => ((t.flags & F.Top) !== 0 && t.flags < 0 ? t as Top : undefined);
const f7 = (t: T | undefined): Uni | undefined => (t !== undefined && F.Union === (F.Union & t.flags) ? t as Uni : undefined);
const f8 = (t: T): Uni | undefined => { const { flags } = t; return (flags & F.Union) !== 0 ? t as Uni : undefined; };
const f9 = (t: T): Lit | Int | undefined => (t.flags & (F.Any | F.Union) || t.flags === F.Top ? undefined : t as Lit | Int);
for (const f of [f1, f2, f3, f4, f5, f6, f7, f8, f9]) console.log(all.map((t) => f(t)?.constructor.name ?? "-").join());
console.log(f1(a)!.value, f2(u)!.types.length, (f3(i) as Int).parts.length, f5(top)!.top);
// not where a bit comes later, nor where several have it, nor where it is another bit
const g1 = (t: T): Lit | undefined => ((t.flags & F.Any) === 0 ? t as any : undefined);
const g2 = (t: T): Uni | undefined => ((t.flags & F.Composite) !== 0 ? t as any : undefined);
class Late extends T { late: string = "late"; constructor() { super(F.Any); } }
const late = new Late(); late.flags |= F.Number;
const g3 = (t: T): Lit | undefined => ((t.flags & F.Number) !== 0 ? t as any : undefined);
// undefined has no bit, and what is no whole number has those of its part
class None { flags: number | undefined = undefined; none: string = "none"; }
const g4 = (t: T | None): None | undefined => ((t.flags! & F.Union) === 0 ? t as any : undefined), g5 = (t: T | None | undefined): Uni | undefined => (t?.flags! & F.Union ? t as any : undefined), f10 = (t: Uni | None): Uni | undefined => (t.flags! & F.Union ? t as Uni : undefined);
const part: any = new Late(); part.flags = 8.5;
console.log(g1(u)?.constructor.name, g2(i)?.constructor.name, g3(late)?.constructor.name, g4(new None())?.constructor.name, g4(a)?.constructor.name, g5(undefined), g5(part)?.constructor.name, f10(new None()), f10(u)?.constructor.name);
// in part: 4:11

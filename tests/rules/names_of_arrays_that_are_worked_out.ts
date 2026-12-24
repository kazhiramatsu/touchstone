// open: 4:11, 9:6, 10:32, 12:6, 14:6, 15:6, 16:79, 21:6, 23:68, 26:80, 29:6, 34:6, 35:6, 36:6, 40:6, 41:6, 45:36, 45:82, 48:46
// A name that is worked out may be that of an element, one that every array has, its length, or any other.
class A { a = 1; }
class B { b = 1; }
const used: { (v: A): void } = (v: any): void => { void v; };
const there: any = new B(), of = (...parts: string[]): string => parts.join("");

const elements: any = [new A()]; elements[of("", "0")] = there;
used(elements[0]);
for (const x of elements) used(x);
const methods: any = []; methods[of("m", "ap")] = () => there;
used(methods.map((x: any) => x));
const others: any = []; others[of("o", "wn")] = there;
used(others.own);
used(others.none);
const lengths: any = [1]; lengths[of("len", "gth")] = { valueOf(): any { used(there); return 1; } };

// the same where it is defined
const defined: any = [new A()];
Object.defineProperty(defined, of("", "0"), { value: there });
used(defined[0]);
const named: any = [];
Object.defineProperty(named, of("jo", "in"), { value: () => { used(there); return ""; } });
String(named);
const long: any = [1];
Object.defineProperty(long, of("len", "gth"), { value: { valueOf(): any { used(there); return 1; } } });
const all: any = [];
Object.assign(all, { at: () => there });
used(all.at(0));

// and in the trap of a proxy
const behind: any = [], through: any = new Proxy(behind, { set: (t: any, k: any, v: any, r: any): any => Reflect.set(t, k, v, r) });
through[0] = there; through.find = () => there; through.late = there;
used(behind[0]);
used(behind.find(() => false));
used(behind.late);

// who copies it takes that too
const copied: any = { ...methods };
used(copied.map());
used(copied.none);

// what a test has said of an element holds until something is stored so
const tested: any = [new A()];
if (tested[0] instanceof A) { used(tested[0]); tested[of("", "0")] = there; used(tested[0]); }
const holder: any = { p: new A() }, asks: any = [];
asks[of("jo", "in")] = () => { holder.p = there; return ""; };
if (holder.p instanceof A) { `${asks}`; used(holder.p); }

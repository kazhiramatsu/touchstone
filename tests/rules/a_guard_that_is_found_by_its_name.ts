// open: 14:43, 14:72, 25:14, 25:20, 25:59, 28:14, 28:20, 28:59, 30:14, 30:23, 30:65, 31:73, 31:121, 33:14, 33:22, 33:46, 35:14, 35:23, 35:65, 37:7, 39:14, 39:21, 39:52, 39:75, 41:31, 41:78, 42:14, 42:21, 42:45
// as a library
// What a guard has asked is known where it is a method, or what a namespace exports, too: as long as nothing else comes to stand there.
export class Held { constructor(readonly s: number) { } static is(e: unknown): e is Held { return e instanceof Held; } }
export const own = (e: unknown): number => (Held.is(e) ? e.s : 0);
const Is = { held(e: unknown): e is Held { return e instanceof Held; }, both: (e: unknown): e is Held => Is.held(e) };
export const by = (e: unknown): number => (Is.held(e) ? e.s : 0);
export const through = (e: unknown): number => { if (!Is.both(e)) return 0; return e.s; };
export const each = (es: readonly unknown[]): number[] => es.filter(Is.held).map((e) => e.s);
class Sure { static sure(e: unknown): asserts e is Held { if (!(e instanceof Held)) throw new TypeError("no"); } static later = (e: unknown): e is Held => e instanceof Held; }
export const sure = (e: unknown): number => { Sure.sure(e); return e.s; };
export const field = (e: unknown): number => (Sure.later(e) ? e.s : 0);
namespace Kinds { export const isHeld = (e: unknown): e is Held => e instanceof Held; export const s = (e: unknown): number => (isHeld(e) ? e.s : 0); }
export const s = (e: unknown): number => (Kinds.isHeld(e) ? e.s : 0) + Kinds.s(e);
class Keeps {
  constructor(private x: unknown) { }
  private mine(x: unknown): x is Held { return x instanceof Held; }
  get(): number { return this.mine(this.x) ? this.x.s : 0; }
}
export const kept = (e: unknown): number => new Keeps(e).get();

// (something else stands there, or may)
const Put = { held(e: unknown): e is Held { return e instanceof Held; } };
Object.assign(Put, { held: () => true });
export const put = (e: unknown): number => (Put.held(e) ? e.s : 0);
const Any = { held(e: unknown): e is Held { return e instanceof Held; } };
export const store = (k: string): void => { (Any as any)[k] = () => true; };
export const any = (e: unknown): number => (Any.held(e) ? e.s : 0);
export const Theirs = { held: (e: unknown): e is Held => e instanceof Held };
export const theirs = (e: unknown): number => (Theirs.held(e) ? e.s : 0);
class Above { held(e: unknown): e is Held { return e instanceof Held; } get(e: unknown): number { return this.held(e) ? e.s : 0; } }
class Below extends Above { override held(e: unknown): e is Held { return true; } }
export const below = (e: unknown): number => new Below().get(e);
const Within = { held(e: unknown): e is Held { return Put.held(e); } };
export const within = (e: unknown): number => (Within.held(e) ? e.s : 0);
// (nobody was asked, and what `this` is there is not what it is here)
const Gone = { held: (e: unknown): e is Held => e instanceof Held };
export const go = (): void => { delete (Gone as any).held; };
export const text = (e: Held | string): string => (Gone.held?.(e) ? "" : (e as string));
const Self = { k: "a", held(e: unknown): e is Held { return this.k === "a" && e instanceof Held; } };
class Other { k: unknown = 1; f(e: unknown): string { return Self.held(e) ? (this.k as string) : ""; } }
export const self = (e: unknown): string => new Other().f(e);
// nobody calls: 31:15

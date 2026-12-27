// open: 23:38, 24:35, 25:37, 26:36, 27:38, 28:34, 29:36, 30:33, 31:36, 32:38, 33:37, 34:34, 35:34, 36:38, 37:37, 40:104, 41:126, 42:97, 43:96, 44:66
// as a library
// Whoever calls the module may hand back whatever it has given them, where a type says nothing: what is exported, what a function gives, throws,
// or hands to one of theirs, and what is in that. And one of their functions may throw it.
class Given { a = "a"; } class Unnamed { a = "a"; } class Thrown { a = "a"; } class Rejected { a = "a"; } class Told { a = "a"; } class Within { a = "a"; }
class Key { a = "a"; } class Mapped { a = "a"; } class Awaited_ { a = "a"; } class Yielded { a = "a"; } class Last { a = "a"; } class Void { a = "a"; } class Optional { a = "a"; }
class Private { a = "a"; } class Never { a = "a"; }
export class Exported { a = "a"; }
export function given(): Given { return new Given(); }
export function unnamed(): unknown { return new Unnamed(); }
export function thrown(): void { throw new Thrown(); }
export function rejected(): Promise<void> { return Promise.reject(new Rejected()); }
export function told(f: (x: unknown) => void): void { f(new Told()); }
export function within(): object { return { of: [new Within()] }; }
export function mapped(): unknown { return new Map([[new Key(), new Set([new Mapped()])]]); }
export async function waited(): Promise<unknown> { return [new Awaited_()]; }
export function* yielded(): Generator<unknown, unknown> { yield new Yielded(); return new Last(); }
export const nothing: () => void = () => new Void(), object: { m?(): void } = { m() { return new Optional(); } };
export class Holder { private readonly it = new Private(); }
export const never = new Never().a;
// (each of them comes back here, but the one that nobody was given)
export function back(x: unknown): void {
  if (x instanceof Exported) { const y: 1 = x as any; void y; }
  if (x instanceof Given) { const y: 1 = x as any; void y; }
  if (x instanceof Unnamed) { const y: 1 = x as any; void y; }
  if (x instanceof Thrown) { const y: 1 = x as any; void y; }
  if (x instanceof Rejected) { const y: 1 = x as any; void y; }
  if (x instanceof Told) { const y: 1 = x as any; void y; }
  if (x instanceof Within) { const y: 1 = x as any; void y; }
  if (x instanceof Key) { const y: 1 = x as any; void y; }
  if (x instanceof Mapped) { const y: 1 = x as any; void y; }
  if (x instanceof Awaited_) { const y: 1 = x as any; void y; }
  if (x instanceof Yielded) { const y: 1 = x as any; void y; }
  if (x instanceof Last) { const y: 1 = x as any; void y; }
  if (x instanceof Void) { const y: 1 = x as any; void y; }
  if (x instanceof Optional) { const y: 1 = x as any; void y; }
  if (x instanceof Private) { const y: 1 = x as any; void y; }
  if (x instanceof Never) { const y: 1 = x as any; void y; }
}
export function caught(f: () => void): void { try { f(); } catch (e) { if (e instanceof Given) { const y: 1 = e as any; void y; } } }
export async function gone(p: Promise<number>): Promise<void> { try { await p; } catch (e) { if (e instanceof Given) { const y: 1 = e as any; void y; } } }
export function called(f: () => unknown): void { const e = f(); if (e instanceof Given) { const y: 1 = e as any; void y; } }
export function held(o: { p: unknown }): void { const e = o.p; if (e instanceof Given) { const y: 1 = e as any; void y; } }
export function self(x: unknown): void { if (x === self) { const y: 1 = x as any; void y; } }

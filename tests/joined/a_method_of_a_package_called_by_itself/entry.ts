// open: 6:98, 7:1, 7:1
// as a library
// A method that a class has from a package does what its declaration says however it comes to be called: it calls what it is given, and may throw anything.
import { Shelf } from "shelf";
class Books extends Shelf { pages = 0; }
export function given(): void { const b = new Books(1), on = b.with; on.call(b, (one) => { const only: "a" = one.label as any; only; }); }
export function thrown(): string { const b = new Books(1), run = b.run; try { run.call(b); return "b"; } catch (e) { return e as any; } }
export function plain(): number { const b = new Books(1), run = b.run; return run.call(b); }
export function same(): number { const b = new Books(1), put = b.put; return put.call(b, "a").pages; }
given();
thrown();
plain();
same();
